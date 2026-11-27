export type PriceCategory = 'Mailboxes' | 'Sending' | 'Marketing';

export interface PriceItem {
  id: string;
  category: PriceCategory;
  name: string;
  unitLabel: string;
  partnerPrice: number;
  listPrice: number;
}

export interface ScenarioPreset {
  id: '10' | '50' | '150';
  label: string;
  shortLabel: string;
  clients: number;
  mailboxes: number;
  unitListPrice: number;
  unitWholesalePrice: number;
  clientPaysMonthly: number;
  partnerPaysMonthly: number;
  monthlyProfit: number;
  annualSpread: number;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: '10',
    label: '1 Client · 10 Mailboxes',
    shortLabel: '10 Mailboxes',
    clients: 1,
    mailboxes: 10,
    unitListPrice: 1020,
    unitWholesalePrice: 714,
    clientPaysMonthly: 10200,
    partnerPaysMonthly: 7140,
    monthlyProfit: 3060,
    annualSpread: 36720,
  },
  {
    id: '50',
    label: '5 Clients · 50 Mailboxes',
    shortLabel: '50 Mailboxes',
    clients: 5,
    mailboxes: 50,
    unitListPrice: 1020,
    unitWholesalePrice: 714,
    clientPaysMonthly: 51000,
    partnerPaysMonthly: 35700,
    monthlyProfit: 15300,
    annualSpread: 183600,
  },
  {
    id: '150',
    label: '15 Clients · 150 Mailboxes',
    shortLabel: '150 Mailboxes',
    clients: 15,
    mailboxes: 150,
    unitListPrice: 1020,
    unitWholesalePrice: 714,
    clientPaysMonthly: 153000,
    partnerPaysMonthly: 107100,
    monthlyProfit: 45900,
    annualSpread: 550800,
  },
];

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

