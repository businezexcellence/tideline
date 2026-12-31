'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { event } from '@/lib/event';
import Logo from '@/components/ui/Logo';
import ConsentFields, { consentError, emptyConsent } from '@/components/privacy/ConsentFields';
import Honeypot from '@/components/forms/Honeypot';
import { grievanceOfficer, makeConsentRecord } from '@/lib/privacy';
import f from '@/components/forms/forms.module.css';
import s from './event.module.css';

type Role = (typeof event.roles)[number];

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

export default function EventRegister({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: '', designation: '', email: '', phone: '' });
  const [role, setRole] = useState<Role | ''>('');
  const [deck, setDeck] = useState<File | null>(null);
  const [consent, setConsent] = useState(emptyConsent);
  const [hp, setHp] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const dialogRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Lock page scroll, close on Escape, keep Tab inside the dialog.
  useEffect(() => {
    if (!mounted) return;
    const prev = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    // Hide the cookie/privacy banner while the form is open so it cannot cover the Register button.
    // It comes back as soon as the form closes.
    document.documentElement.setAttribute('data-event-modal', '');
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const els = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea');
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.documentElement.removeAttribute('data-event-modal');
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [mounted, onClose]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((v) => ({ ...v, [k]: e.target.value }));

  const pickDeck = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    const errs = { ...errors };
    delete errs.deck;
    if (file) {
      const ext = (file.name.split('.').pop() ?? '').toLowerCase();
      if (!(event.deck.types as readonly string[]).includes(ext)) errs.deck = 'Please choose a PDF, PowerPoint, Keynote, Word, Excel or image file.';
      else if (file.size > event.deck.maxBytes) errs.deck = `This file is ${mb(file.size)}. Please upload a file under 4 MB (export as PDF to make it smaller).`;
    }
    setErrors(errs);
    setDeck(errs.deck ? null : file);
    if (errs.deck && fileRef.current) fileRef.current.value = '';
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!role) errs.role = 'Please choose how you will attend.';
    if (!form.name.trim()) errs.name = 'Please enter your name.';
    if (!form.designation.trim()) errs.designation = 'Please enter your designation.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Please enter a valid email address.';
    const digits = form.phone.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) errs.phone = 'Please enter a valid mobile number.';
    if (!deck) errs.deck = errors.deck || 'Please attach your pitch deck.';
    const cErr = consentError(consent);
    if (cErr) errs.consent = cErr;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus('sending');
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    body.append('role', role);
    body.append('hp', hp);
    body.append('_t', String(Math.round(performance.now())));
    body.append('consentRecord', JSON.stringify(makeConsentRecord(['event'], window.location.pathname)));
    if (deck) body.append('deck', deck);

    let error = '';
    try {
      const res = await fetch('/api/event-register', { method: 'POST', body });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!(res.ok && data.ok)) {
        error =
          data.error === 'MAIL_NOT_CONFIGURED'
            ? `Registration is being set up. Please email ${grievanceOfficer.email} for now.`
            : res.status === 413
              ? 'The pitch deck is too large. Please upload a file under 4 MB.'
              : data.error || 'Something went wrong. Please try again.';
      }
    } catch {
      error = `We could not reach the server. Check your connection, or email ${grievanceOfficer.email}.`;
    }
    if (error) {
      setErrors({ form: error });
      setStatus('idle');
      return;
    }
    setStatus('sent');
  };

  if (!mounted) return null;

  const partners = (
    <div className={s.partners}>
      {event.partners.map((p) => (
        <div key={p.name} className={s.partner}>
          <span className={s.partnerRole}>{p.role}</span>
          {'logo' in p && p.logo ? (
            'chip' in p && p.chip ? (
              <span className={s.partnerChip}>
                <img src={p.logo} alt={p.name} width={127} height={36} />
              </span>
            ) : (
              <img src={p.logo} alt={p.name} className={s.partnerLogo} width={120} height={33} />
            )
          ) : (
            <span className={s.partnerFirm}>
              {'mark' in p && p.mark && (
                <span className={s.partnerMark}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.mark} alt="CA India" width={40} height={30} />
                </span>
              )}
              <span className={s.partnerName}>
                {p.name}
                {'detail' in p && p.detail && <small>{p.detail}</small>}
              </span>
            </span>
          )}
        </div>
      ))}
    </div>
  );

  return createPortal(
    <div className={s.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} tabIndex={-1} className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="event-title" data-lenis-prevent>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close registration form">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <div className={s.head}>
          <div className={s.brands}>
            <span className={s.rdLogo}>
              <Logo size={30} id="rd-event" />
            </span>
            <span className={s.brandX} aria-hidden="true" />
            {event.organiser.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.organiser.logo} alt={event.organiser.name} className={s.brandLogo} height={30} />
            ) : (
              <span className={s.org}>
                <svg className={s.orgIcon} viewBox="0 0 64 64" aria-hidden="true">
                  <rect width="64" height="64" rx="10" fill="#0B6B5D" />
                  <path d="M15 13v36h36" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M22 41l8.5-9 7 6.5L48 26" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M40 22.5h10.5V33z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
                </svg>
                <span className={s.orgName}>
                <span>
                  Businez<b>excellence</b>
                </span>
                <small>StartX LLP</small>
                </span>
              </span>
            )}
          </div>
          <span className={s.kicker}>
            <span className={s.live} aria-hidden="true" /> {event.dateLabel} · {event.city}
          </span>
          <h2 id="event-title" className={s.title}>
            {event.name}
          </h2>
          <p className={s.hosted}>{event.hostedBy}</p>
        </div>

        {status === 'sent' ? (
          <div className={s.done} role="status">
            <span className={s.tick} aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3>You are registered</h3>
            <p>
              Thank you, {form.name.split(' ')[0]}. We have emailed a confirmation to {form.email}. Venue and timing will follow before{' '}
              {event.dateLabel}.
            </p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
            {partners}
          </div>
        ) : (
          <form className={s.form} onSubmit={submit} noValidate>
            <div className={s.roleRow}>
              <span className={s.lbl}>I will attend as</span>
              <div className={s.roles} role="radiogroup" aria-label="I will attend as">
                {event.roles.map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={role === r} className={role === r ? s.roleOn : ''} onClick={() => setRole(r)}>
                    {r}
                  </button>
                ))}
              </div>
              {errors.role && <span className={f.error}>{errors.role}</span>}
            </div>

            <div className={s.grid}>
              <label className={s.fld}>
                <span className={s.lbl}>Full name</span>
                <input value={form.name} onChange={set('name')} autoComplete="name" />
                {errors.name && <span className={f.error}>{errors.name}</span>}
              </label>
              <label className={s.fld}>
                <span className={s.lbl}>Designation</span>
                <input value={form.designation} onChange={set('designation')} autoComplete="organization-title" placeholder="Founder & CEO" />
                {errors.designation && <span className={f.error}>{errors.designation}</span>}
              </label>
              <label className={s.fld}>
                <span className={s.lbl}>Email ID</span>
                <input type="email" value={form.email} onChange={set('email')} autoComplete="email" inputMode="email" />
                {errors.email && <span className={f.error}>{errors.email}</span>}
              </label>
              <label className={s.fld}>
                <span className={s.lbl}>Mobile number</span>
                <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" />
                {errors.phone && <span className={f.error}>{errors.phone}</span>}
              </label>
              <div className={`${s.fld} ${s.span2}`}>
                  <span className={s.lbl}>Pitch deck · PDF, PPT, Word or any document, up to 4 MB</span>
                  <label className={`${s.file} ${deck ? s.fileOn : ''}`}>
                    <input ref={fileRef} type="file" accept={event.deck.accept} onChange={pickDeck} />
                    <span className={s.fileBtn}>{deck ? 'Change file' : 'Choose file'}</span>
                    <span className={s.fileName}>{deck ? `${deck.name} · ${mb(deck.size)}` : 'No file chosen'}</span>
                  </label>
                  {errors.deck && <span className={f.error}>{errors.deck}</span>}
              </div>
            </div>

            <div className={s.consentWrap}>
              <ConsentFields purpose="event" value={consent} onChange={setConsent} idPrefix="event" />
            </div>
            {errors.consent && (
              <span className={f.error} role="alert">
                {errors.consent}
              </span>
            )}

            <Honeypot value={hp} onChange={setHp} />
            {errors.form && (
              <span className={f.error} role="alert">
                {errors.form}
              </span>
            )}
            <button type="submit" className={`btn btn-primary ${s.submit}`} disabled={status === 'sending'}>
              {status === 'sending' ? 'Uploading…' : `Register for ${event.name}`}
            </button>
            {partners}
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
