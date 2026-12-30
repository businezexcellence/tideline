import { consentLines, deliver, fail, isEmail, isName, line, readJson, str, type ConsentIn } from '@/lib/server/forms';
import type { Attachment } from '@/lib/server/mailer';
import { event, eventEnabled } from '@/lib/event';

export const runtime = 'nodejs';

/** Indian mobile (10 digits starting 6–9) or an international number with country code. */
function cleanPhone(v: unknown) {
  const raw = line(v, 24);
  const digits = raw.replace(/[^\d+]/g, '');
  const local = digits.replace(/^(\+91|0091|91|0)(?=[6-9]\d{9}$)/, '');
  if (/^[6-9]\d{9}$/.test(local)) return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  return '';
}

/** Stops a value being read as a formula when it lands in Google Sheets. */
const cell = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

const MIME: Record<string, string> = {
  pdf: 'application/pdf',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

/** Checks the file really is what its extension says, from its first bytes. */
function looksValid(ext: string, buf: Buffer) {
  const hex = buf.subarray(0, 8).toString('hex');
  if (ext === 'pdf') return buf.subarray(0, 5).toString('latin1') === '%PDF-';
  if (ext === 'pptx' || ext === 'docx') return hex.startsWith('504b0304'); // ZIP (Office Open XML)
  if (ext === 'ppt' || ext === 'doc') return hex === 'd0cf11e0a1b11ae1'; // legacy Office (OLE)
  return false;
}

type Parsed = { b: Record<string, unknown>; file: File | null } | { error: string; status: number };

async function readBody(req: Request): Promise<Parsed> {
  const ct = req.headers.get('content-type') ?? '';
  if (!ct.startsWith('multipart/form-data')) {
    const b = await readJson(req);
    return b ? { b, file: null } : { error: 'Invalid request.', status: 400 };
  }
  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > event.deck.maxBytes + 64_000) return { error: 'The pitch deck is too large. Please upload a file under 4 MB.', status: 413 };
  const fd = await req.formData().catch(() => null);
  if (!fd) return { error: 'Invalid request.', status: 400 };
  const b: Record<string, unknown> = {};
  for (const k of ['name', 'designation', 'organisation', 'email', 'phone', 'role', 'hp']) {
    const v = fd.get(k);
    b[k] = typeof v === 'string' ? v : '';
  }
  b._t = Number(fd.get('_t'));
  try {
    b.consentRecord = JSON.parse(String(fd.get('consentRecord') ?? '{}'));
  } catch {
    b.consentRecord = undefined;
  }
  const f = fd.get('deck');
  return { b, file: f && typeof f === 'object' && 'arrayBuffer' in f && (f as File).size > 0 ? (f as File) : null };
}

export async function POST(req: Request) {
  if (!eventEnabled) return fail(410, `Registrations for ${event.name} are closed.`);
  const parsed = await readBody(req);
  if ('error' in parsed) return fail(parsed.status, parsed.error);
  const { b, file } = parsed;

  const name = line(b.name, 80);
  const designation = line(b.designation, 80);
  const organisation = line(b.organisation, 120);
  const email = str(b.email, 254);
  const phone = cleanPhone(b.phone);
  const role = (event.roles as readonly string[]).includes(String(b.role)) ? String(b.role) : '';
  const consent = b.consentRecord as ConsentIn | undefined;

  if (!isName(name)) return fail(400, 'Please enter your name using letters only.');
  if (!designation || /https?:|www\./i.test(designation + organisation))
    return fail(400, 'Please enter your designation, and remove any links from designation or company.');
  if (!isEmail(email)) return fail(400, 'Please enter a valid email address.');
  if (!phone) return fail(400, 'Please enter a valid mobile number, for example 98765 43210.');
  if (!role) return fail(400, 'Please choose how you will attend.');
  if (!consent?.purposes?.includes('event') || !consent.ageConfirmed) return fail(400, 'Consent is required to register.');

  // Pitch deck: required for founders, checked by size, extension and file signature.
  let attachments: Attachment[] | undefined;
  let deckLabel = '';
  if (role === event.deck.requiredFor && !file) return fail(400, 'Please attach your pitch deck (PDF, PPT or DOC).');
  if (file) {
    const ext = (file.name.split('.').pop() ?? '').toLowerCase();
    if (!(event.deck.types as readonly string[]).includes(ext)) return fail(400, 'Pitch deck must be a PDF, PPT, PPTX, DOC or DOCX file.');
    if (file.size > event.deck.maxBytes) return fail(413, 'The pitch deck is too large. Please upload a file under 4 MB.');
    const buf = Buffer.from(await file.arrayBuffer());
    if (!looksValid(ext, buf)) return fail(400, 'This file does not look like a real PDF, PowerPoint or Word document.');
    const safe = `${name}-${organisation || 'startup'}`.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'deck';
    const filename = `PitchTank-${safe}.${ext}`;
    attachments = [{ filename, content: buf, contentType: MIME[ext] }];
    deckLabel = `${filename} (${(file.size / 1024 / 1024).toFixed(1)} MB, attached)`;
  }

  const at = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  return deliver({
    req,
    route: 'event-register',
    honeypot: b.hp,
    elapsed: b._t,
    subject: `${event.name} registration: ${name} (${role})`,
    replyTo: email,
    rows: [
      ['Event', `${event.name}, ${event.dateLabel}, ${event.city}`],
      ['Attending as', role],
      ['Name', name],
      ['Designation', designation],
      ['Organisation', organisation],
      ['Email', email],
      ['Mobile', phone],
      ['Pitch deck', deckLabel || '—'],
      ['Registered at (IST)', at],
      ...consentLines(req, consent),
    ],
    attachments,
    // People scanning the QR code at the venue share one Wi-Fi IP address.
    rateMax: 60,
    sheet: {
      'Registered at (IST)': at,
      Event: event.name,
      'Attending as': role,
      Name: cell(name),
      Designation: cell(designation),
      Organisation: cell(organisation),
      Email: cell(email),
      Mobile: cell(phone),
      'Pitch deck': cell(deckLabel),
      'Consent given at': str(consent.givenAt, 40),
      'Notice version': str(consent.noticeVersion, 20),
    },
    ack: {
      to: email,
      subject: `You are registered for ${event.name}, ${event.dateLabel}`,
      lines: [
        `Hi ${name.split(' ')[0]},`,
        `Thank you for registering for ${event.name} on ${event.dateLabel} in ${event.city}. We have you down as: ${role}.`,
        ...(deckLabel ? ['We have received your pitch deck. Our team will review it before the event.'] : []),
        'Our team will email you the venue, timing and entry details before the event. If anything changes, we will let you know at this email address or on your mobile number.',
        'Cannot attend any more? Just reply to this email and we will free up your place.',
      ],
    },
  });
}
