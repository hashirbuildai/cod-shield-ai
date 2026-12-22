import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  FileDown,
  History,
  MapPinOff,
  MessageSquare,
  PackageX,
  PhoneOff,
  Radar,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Link } from '../lib/router';

const HERO_IMAGE = '/src/assets/images/hero_cod_dispatch_1797956173409.jpg';
const WORKFLOW_IMAGE = '/src/assets/images/workflow_courier_hub_1797956174335.jpg';

const STATS = [
  {
    value: 'Rs 450–900',
    label: 'Typical RTO courier loss',
    context: 'Two-way shipping per failed COD parcel',
  },
  {
    value: '22–32%',
    label: 'Unverified order risk',
    context: 'Average fake or unreachable share in Pakistan',
  },
  {
    value: '92%',
    label: 'Buyer confirmation rate',
    context: 'Through one-tap WhatsApp-style prompts',
  },
  {
    value: '< 8 sec',
    label: 'Instant risk scoring',
    context: 'Before your team prints a single airway bill',
  },
];

const PROBLEMS = [
  {
    icon: PhoneOff,
    title: 'Fake & prank orders',
    body: 'Bots, competitors, and curious browsers drop numbers like 0300-1234567 and repeated test names that burn rider time.',
  },
  {
    icon: MapPinOff,
    title: 'Incomplete street addresses',
    body: 'Entries like "Near masjid" or "Main bazar" leave TCS, Leopards, and PostEx riders calling unanswered numbers for two days.',
  },
  {
    icon: PackageX,
    title: 'Repeat parcel returners',
    body: 'Serial non-collectors reorder across stores without warning. Checking order history per phone stops repeat losses immediately.',
  },
  {
    icon: Wallet,
    title: 'Two-way courier charges',
    body: 'Every refused COD parcel charges forward and reverse freight while locking stock away from genuine paying shoppers.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Order placed',
    body: 'A cash-on-delivery order lands from your Shopify or WooCommerce checkout with phone, address, city, and PKR value.',
  },
  {
    num: '02',
    title: 'AI risk score',
    body: 'COD Shield grades every order from 0 to 100 across phone validity, address detail, repeat returner history, and order value.',
  },
  {
    num: '03',
    title: 'WhatsApp-style confirmation chat',
    body: 'Buyers receive a fast one-tap confirmation message where they can Confirm Order, Fix Address inline, or Cancel immediately.',
  },
  {
    num: '04',
    title: 'Confirmed or Held automatically',
    body: 'Low and medium-risk confirmed orders turn Courier-ready. High-risk orders (70+) are held for manual review before dispatch.',
  },
];

const FEATURES = [
  {
    title: 'Risk Scoring Engine',
    body: 'Every phone pattern, missing house/street detail, suspicious name, and high-value PKR ticket gets scored transparently with exact point breakdowns.',
    icon: ShieldCheck,
    span: 'md:col-span-2',
  },
  {
    title: 'AI Confirmation Chat',
    body: 'Familiar WhatsApp-style bubbles let real Pakistani shoppers confirm or correct addresses in seconds without waiting for call-center shifts.',
    icon: MessageSquare,
    span: 'md:col-span-1',
  },
  {
    title: 'RTO Shield',
    body: 'Orders scoring 70 or above stay Held automatically—even if someone taps confirm—so risky parcels never reach courier pickup bags.',
    icon: Radar,
    span: 'md:col-span-1',
  },
  {
    title: 'Customer History',
    body: 'Matches incoming mobile numbers against past orders and returns to catch repeat refusers before you spend another rupee on freight.',
    icon: History,
    span: 'md:col-span-1',
  },
  {
    title: 'Courier-Ready Export',
    body: 'Filter down to verified orders and download a clean CSV ready for bulk booking with TCS, Leopards, Trax, or PostEx.',
    icon: FileDown,
    span: 'md:col-span-1',
  },
  {
    title: 'Self-Service Tracking',
    body: 'Share a direct CS-XXXX order status timeline so buyers see placement, risk check, confirmation, and dispatch status anytime.',
    icon: ArrowRight,
    span: 'md:col-span-2',
  },
];

const PRICING = [
  {
    name: 'Starter',
    audience: 'For new COD stores',
    price: 'Rs 4,500',
    period: '/month',
    highlight: false,
    items: [
      'Up to 500 COD orders/month',
      'Instant 0–100 risk scoring',
      'WhatsApp-style confirmation flow',
      'Basic order lookup timeline',
    ],
  },
  {
    name: 'Growth',
    audience: 'For scaling Shopify & Woo brands',
    price: 'Rs 12,500',
    period: '/month',
    highlight: true,
    items: [
      'Up to 2,500 COD orders/month',
      'Repeat returner phone history matching',
      'Auto-hold rules & manual review queue',
      'Courier-ready CSV bulk export',
    ],
  },
  {
    name: 'Pro',
    audience: 'For high-volume fulfillment teams',
    price: 'Rs 28,000',
    period: '/month',
    highlight: false,
    items: [
      'Unlimited COD orders & staff seats',
      'Custom risk weights per city & courier',
      'Multi-store dashboard & webhook API',
      'Dedicated onboarding specialist',
    ],
  },
];

