/**
 * Brand typefaces, self-hosted by Next.js (next/font).
 * The font files are downloaded at build time and served from raisedesk.in itself,
 * so visitors' browsers never contact Google and no consent is needed.
 */
import { Cormorant_Garamond, DM_Sans, DM_Serif_Display, Noto_Sans_Meetei_Mayek, Noto_Sans_Ol_Chiki } from 'next/font/google';

export const display = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

export const elegant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-elegant',
  display: 'swap',
});

export const sans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

/* Scripts many devices lack a font for (consent notice). Not preloaded: the
   browser downloads them only when that language is shown. */
export const olChiki = Noto_Sans_Ol_Chiki({ weight: '400', variable: '--font-olck', display: 'swap', preload: false });
export const meeteiMayek = Noto_Sans_Meetei_Mayek({ weight: '400', variable: '--font-mtei', display: 'swap', preload: false });

export const fontVariables = [display, elegant, sans, olChiki, meeteiMayek].map((f) => f.variable).join(' ');
