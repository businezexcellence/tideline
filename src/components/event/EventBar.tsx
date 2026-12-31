'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { event, eventEnabled } from '@/lib/event';
import EventRegister from './EventRegister';
import s from './event.module.css';

/** Remembers that this browser has already seen the automatic popup. */
const SEEN_KEY = `rd-event-popup-${event.id}`;

/**
 * Moving announcement bar above the navbar, on the home page only.
 * It stays on until an admin switches it off (see lib/event.ts).
 * Clicking anywhere on it opens the registration popup. The popup also opens by itself on a
 * visitor's first visit, and from the QR code / shared link "/?register=pitch-tank" (or "/#register").
 */
export default function EventBar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const show = eventEnabled && isHome;
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLButtonElement>(null);

  // Open the form straight away from a shared link or QR code, and once
  // automatically for every visitor's first visit to the home page.
  useEffect(() => {
    if (!show) return;
    const q = new URLSearchParams(window.location.search).get('register');
    let timer: number | undefined;
    if (q === 'pitch-tank' || window.location.hash === '#register') {
      setOpen(true);
      // Remove ?register=… / #register from the address bar, so a refresh does not reopen the form.
      const url = new URL(window.location.href);
      url.searchParams.delete('register');
      url.searchParams.delete('utm_source');
      if (url.hash === '#register') url.hash = '';
      history.replaceState(null, '', url.pathname + url.search + url.hash);
      try {
        localStorage.setItem(SEEN_KEY, '1');
      } catch {}
    } else {
      let seen = false;
      try {
        seen = localStorage.getItem(SEEN_KEY) === '1';
      } catch {}
      if (!seen)
        timer = window.setTimeout(() => {
          setOpen(true);
          try {
            localStorage.setItem(SEEN_KEY, '1');
          } catch {}
        }, 900);
    }
    const onHash = () => window.location.hash === '#register' && setOpen(true);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      if (timer) window.clearTimeout(timer);
    };
  }, [show]);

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

  const close = useCallback(() => {
    setOpen(false);
    if (window.location.hash === '#register') history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  if (!show) return null;

  const items = (
    <>
      <span className={s.item}>
        <span className={s.live} aria-hidden="true" />
        <b>{event.name}</b>
      </span>
      <span className={s.item}>{event.shortDate}</span>
      <span className={s.item}>{event.city}</span>
      <span className={s.item}>{event.tagline}</span>
      <span className={`${s.item} ${s.cta}`}>Register now →</span>
      {event.partners.map((p) => (
        <span key={p.name} className={s.item}>
          <span className={s.role}>{p.role}:</span> {p.name}
          {'detail' in p && p.detail ? `, ${p.detail}` : ''}
        </span>
      ))}
    </>
  );

  return (
    <>
      <button
        ref={barRef}
        type="button"
        className={s.bar}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${event.name}, ${event.dateLabel}, ${event.city}. ${event.tagline}. Register now.`}
      >
        <span className={s.track} aria-hidden="true">
          {/* Two identical halves: the track moves left by one half, then repeats seamlessly. */}
          <span className={s.group}>{items}</span>
          <span className={s.group}>{items}</span>
        </span>
      </button>
      {open && <EventRegister onClose={close} />}
    </>
  );
}