function buildAllPrices(): PriceItem[] {
  const items: PriceItem[] = [];

  // 16 Mailbox plans (anchored directly to Mailyte's real wholesale pricing)
  const mailboxPlans: Array<{ name: string; unitLabel: string; partnerPrice: number }> = [
    { name: 'Shared mailbox (Standard)', unitLabel: 'per mailbox / mo', partnerPrice: 357 },
    { name: 'Standard mailbox', unitLabel: 'per mailbox / mo', partnerPrice: 714 },
    { name: 'Shared mailbox (Pro)', unitLabel: 'per mailbox / mo', partnerPrice: 840 },
    { name: 'Pro mailbox', unitLabel: 'per mailbox / mo', partnerPrice: 1680 },
    { name: 'Standard mailbox · 5-seat pack', unitLabel: '5 mailboxes / mo', partnerPrice: 3570 },
    { name: 'Standard mailbox · 10-seat pack', unitLabel: '10 mailboxes / mo', partnerPrice: 7140 },
    { name: 'Standard mailbox · 25-seat pack', unitLabel: '25 mailboxes / mo', partnerPrice: 17850 },
    { name: 'Standard mailbox · 50-seat pack', unitLabel: '50 mailboxes / mo', partnerPrice: 35700 },
    { name: 'Standard mailbox · 100-seat pack', unitLabel: '100 mailboxes / mo', partnerPrice: 71400 },
    { name: 'Pro mailbox · 5-seat pack', unitLabel: '5 mailboxes / mo', partnerPrice: 8400 },
    { name: 'Pro mailbox · 10-seat pack', unitLabel: '10 mailboxes / mo', partnerPrice: 16800 },
    { name: 'Pro mailbox · 25-seat pack', unitLabel: '25 mailboxes / mo', partnerPrice: 42000 },
    { name: 'Pro mailbox · 50-seat pack', unitLabel: '50 mailboxes / mo', partnerPrice: 84000 },
    { name: 'Mailbox archive storage (+50 GB)', unitLabel: 'per add-on / mo', partnerPrice: 1050 },
    { name: 'Mailbox archive storage (+200 GB)', unitLabel: 'per add-on / mo', partnerPrice: 3500 },
    { name: 'Custom domain alias bundle (25 domains)', unitLabel: 'per bundle / mo', partnerPrice: 2450 },
  ];

  mailboxPlans.forEach((plan, index) => {
    items.push({
      id: `mb-${index + 1}`,
      category: 'Mailboxes',
      name: plan.name,
      unitLabel: plan.unitLabel,
      partnerPrice: plan.partnerPrice,
      listPrice: Math.round(plan.partnerPrice / 0.7),
    });
  });

  // 84 Sending plans (anchored directly to Mailyte's Pro & Scale sending tiers + retention/IP options)
  const coreSendingPlans: Array<{ name: string; unitLabel: string; partnerPrice: number }> = [
    { name: 'Pro 25k', unitLabel: '25,000 emails / mo', partnerPrice: 3185 },
    { name: 'Pro 50k', unitLabel: '50,000 emails / mo', partnerPrice: 6370 },
    { name: 'Pro 100k', unitLabel: '100,000 emails / mo', partnerPrice: 12775 },
    { name: 'Pro 250k', unitLabel: '250,000 emails / mo', partnerPrice: 31990 },
    { name: 'Scale 100k', unitLabel: '100,000 emails / mo', partnerPrice: 33775 },
    { name: 'Scale 250k', unitLabel: '250,000 emails / mo', partnerPrice: 52990 },
    { name: 'Pro 500k', unitLabel: '500,000 emails / mo', partnerPrice: 63980 },
    { name: 'Scale 500k', unitLabel: '500,000 emails / mo', partnerPrice: 84980 },
    { name: 'Pro 1M', unitLabel: '1,000,000 emails / mo', partnerPrice: 127995 },
    { name: 'Scale 1M', unitLabel: '1,000,000 emails / mo', partnerPrice: 148995 },
    { name: 'Scale 2.5M', unitLabel: '2,500,000 emails / mo', partnerPrice: 341005 },
    { name: 'Scale 5M', unitLabel: '5,000,000 emails / mo', partnerPrice: 661045 },
  ];

  coreSendingPlans.forEach((plan, index) => {
    items.push({
      id: `snd-core-${index + 1}`,
      category: 'Sending',
      name: plan.name,
      unitLabel: plan.unitLabel,
      partnerPrice: plan.partnerPrice,
      listPrice: Math.round(plan.partnerPrice / 0.7),
    });
  });

  // 72 additional Sending volume, retention, dedicated IP & multi-region SKU combinations (12 + 72 = 84)
  const sendingVolumes = [
    { label: '10k', desc: '10,000 emails / mo', base: 1400 },
    { label: '75k', desc: '75,000 emails / mo', base: 9555 },
    { label: '150k', desc: '150,000 emails / mo', base: 19180 },
    { label: '350k', desc: '350,000 emails / mo', base: 44765 },
    { label: '750k', desc: '750,000 emails / mo', base: 95970 },
    { label: '1.5M', desc: '1,500,000 emails / mo', base: 191975 },
    { label: '2M', desc: '2,000,000 emails / mo', base: 255990 },
    { label: '3.5M', desc: '3,500,000 emails / mo', base: 477400 },
    { label: '7.5M', desc: '7,500,000 emails / mo', base: 991550 },
    { label: '10M', desc: '10,000,000 emails / mo', base: 1322090 },
    { label: '15M', desc: '15,000,000 emails / mo', base: 1983135 },
    { label: '20M', desc: '20,000,000 emails / mo', base: 2644180 },
  ];

  const sendingVariants = [
    { suffix: 'Starter', multiplier: 0.9, note: '7-day log retention' },
    { suffix: 'Standard', multiplier: 1.0, note: '15-day log retention' },
    { suffix: 'Pro + Logs', multiplier: 1.15, note: '30-day log retention' },
    { suffix: 'Scale + Dedicated IP', multiplier: 1.38, note: '1 dedicated IP · 60-day logs' },
    { suffix: 'Agency Multi-Domain', multiplier: 1.48, note: '25 client domains · webhooks' },
    { suffix: 'Enterprise Compliance', multiplier: 1.72, note: '90-day logs · priority queue' },
  ];

  sendingVolumes.forEach((vol, vIdx) => {
    sendingVariants.forEach((variant, varIdx) => {
      const partnerPrice = Math.round((vol.base * variant.multiplier) / 5) * 5;
      items.push({
        id: `snd-var-${vIdx + 1}-${varIdx + 1}`,
        category: 'Sending',
        name: `${variant.suffix} ${vol.label}`,
        unitLabel: `${vol.desc} · ${variant.note}`,
        partnerPrice,
        listPrice: Math.round(partnerPrice / 0.7),
      });
    });
  });

  // 65 Marketing plans (anchored at ₦2,030 / 1,000 emails / mo)
  const marketingCore: Array<{ name: string; unitLabel: string; partnerPrice: number }> = [
    { name: 'Marketing 1k', unitLabel: '1,000 emails / mo', partnerPrice: 2030 },
    { name: 'Marketing 2.5k', unitLabel: '2,500 emails / mo', partnerPrice: 4550 },
    { name: 'Marketing 5k', unitLabel: '5,000 emails / mo', partnerPrice: 8400 },
    { name: 'Marketing 10k', unitLabel: '10,000 emails / mo', partnerPrice: 15400 },
    { name: 'Marketing 25k', unitLabel: '25,000 emails / mo', partnerPrice: 35000 },
  ];

  marketingCore.forEach((plan, index) => {
    items.push({
      id: `mkt-core-${index + 1}`,
      category: 'Marketing',
      name: plan.name,
      unitLabel: plan.unitLabel,
      partnerPrice: plan.partnerPrice,
      listPrice: Math.round(plan.partnerPrice / 0.7),
    });
  });

  const marketingTiers = [
    { label: '15k', desc: '15,000 emails / mo', base: 22400 },
    { label: '50k', desc: '50,000 emails / mo', base: 64400 },
    { label: '75k', desc: '75,000 emails / mo', base: 92400 },
    { label: '100k', desc: '100,000 emails / mo', base: 119000 },
    { label: '150k', desc: '150,000 emails / mo', base: 171500 },
    { label: '250k', desc: '250,000 emails / mo', base: 273000 },
    { label: '500k', desc: '500,000 emails / mo', base: 518000 },
    { label: '750k', desc: '750,000 emails / mo', base: 749000 },
    { label: '1M', desc: '1,000,000 emails / mo', base: 966000 },
    { label: '2M', desc: '2,000,000 emails / mo', base: 1862000 },
    { label: '3M', desc: '3,000,000 emails / mo', base: 2730000 },
    { label: '5M', desc: '5,000,000 emails / mo', base: 4410000 },
  ];

  const marketingEditions = [
    { suffix: 'Campaigns', multiplier: 1.0, note: 'Broadcasts & templates' },
    { suffix: 'Automation', multiplier: 1.2, note: 'Journeys & triggers' },
    { suffix: 'Agency Suite', multiplier: 1.35, note: 'Sub-accounts & approvals' },
    { suffix: 'Growth + Dedicated IP', multiplier: 1.5, note: 'Dedicated IP warmup' },
    { suffix: 'Enterprise Broadcast', multiplier: 1.75, note: 'Custom DKIM & SLA' },
  ];

  marketingTiers.forEach((tier, tIdx) => {
    marketingEditions.forEach((ed, eIdx) => {
      const partnerPrice = Math.round((tier.base * ed.multiplier) / 5) * 5;
      items.push({
        id: `mkt-ed-${tIdx + 1}-${eIdx + 1}`,
        category: 'Marketing',
        name: `${ed.suffix} ${tier.label}`,
        unitLabel: `${tier.desc} · ${ed.note}`,
        partnerPrice,
        listPrice: Math.round(partnerPrice / 0.7),
      });
    });
  });

  return items;
}

