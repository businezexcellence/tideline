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
  hostedBy: 'Curated & hosted by Raisedesk, a Businezexcellence StartX LLP initiative',
  dateLabel: '9 January 2027',
  shortDate: 'Sat, 9 Jan 2027',
  city: 'Noida',
  tagline: 'Founders pitch live to angel investors and funds',
  /** Pitch deck upload: required for everyone. Vercel accepts up to 4.5 MB per request, so files are capped at 4 MB.
   *  Any common document or image format is accepted; programs and scripts are not. */
  deck: {
    maxBytes: 4 * 1024 * 1024,
    accept: '.pdf,.ppt,.pptx,.pps,.ppsx,.key,.odp,.doc,.docx,.odt,.rtf,.txt,.xls,.xlsx,.ods,.csv,.png,.jpg,.jpeg,.webp',
    types: ['pdf', 'ppt', 'pptx', 'pps', 'ppsx', 'key', 'odp', 'doc', 'docx', 'odt', 'rtf', 'txt', 'xls', 'xlsx', 'ods', 'csv', 'png', 'jpg', 'jpeg', 'webp'],
  },
  partners: [
    { role: 'Event & Media Partner', name: 'XkluciB', logo: '/images/partners/xklucib.webp' },
    { role: 'Knowledge Partner', name: 'Shrivastav & Associates', detail: 'Chartered Accountants', mark: '/images/partners/ca-india.svg' },
    /* Gifting partner: add their logo file to public/images/partners/ and set `logo` to show it instead of the name. */
    { role: 'Gifting Partner', name: 'Saveit', detail: 'saveit.in' },
  ],
  roles: ['Founder', 'Investor'] as const,
  /** Brand shown at the top of the form. Put the Businezexcellence logo file in public/images/partners/
   *  and set its path in `logo` (PNG with transparent background or SVG). Until then the name is shown as text. */
  organiser: { name: 'Businezexcellence StartX LLP', logo: '' as string },
} as const;

export const eventEnabled: boolean = event.enabled && process.env.NEXT_PUBLIC_EVENT_BAR !== 'off';
