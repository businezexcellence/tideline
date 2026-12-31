import { jsonLd } from '@/lib/jsonld';
import { siteUrl } from '@/lib/siteUrl';
import type { Metadata, Viewport } from 'next';
import SmoothScroll from '@/components/layout/SmoothScroll';
import Navbar from '@/components/layout/Navbar';
import EventBar from '@/components/event/EventBar';
import Footer from '@/components/layout/Footer';
import WaterRipple from '@/components/effects/WaterRipple';
import DesignerCursor from '@/components/effects/DesignerCursor';
import { effects } from '@/lib/site';
import ConsentBanner from '@/components/privacy/ConsentBanner';
import { fontVariables } from '@/lib/fonts';
import { grievanceOfficer } from '@/lib/privacy';
import './globals.css';

const shareTitle = 'Raisedesk — Capital finds its direction';
const shareText =
  'We connect founders with investors who fit their stage, sector and round. Every match is scored on five factors and reviewed by our team. A product of BusinezExcellence StartX LLP.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'Raisedesk',
  authors: [{ name: 'BusinezExcellence StartX LLP' }],
  publisher: 'BusinezExcellence StartX LLP',
  title: {
    default: shareTitle,
    template: '%s · Raisedesk',
  },
  description: shareText,
  openGraph: {
    type: 'website',
    siteName: 'Raisedesk',
    locale: 'en_IN',
    title: shareTitle,
    description: shareText,
    images: [{ url: '/og-image-v2.jpg', width: 1200, height: 630, alt: shareTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: shareTitle,
    description: shareText,
    images: ['/og-image-v2.jpg'],
  },
};

/** Organization + WebSite structured data for Google. */
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'Raisedesk',
      legalName: 'BusinezExcellence StartX LLP',
      url: siteUrl,
      logo: `${siteUrl}/icon-512.png`,
      email: grievanceOfficer.email,
      telephone: grievanceOfficer.phoneHref,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Anthurium Office Space, Sector 73',
        addressLocality: 'Noida',
        addressRegion: 'Uttar Pradesh',
        postalCode: '201307',
        addressCountry: 'IN',
      },
      founder: {
        '@type': 'Person',
        name: 'Shilpi Kulshrestha',
        jobTitle: 'Company Secretary',
        sameAs: ['https://www.linkedin.com/in/shilpikulshrestha/', 'https://dpdpa.businezexcellence.com/authors/shilpi-kulshrestha'],
      },
    },
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: siteUrl, name: 'Raisedesk', publisher: { '@id': `${siteUrl}/#organization` } },
  ],
};

export const viewport: Viewport = {
  themeColor: '#0B0F0E',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <head>
        {/* Brand curtain: once per visit, and never on the forms (/get-matched, /contact). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var p=location.pathname;if(sessionStorage.getItem('rd-curtain')||/^\\/(get-matched|contact)/.test(p)){document.documentElement.setAttribute('data-curtain-seen','')}sessionStorage.setItem('rd-curtain','1')}catch(e){}",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(orgJsonLd) }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <SmoothScroll>
          <EventBar />
          <Navbar />
          <div id="main-content" tabIndex={-1}>
            {children}
          </div>
          <Footer />
          <WaterRipple />
          {effects.designerCursor && <DesignerCursor />}
          <ConsentBanner />
        </SmoothScroll>
      </body>
    </html>
  );
}
