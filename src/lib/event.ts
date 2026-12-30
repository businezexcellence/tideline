/**
 * Current event shown in the moving bar on the home page and in the registration popup.
 *
 * ADMIN ON/OFF SWITCH
 * - Quick way, no code change: in Vercel → Settings → Environment Variables add
 *   NEXT_PUBLIC_EVENT_BAR = off, then Redeploy. Delete the variable (or set it to on) and redeploy to show it again.
 * - Or set `enabled: false` below and push.
 * When it is off, the bar disappears and the registration form stops accepting entries.
 */
export const event = {
  id: 'pitch-tank-2027',
  enabled: true,
  name: 'Pitch Tank',
  host: 'Shilpi Kulshrestha',
  dateLabel: '9 January 2027',
  shortDate: 'Sat, 9 Jan 2027',
  city: 'Noida',
  tagline: 'Founders pitch live to angel investors and funds',
  description:
    'A live pitch event where early-stage founders pitch to angel investors and funds, hosted by Shilpi Kulshrestha and the Raisedesk team. Register to attend as a founder, an investor or a guest. We will email you the venue, timing and next steps.',
  partners: [
    { role: 'Event & Media Partner', name: 'XkluciB', logo: '/images/partners/xklucib.webp' },
    { role: 'Knowledge Partner', name: 'Shrivastav & Associates', detail: 'Chartered Accountants' },
  ],
  roles: ['Founder', 'Investor', 'Mentor / Advisor', 'Other'] as const,
} as const;

export const eventEnabled: boolean = event.enabled && process.env.NEXT_PUBLIC_EVENT_BAR !== 'off';
