import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/page/PageHero';
import CtaBand from '@/components/sections/CtaBand';
import { Icon } from '@/components/ui/Icons';
import s from '../deal-support/deal.module.css';

export const metadata: Metadata = {
  title: 'Services for startups and growing businesses',
  description:
    'Investment, compliance and growth services from BusinezExcellence StartX LLP: fundraising, grants, CSR funding, ROC and FEMA filings, automation and marketing.',
  alternates: { canonical: '/services' },
};

/* Service groups as approved for publication. Every item is quoted in writing before work starts. */
const groups = [
  {
    id: 'investment',
    icon: 'rocket',
    title: 'Investment',
    topic: 'Investment services',
    lead: 'Get ready for investors and raise the right kind of capital for your stage.',
    items: [
      { name: 'Investor readiness', text: 'Pitch deck, financial model, data room and the story investors look for.' },
      { name: 'Equity fundraising', text: 'Investor shortlists, warm introductions and support through to closing.', href: '/get-matched' },
      { name: 'Debt funding', text: 'Working capital, term loans and venture debt options that fit your cash flows.' },
      { name: 'Government grants and subsidies', text: 'Finding the schemes you qualify for and preparing the applications.' },
      { name: 'CSR funding', text: 'For eligible organisations: proposals and reporting for CSR partners.' },
      { name: 'Business tie-ups', text: 'Strategic partnerships, distribution and co-development deals.' },
    ],
  },
  {
    id: 'compliance',
    icon: 'scale',
    title: 'Compliance',
    topic: 'Compliance services',
    lead: 'Keep your company in good standing so diligence never holds up a round.',
    items: [
      { name: 'Company secretarial work', text: 'Board and shareholder meetings, minutes, registers and statutory records.' },
      { name: 'ROC and FEMA filings', text: 'Annual filings, share allotments, and FEMA reporting for foreign investment.' },
      { name: 'Closing support after a round', text: 'Resolutions, allotment, filings and an updated cap table.', href: '/deal-support' },
    ],
  },
  {
    id: 'growth',
    icon: 'chart',
    title: 'Growth',
    topic: 'Growth services',
    lead: 'Build the systems and the brand that let you scale after the money lands.',
    items: [
      { name: 'Operations and systems', text: 'Processes, dashboards and reporting that your team and investors can rely on.' },
      { name: 'Automation', text: 'Automating repetitive work in finance, compliance and customer operations.' },
      { name: 'Brand building', text: 'Positioning, identity and messaging for customers and investors.' },
      { name: 'Digital marketing', text: 'Website, search, social media and campaigns that bring in leads.' },
      { name: 'Proposals and reports', text: 'Investor updates, board packs, grant proposals and business reports.' },
    ],
  },
];

export default function ServicesPage() {
  return (
    <main>
      <PageHero
        crumb="Services"
        eyebrow="BusinezExcellence StartX LLP"
        title="Services for every *stage.*"
        text="Raisedesk is one part of what we do. Our team also helps startups and growing businesses with investment, compliance and growth."
        primary={{ label: 'Talk to our team', href: '/contact?topic=Investment%20services' }}
        secondary={{ label: 'Deal support', href: '/deal-support' }}
      />

      <section className={s.section}>
        <div className={s.inner}>
          {groups.map((g, i) => (
            <article key={g.id} id={g.id} className={s.service}>
              <div className={s.side}>
                <span className={s.num}>0{i + 1}</span>
                <span className={s.icon}>
                  <Icon name={g.icon} size={26} />
                </span>
              </div>
              <div>
                <h2>{g.title}</h2>
                <p className={s.lead}>{g.lead}</p>
                <h3>What we offer</h3>
                <ul>
                  {g.items.map((x) => (
                    <li key={x.name}>
                      <strong>{x.href ? <Link href={x.href}>{x.name}</Link> : x.name}</strong> — {x.text}
                    </li>
                  ))}
                </ul>
                <div className={s.links}>
                  <Link href={`/contact?topic=${encodeURIComponent(g.topic)}`} className="btn btn-primary">
                    Enquire about {g.title.toLowerCase()}
                  </Link>
                </div>
              </div>
            </article>
          ))}
          <p className={s.note}>
            Every service is provided by BusinezExcellence StartX LLP under a written engagement that sets out the scope and fees. We do not give
            investment advice. See our <Link href="/terms">Terms of use</Link>.
          </p>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