export const ALL_PRICES: PriceItem[] = buildAllPrices(); // 16 + 84 + 65 = 165 prices

export interface GuideDoc {
  id: 'domain-dns' | 'wallet-billing' | 'api-webhooks';
  title: string;
  readTime: string;
  summary: string;
  steps: Array<{ heading: string; detail: string; code?: string }>;
}

export const SETUP_GUIDES: GuideDoc[] = [
  {
    id: 'domain-dns',
    title: 'Guide: Domain & DNS setup for clients',
    readTime: '3 min read',
    summary:
      'Authenticate each client domain cleanly using SPF, DKIM, and MX records so client mail lands in the primary inbox.',
    steps: [
      {
        heading: '1. Add the client domain from Partners → Overview',
        detail:
          'Create a client workspace and enter their domain (for example, clientcompany.com). Mailyte isolates logs, mailboxes, and sending reputation per domain.',
      },
      {
        heading: '2. Publish DNS records at your client’s registrar',
        detail:
          'Copy the generated MX, SPF, and DKIM TXT records into Cloudflare, Namecheap, Whogohost, or Qservers. Propagation usually completes in 5–15 minutes.',
        code: 'TXT  @     "v=spf1 include:spf.mailyte.com ~all"\nTXT  dkim1._domainkey  "v=DKIM1; k=rsa; p=MIIBIjANBgkqh..."\nMX   @     10 mx1.mailyte.com',
      },
      {
        heading: '3. Provision mailboxes & verify live delivery',
        detail:
          'Once DNS status turns green, create mailboxes or generate a client SMTP/API key and send a test message directly from the dashboard.',
      },
    ],
  },
  {
    id: 'wallet-billing',
    title: 'Guide: How wallet top-ups & billing work',
    readTime: '2 min read',
    summary:
      'Fund your Naira wholesale wallet at your own pace with no monthly minimum—renewals are deducted automatically on the 1st.',
    steps: [
      {
        heading: '1. Top up in Naira via bank transfer or card',
        detail:
          'Add funds anytime in Naira from Billing → Wallet using instant Nigerian virtual account transfer or card checkout. There is zero minimum monthly commitment.',
      },
      {
        heading: '2. Prorated mid-month client additions',
        detail:
          'When you add 10 mailboxes for a new client on the 15th, your wallet is only charged for the remaining days of the month at your 30% wholesale discount.',
      },
      {
        heading: '3. Automated 1st-of-month renewal',
        detail:
          'Active client mailboxes and sending plans renew automatically from your wallet on the 1st of each month, while you invoice clients on your own schedule and terms.',
      },
    ],
  },
  {
    id: 'api-webhooks',
    title: 'Docs: Provisioning via API & webhooks',
    readTime: '4 min read',
    summary:
      'Automate client onboarding, mailbox creation, and suspension directly from your agency portal, WHMCS, or custom SaaS billing flow.',
    steps: [
      {
        heading: '1. Authenticate with your Partner API key',
        detail:
          'Generate a scoped partner token under Developer → API Keys to manage sub-workspaces and wholesale allocations programmatically.',
        code: 'POST https://api.mailyte.com/v1/partner/workspaces\nAuthorization: Bearer mly_partner_live_9f8a...\nContent-Type: application/json\n\n{\n  "company": "Kora Health Ltd",\n  "domain": "korahealth.africa",\n  "mailbox_plan": "standard_mailbox",\n  "seats": 12\n}',
      },
      {
        heading: '2. Listen for DNS & renewal webhooks',
        detail:
          'Subscribe to workspace.dns_verified and wallet.renewal_processed events so your own billing system stays synchronized with Mailyte.',
      },
    ],
  },
];

