'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { event, eventIsLive } from '@/lib/event';
import EventRegister from './EventRegister';
import s from './event.module.css';

const DISMISS_KEY = `rd-event-bar-${event.id}`;

/**
 * Announcement bar above the navbar. Clicking it opens the registration popup.
 * Also opens from any link to "?register=pitch-tank" or "#register" so the
 * team can share a direct registration link on WhatsApp or LinkedIn.
 */
export default function EventBar() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // Decide on the client only, so a cached page never shows an expired event.
  useEffect(() => {
    if (!eventIsLive()) return;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {}
    const q = new URLSearchParams(window.location.search).get('register');
    const wantsForm = q === 'pitch-tank' || window.location.hash === '#register';
    if (!dismissed || wantsForm) setShow(true);
    if (wantsForm) setOpen(true);
    const onHash = () => window.location.hash === '#register' && (setShow(true), setOpen(true));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Push the fixed navbar and the page down by the bar's height.
  useEffect(() => {
    const root = document.documentElement;
    if (!show || !barRef.current) {
      root.style.setProperty('--promo-h', '0px');
      return;
    }
    const el = barRef.current;
    const apply = () => root.style.setProperty('--promo-h', `${el.offsetHeight}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.setProperty('--promo-h', '0px');
    };
  }, [show]);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {}
    setShow(false);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (window.location.hash === '#register') history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  return (
    <>
      {show && (
        <div ref={barRef} className={s.bar} role="region" aria-label={`${event.name} announcement`}>
          <button type="button" className={s.barMain} onClick={() => setOpen(true)} aria-haspopup="dialog">
            <span className={s.live} aria-hidden="true" />
            <span className={s.barTag}>Event</span>
            <span className={s.barText}>
              <b>{event.name}</b>
              <span className={s.sep} aria-hidden="true">·</span>
              <span className={s.dateLong}>{event.shortDate}, {event.city}</span>
              <span className={s.dateShort}>{event.mobileDate}, {event.city}</span>
              <span className={s.barHide}>
                <span className={s.sep} aria-hidden="true">·</span>
                {event.tagline}
              </span>
            </span>
            <span className={s.barCta}>
              Register now <span aria-hidden="true">→</span>
            </span>
          </button>
          <button type="button" className={s.barClose} onClick={dismiss} aria-label="Hide this announcement">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
      {open && <EventRegister onClose={close} />}
    </>
  );
}
