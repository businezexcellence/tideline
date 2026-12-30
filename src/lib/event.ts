/**
 * Current event shown in the top bar and the registration popup.
 * To run the next event, change these values. The bar hides itself once `hideAfter` has passed.
 */
export const event = {
  id: 'pitch-tank-2027',
  name: 'Pitch Tank',
  host: 'Shilpi Kulshrestha',
  dateLabel: '9 January 2027',
  shortDate: 'Sat, 9 Jan 2027',
  mobileDate: '9 Jan',
  city: 'Noida',
  /** ISO time after which the bar disappears (end of event day, IST). */
  hideAfter: '2027-01-10T00:00:00+05:30',
  tagline: 'Founders pitch live to investors in Noida',
  description:
    'A live pitch event where early-stage founders pitch to angel investors and funds, hosted by Shilpi Kulshrestha and the Raisedesk team. Register to attend as a founder, an investor or a guest. We will email you the venue, timing and next steps.',
  partners: [
    { role: 'Event & Media Partner', name: 'XkluciB', logo: '/images/partners/xklucib.webp' },
    { role: 'Knowledge Partner', name: 'Shrivastav & Associates', detail: 'Chartered Accountants' },
  ],
  roles: ['Founder', 'Investor', 'Mentor / Advisor', 'Other'] as const,
} as const;

export const eventIsLive = (now = new Date()) => now < new Date(event.hideAfter);