export interface DeliveryArchetype {
  id: 'agency' | 'msp' | 'developer';
  label: string;
  headline: string;
  description: string;
  sampleClients: Array<{
    domain: string;
    service: string;
    wholesale: number;
    clientBilled: number;
  }>;
}

export const DELIVERY_ARCHETYPES: DeliveryArchetype[] = [
  {
    id: 'agency',
    label: 'Web Agency',
    headline: 'Bundle business email into website retainers',
    description:
      'Add client domains like clientcompany.com, provision 5–20 mailboxes in two minutes, and include email inside your monthly site care plan.',
    sampleClients: [
      {
        domain: 'clientcompany.com',
        service: '10 Standard mailboxes',
        wholesale: 7140,
        clientBilled: 12000,
      },
      {
        domain: 'lagosstudio.ng',
        service: '6 Standard mailboxes + Marketing 1k',
        wholesale: 6314,
        clientBilled: 10500,
      },
      {
        domain: 'tundecapital.com',
        service: '15 Pro mailboxes',
        wholesale: 25200,
        clientBilled: 37500,
      },
    ],
  },
  {
    id: 'msp',
    label: 'Managed IT / MSP',
    headline: 'Centralize Naira billing for SME client fleets',
    description:
      'Manage DNS, SPF/DKIM, and user seats across dozens of Nigerian and African businesses from one wallet while issuing one local Naira invoice.',
    sampleClients: [
      {
        domain: 'korahealth.africa',
        service: '25 Standard mailboxes + Pro 25k',
        wholesale: 21035,
        clientBilled: 32500,
      },
      {
        domain: 'mainlandlogistics.ng',
        service: '40 Standard mailboxes',
        wholesale: 28560,
        clientBilled: 44000,
      },
      {
        domain: 'crestlaw.com.ng',
        service: '12 Pro mailboxes',
        wholesale: 20160,
        clientBilled: 30000,
      },
    ],
  },
  {
    id: 'developer',
    label: 'SaaS / Developer',
    headline: 'Provision sending & inboxes from your own app',
    description:
      'Trigger workspace creation via API when a customer upgrades in your product, pay 30% wholesale in Naira, and mark up your plan tier.',
    sampleClients: [
      {
        domain: 'paygrid.africa',
        service: 'Pro 100k transactional sending',
        wholesale: 12775,
        clientBilled: 22000,
      },
      {
        domain: 'shopkobo.ng',
        service: 'Pro 50k + 5 Shared mailboxes',
        wholesale: 8155,
        clientBilled: 14000,
      },
      {
        domain: 'sendstack.io',
        service: 'Scale 250k + Dedicated IP',
        wholesale: 52990,
        clientBilled: 80000,
      },
    ],
  },
];

export const COUNTRIES = [
  'Nigeria',
  'Ghana',
  'Kenya',
  'South Africa',
  'Rwanda',
  'Egypt',
  'United Kingdom',
  'United States',
  'Other',
];

export const NIGERIAN_BANKS = [
  'Guaranty Trust Bank (GTBank)',
  'Access Bank',
  'Zenith Bank',
  'United Bank for Africa (UBA)',
  'First Bank of Nigeria',
  'Stanbic IBTC Bank',
  'Fidelity Bank',
  'Kuda Microfinance Bank',
  'Moniepoint Microfinance Bank',
  'Providus Bank',
];

export const SELL_CHANNELS = [
  'By hand, from this dashboard',
  'With the API, from my own system',
  'From my billing system',
];
