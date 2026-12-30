'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { event } from '@/lib/event';
import ConsentFields, { consentError, emptyConsent } from '@/components/privacy/ConsentFields';
import Honeypot from '@/components/forms/Honeypot';
import { makeConsentRecord } from '@/lib/privacy';
import { submitForm } from '@/lib/submit';
import f from '@/components/forms/forms.module.css';
import s from './event.module.css';

type Role = (typeof event.roles)[number];

export default function EventRegister({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: '', designation: '', organisation: '', email: '', phone: '' });
  const [role, setRole] = useState<Role | ''>('');
  const [consent, setConsent] = useState(emptyConsent);
  const [hp, setHp] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Lock page scroll, focus the first field, close on Escape, keep Tab inside the dialog.
  useEffect(() => {
    if (!mounted) return;
    const prev = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    document.documentElement.setAttribute('data-lenis-prevent', '');
    firstRef.current?.focus();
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
      document.documentElement.removeAttribute('data-lenis-prevent');
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [mounted, onClose]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Please enter your name.';
    if (!form.designation.trim()) errs.designation = 'Please enter your designation.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Please enter a valid email address.';
    const digits = form.phone.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) errs.phone = 'Please enter a valid mobile number.';
    if (!role) errs.role = 'Please choose how you will attend.';
    const cErr = consentError(consent);
    if (cErr) errs.consent = cErr;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus('sending');
    const consentRecord = makeConsentRecord(['event'], window.location.pathname);
    const res = await submitForm('/api/event-register', { ...form, role, consentRecord, hp });
    if (!res.ok) {
      setErrors({ form: res.error });
      setStatus('idle');
      return;
    }
    setStatus('sent');
  };

  if (!mounted) return null;

  return createPortal(
    <div className={s.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="event-title" data-lenis-prevent>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close registration form">
          <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <div className={s.head}>
          <span className={s.kicker}>
            <span className={s.live} aria-hidden="true" /> Live event · {event.city}
          </span>
          <h2 id="event-title" className={s.title}>
            {event.name}
          </h2>
          <p className={s.when}>
            {event.dateLabel} · {event.city}
          </p>
          <p className={s.desc}>{event.description}</p>
          <div className={s.partners}>
            {event.partners.map((p) => (
              <div key={p.name} className={s.partner}>
                <span className={s.partnerRole}>{p.role}</span>
                {'logo' in p && p.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.logo} alt={p.name} className={s.partnerLogo} width={160} height={45} />
                ) : (
                  <span className={s.partnerName}>
                    {p.name}
                    {'detail' in p && p.detail && <small>{p.detail}</small>}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {status === 'sent' ? (
          <div className={s.done} role="status">
            <span className={s.tick} aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3>You are registered</h3>
            <p>
              Thank you, {form.name.split(' ')[0]}. We have emailed a confirmation to {form.email}. The venue, timing and entry details will follow
              before {event.dateLabel}.
            </p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className={s.form} onSubmit={submit} noValidate>
            <div className={f.field}>
              <span className={f.label}>I will attend as</span>
              <div className={f.chips} role="radiogroup" aria-label="I will attend as">
                {event.roles.map((r) => (
                  <button
                    key={r}
                    type="button"
                    role="radio"
                    aria-checked={role === r}
                    className={`${f.chip} ${role === r ? f.chipOn : ''}`}
                    onClick={() => setRole(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {errors.role && <span className={f.error}>{errors.role}</span>}
            </div>

            <div className={f.row2}>
              <label className={f.field}>
                <span className={f.label}>Full name</span>
                <input ref={firstRef} className={f.input} value={form.name} onChange={set('name')} autoComplete="name" />
                {errors.name && <span className={f.error}>{errors.name}</span>}
              </label>
              <label className={f.field}>
                <span className={f.label}>Designation</span>
                <input className={f.input} value={form.designation} onChange={set('designation')} autoComplete="organization-title" placeholder="e.g. Founder & CEO" />
                {errors.designation && <span className={f.error}>{errors.designation}</span>}
              </label>
            </div>

            <label className={f.field}>
              <span className={f.label}>Company or fund (optional)</span>
              <input className={f.input} value={form.organisation} onChange={set('organisation')} autoComplete="organization" />
            </label>

            <div className={f.row2}>
              <label className={f.field}>
                <span className={f.label}>Email ID</span>
                <input className={f.input} type="email" value={form.email} onChange={set('email')} autoComplete="email" inputMode="email" />
                {errors.email && <span className={f.error}>{errors.email}</span>}
              </label>
              <label className={f.field}>
                <span className={f.label}>Mobile number</span>
                <input className={f.input} type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" />
                {errors.phone && <span className={f.error}>{errors.phone}</span>}
              </label>
            </div>

            <ConsentFields purpose="event" value={consent} onChange={setConsent} idPrefix="event" />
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
              {status === 'sending' ? 'Registering…' : `Register for ${event.name}`}
            </button>
          </form>
        )}

      </div>
    </div>,
    document.body,
  );
}
