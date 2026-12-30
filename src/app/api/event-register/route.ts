import { consentLines, deliver, fail, isEmail, isName, line, readJson, str, type ConsentIn } from '@/lib/server/forms';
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

export async function POST(req: Request) {
  if (!eventEnabled) return fail(410, `Registrations for ${event.name} are closed.`);
  const b = await readJson(req);
  if (!b) return fail(400, 'Invalid request.');

  const name = line(b.name, 80);
  const designation = line(b.designation, 80);
  const organisation = line(b.organisation, 120);
  const email = str(b.email, 254);
  const phone = cleanPhone(b.phone);
  const role = (event.roles as readonly string[]).includes(String(b.role)) ? String(b.role) : '';
  const consent = b.consentRecord as ConsentIn | undefined;

  if (!isName(name)) return fail(400, 'Please enter your name using letters only.');
  if (!designation || /https?:|www\./i.test(designation + organisation)) return fail(400, 'Please enter your designation, and remove any links from designation or company.');
  if (!isEmail(email)) return fail(400, 'Please enter a valid email address.');
  if (!phone) return fail(400, 'Please enter a valid mobile number, for example 98765 43210.');
  if (!role) return fail(400, 'Please choose how you will attend.');
  if (!consent?.purposes?.includes('event') || !consent.ageConfirmed) return fail(400, 'Consent is required to register.');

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
      ['Registered at (IST)', at],
      ...consentLines(req, consent),
    ],
    sheet: {
      'Registered at (IST)': at,
      Event: event.name,
      'Attending as': role,
      Name: cell(name),
      Designation: cell(designation),
      Organisation: cell(organisation),
      Email: cell(email),
      Mobile: cell(phone),
      'Consent given at': str(consent.givenAt, 40),
      'Notice version': str(consent.noticeVersion, 20),
    },
    ack: {
      to: email,
      subject: `You are registered for ${event.name}, ${event.dateLabel}`,
      lines: [
        `Hi ${name.split(' ')[0]},`,
        `Thank you for registering for ${event.name} on ${event.dateLabel} in ${event.city}. We have you down as: ${role}.`,
        'Our team will email you the venue, timing and entry details before the event. If anything changes, we will let you know at this email address or on your mobile number.',
        'Cannot attend any more? Just reply to this email and we will free up your place.',
      ],
    },
  });
}