const FAQS = [
  {
    q: 'How does COD Shield catch fake orders before dispatch?',
    a: 'Every incoming order is scored 0–100 against Pakistani mobile number formats (03XX-XXXXXXX), repeated or sequential test numbers, incomplete street addresses, suspicious names, high PKR COD amounts, and previous return history tied to the same phone.',
  },
  {
    q: 'What happens if a buyer enters an incomplete address like "Near masjid"?',
    a: 'The risk engine flags the missing house, plot, or street details immediately and adds risk points. During the WhatsApp-style confirmation chat, the customer can tap Change Address, enter a complete address inline, and trigger an instant live re-score.',
  },
  {
    q: 'Why are orders scoring 70+ held even if the buyer taps Confirm?',
    a: 'Prank buyers and repeat refusers routinely tap confirm on automated messages. Holding orders rated 70 or above ensures a store operator checks customer history, calls the number, or collects a partial advance deposit before booking courier freight.',
  },
  {
    q: 'Which Pakistani couriers and e-commerce platforms does this workflow support?',
    a: 'COD Shield fits standard Shopify and WooCommerce Pakistan COD checkouts and outputs clean Courier-ready CSV files compatible with TCS, Leopards, Trax, PostEx, and CallCourier.',
  },
  {
    q: 'Is my data sent to any server in this demo?',
    a: 'No. This interactive build runs completely inside your browser using localStorage with realistic sample Pakistani orders. No backend or API keys are required.',
  },
];

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <div className="hero-radial">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:pt-18">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-4 text-sm font-medium text-emerald-300">
              Built for Pakistani Shopify &amp; WooCommerce COD sellers
            </p>
            <h1 className="text-balance font-display text-[clamp(2.25rem,4.4vw,3.65rem)] font-extrabold leading-[1.08] tracking-tight text-white">
              Kill fake COD orders before they turn into RTO.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Score every cash-on-delivery order instantly, confirm real buyers via WhatsApp-style chat, and hold risky parcels before you pay two-way courier charges.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/demo"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 text-base font-semibold text-[#04130D] transition-colors hover:bg-emerald-400 whitespace-nowrap"
              >
                Try Live Demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/12 bg-white/[0.03] px-6 text-base font-medium text-slate-100 transition-colors hover:bg-white/[0.08] whitespace-nowrap"
              >
                See how it works
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0E1A2E] via-[#091220] to-[#0A1E1A] sm:min-h-[340px]">
              <img
                src={HERO_IMAGE}
                alt="Organized cash-on-delivery parcels at a modern e-commerce dispatch studio"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center opacity-90"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060A13]/85 via-[#060A13]/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200 sm:inset-x-5 sm:bottom-5">
                <span className="font-medium">Dispatch verification queue</span>
                <span className="text-slate-300 tabular-nums">Karachi · Lahore · Islamabad</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-stat strip below hero */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-[#0A111F] px-5 py-5">
              <p className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-emerald-300">{stat.label}</p>
              <p className="mt-0.5 text-xs text-slate-400">{stat.context}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Problem Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-amber-300">Why COD margins vanish</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Every unverified parcel leaks cash twice.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-400">
            In Pakistan, cash-on-delivery drives conversion—but without screening orders first, stores pay forward shipping, return freight, and dead inventory costs on avoidable refusals.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map((problem) => {
            const Icon = problem.icon;
            return (
              <article
                key={problem.title}
                className="glass-panel-subtle flex flex-col rounded-xl p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/12 text-amber-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {problem.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{problem.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-white/[0.06] bg-[#080E1A]/80"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-emerald-300">How it works</p>
              <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Four automated checks between checkout and courier pickup.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-400">
                No spreadsheet chasing and no endless confirmation calls. Route genuine orders straight to packing and freeze high-risk ones automatically.
              </p>

              <div className="mt-7 overflow-hidden rounded-xl border border-white/10 bg-[#0D1628]">
                <img
                  src={WORKFLOW_IMAGE}
                  alt="Neatly aligned fulfillment parcels sorted by verification status"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {STEPS.map((step) => (
                  <div key={step.num} className="grid grid-cols-12 gap-4 py-6">
                    <div className="col-span-2 sm:col-span-1">
                      <span className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                        {step.num}.
                      </span>
                    </div>
                    <div className="col-span-10 sm:col-span-11">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-300">Platform capabilities</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Everything needed to protect Pakistani COD operations.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className={`glass-panel flex flex-col justify-between rounded-xl p-6 ${feature.span}`}
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
                    {feature.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Pricing Placeholder Section */}
      <section className="border-t border-white/[0.06] bg-[#070C17]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-amber-300">Placeholder pricing — PKR plans</p>
              <h2 className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Simple monthly tiers sized for your order volume.
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Indicative placeholder pricing for demo review only.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {PRICING.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-xl border p-6 ${
                  plan.highlight
                    ? 'border-emerald-400/45 bg-gradient-to-b from-emerald-500/10 to-[#0C1424]'
                    : 'border-white/[0.08] bg-[#0B1221]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="text-xs font-medium text-emerald-300">Most popular</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{plan.audience}</p>

                  <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/[0.08] pb-6">
                    <span className="font-mono text-3xl font-semibold text-white tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-sm text-slate-400">{plan.period}</span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-slate-300">
                    {plan.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/demo"
                  className={`mt-8 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                    plan.highlight
                      ? 'bg-emerald-500 text-[#04130D] hover:bg-emerald-400'
                      : 'border border-white/12 bg-white/[0.04] text-white hover:bg-white/[0.08]'
                  }`}
                >
                  Try Live Demo
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-emerald-300">Questions</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-white transition-colors hover:text-emerald-300"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-emerald-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-slate-400 sm:text-base">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="glass-panel rounded-2xl px-6 py-10 text-center sm:px-10 sm:py-14">
          <h2 className="mx-auto max-w-2xl text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Score a real or fake COD order in ten seconds.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Run both presets in the interactive simulator, confirm or fix addresses via WhatsApp-style chat, and trace the generated order ID in Tracking.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/demo"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-7 text-base font-semibold text-[#04130D] transition-colors hover:bg-emerald-400 whitespace-nowrap"
            >
              Try Live Demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/track"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] px-7 text-base font-medium text-white transition-colors hover:bg-white/[0.08] whitespace-nowrap"
            >
              Track a sample order
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
