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

  // 84 Sending plans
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

  // 65 Marketing plans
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
  drawerTitle: string;
  drawerSubtitle: string;
  intro: string;
  steps: Array<{ heading: string; detail: string }>;
  highlightsTitle: string;
  highlights: Array<{ label: string; detail: string }>;
  primaryActionLabel: string;
  secondaryActionLabel?: string;
}

export const SETUP_GUIDES: GuideDoc[] = [
  {
    id: 'domain-dns',
    drawerTitle: 'Set up a client domain',
    drawerSubtitle: 'A practical overview for setting up this part of your partner workflow.',
    intro:
      'A client can use addresses on their own domain once its mail records point to Mailyte. Mailyte generates the records; you publish them with the client’s DNS host and verify them.',
    steps: [
      {
        heading: '1. Add the client’s domain',
        detail:
          'Open Domains, choose Add Domain, and enter the domain exactly as owned—for example, example.com, not www.example.com or an email address.',
      },
      {
        heading: '2. Copy the records into DNS',
        detail:
          'Open the new domain’s DNS Records tab. Copy each record’s type, name, and value into the client’s registrar or DNS host. For MX, copy the priority too; use the copy controls rather than retyping long values.',
      },
      {
        heading: '3. Verify, then create mailboxes',
        detail:
          'Save the DNS changes, return to Mailyte, and press Verify. Records can take minutes—and sometimes up to an hour—to appear everywhere. Once the domain is Active, you can create its mailboxes.',
      },
    ],
    highlightsTitle: 'What each record does',
    highlights: [
      { label: 'MX', detail: 'Routes incoming mail to Mailyte.' },
      { label: 'SPF', detail: 'Lists the services allowed to send mail for the domain.' },
      { label: 'DKIM', detail: 'Cryptographically signs outgoing email for inbox trust.' },
      { label: 'DMARC', detail: 'Tells receiving servers how to handle unverified mail.' },
    ],
    primaryActionLabel: 'Read the domain guide',
  },
  {
    id: 'wallet-billing',
    drawerTitle: 'Partner wallet & renewals',
    drawerSubtitle: 'A practical overview for setting up this part of your partner workflow.',
    intro:
      'The partner wallet pays Mailyte for your active customer plans at your wholesale rates. Your customers pay you separately, on the prices and schedule you choose.',
    steps: [
      {
        heading: '1. Top up the wallet',
        detail:
          'Open the partner Wallet and add funds by the available payment method. The page shows the current minimum top-up for your account before you start.',
      },
      {
        heading: '2. Mailyte renews active plans',
        detail:
          'Customer subscriptions renew from your wallet on the 1st of the month. The Wallet page shows your balance, estimated monthly run-rate, and the next renewal date.',
      },
      {
        heading: '3. Keep an eye on the balance',
        detail:
          'If the wallet is short, Mailyte tries your saved card or sends a payment link. At zero balance, customers have a 7-day grace period. Top up in time to keep their service running.',
      },
    ],
    highlightsTitle: 'What you can check in Wallet',
    highlights: [
      { label: 'Balance', detail: 'Funds currently available for customer renewals.' },
      { label: 'Run-rate', detail: 'A monthly estimate based on active customer plans.' },
      { label: 'Next renewal', detail: 'Automatic monthly pull scheduled on the 1st.' },
      { label: 'Grace window', detail: '7-day buffer if a top-up is delayed.' },
    ],
    primaryActionLabel: 'Open partner wallet',
  },
  {
    id: 'api-webhooks',
    drawerTitle: 'Connect your systems',
    drawerSubtitle: 'A practical overview for setting up this part of your partner workflow.',
    intro:
      'Use an API key when your software needs to call Mailyte. Use webhooks when your system needs to hear about supported events—such as a message being delivered or bounced.',
    steps: [
      {
        heading: '1. Create a key for one integration',
        detail:
          'In Developer → API Keys, give the key a recognizable name and only the scopes the integration needs. You can also set an expiry and restrict the IP addresses it can be used from.',
      },
      {
        heading: '2. Store the secret safely',
        detail:
          'Copy the key when it is created; it is shown only once. Keep it in a secret manager or environment variable, not committed code. Use separate keys so one integration can be rotated without interrupting others.',
      },
      {
        heading: '3. Subscribe to the events you use',
        detail:
          'In Developer → Webhooks, add an HTTPS endpoint and select only the events your application handles. Events cover email delivery and contact checks; webhooks are not a separate partner billing or renewal feed.',
      },
      {
        heading: '4. Make your handler resilient',
        detail:
          'Webhook delivery is retried after failures, and repeated events can occur. Return a success response quickly, process work asynchronously, and make handling idempotent. Sustained failures can disable an endpoint.',
      },
    ],
    highlightsTitle: 'Integration checklist',
    highlights: [
      { label: 'Scoped keys', detail: 'Limit permissions per app or client flow.' },
      { label: 'Idempotency', detail: 'Safely ignore duplicate webhook deliveries.' },
    ],
    primaryActionLabel: 'Read API key guide',
    secondaryActionLabel: 'Read webhook guide',
  },
];

export interface PartnerStoryRole {
  id: 'agency' | 'msp' | 'developer';
  label: string;
  personaSubtitle: string;
  before: string;
  during: string;
  after: string;
  exampleClient: string;
  examplePlan: string;
  clientPays: number;
  wholesaleCost: number;
  monthlyProfit: number;
  annualSpread: number;
  simulatorPreset: {
    clients: number;
    mailboxesPerClient: number;
    markupPct: number;
  };
}

export const PARTNER_STORIES: PartnerStoryRole[] = [
  {
    id: 'agency',
    label: 'Web agency',
    personaSubtitle: 'Turn one-off website launches into monthly Naira retainers.',
    before: 'You finish a client site and tell them to buy business email elsewhere—losing recurring revenue at handover.',
    during: 'Add their domain in Mailyte, publish DNS once, and provision 10 Standard mailboxes at ₦714 each.',
    after: 'Bundle email into your monthly care plan and keep every Naira above wholesale cost.',
    exampleClient: 'adebayo-law.com',
    examplePlan: '10 Standard mailboxes',
    clientPays: 10200,
    wholesaleCost: 7140,
    monthlyProfit: 3060,
    annualSpread: 36720,
    simulatorPreset: {
      clients: 1,
      mailboxesPerClient: 10,
      markupPct: 42.9,
    },
  },
  {
    id: 'msp',
    label: 'Managed IT / MSP',
    personaSubtitle: 'Consolidate scattered SME mailboxes under one Naira wallet.',
    before: 'Five SME clients juggle failed USD cards and separate hosts while calling you whenever mail breaks.',
    during: 'Move all 50 seats into one Mailyte partner wallet that renews automatically on the 1st.',
    after: 'You manage every domain from one screen, bill in Naira, and earn steady monthly spread.',
    exampleClient: '5 SME client domains',
    examplePlan: '50 Standard mailboxes',
    clientPays: 51000,
    wholesaleCost: 35700,
    monthlyProfit: 15300,
    annualSpread: 183600,
    simulatorPreset: {
      clients: 5,
      mailboxesPerClient: 10,
      markupPct: 42.9,
    },
  },
  {
    id: 'developer',
    label: 'SaaS / Developer',
    personaSubtitle: 'Package transactional alerts and team email right inside your app.',
    before: 'Each client app relies on separate SMTP accounts and unpredictable FX billing as volume scales.',
    during: 'Provision client domains via API and fund Sending + Mailboxes from your 30%-off Naira wallet.',
    after: 'Include reliable OTPs, receipts, and custom-domain mail in your plan tier and keep the margin.',
    exampleClient: 'mail.paygrid.africa',
    examplePlan: 'Pro 100k Sending API',
    clientPays: 18250,
    wholesaleCost: 12775,
    monthlyProfit: 5475,
    annualSpread: 65700,
    simulatorPreset: {
      clients: 3,
      mailboxesPerClient: 10,
      markupPct: 42.9,
    },
  },
];

export interface CustomerServicePlan {
  product: PriceCategory;
  planName: string;
  unitPrice: number;
  quantity: number; // mailbox count for Mailboxes, 1 for Sending/Marketing
}

export interface DnsRecordEntry {
  id: string;
  group: 'Receiving' | 'Sending' | 'Protection' | 'Mail apps';
  type: 'TXT' | 'MX' | 'CNAME' | 'SRV';
  priority?: string;
  host: string;
  value: string;
  verified: boolean;
}

export interface CustomerDomain {
  domain: string;
  ownershipVerified: boolean;
  records: DnsRecordEntry[];
}

export interface CustomerMailbox {
  address: string;
  displayName: string;
  status: 'Active' | 'Verifying' | 'Test' | 'Pending';
  createdAt: string;
}

export interface PartnerCustomer {
  id: string;
  name: string;
  services: CustomerServicePlan[];
  domains: CustomerDomain[];
  mailboxes: CustomerMailbox[];
  reference: string;
  status: 'Running' | 'Test' | 'Suspended';
  startedDate: string;
  nextRenewal: string;
}

export function buildMailyteDnsRecords(
  domain: string,
  allVerified = false
): DnsRecordEntry[] {
  return [
    {
      id: `${domain}-dkim`,
      group: 'Sending',
      type: 'TXT',
      host: `mailyte1._domainkey.${domain}`,
      value:
        'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA8xFpWhNf2IRWOzietLji+h32pHUj6Q5rxrXS2nRrDRDITL1i0Cv6P+vgezLVfCduzfHDeABGdILxGUKak4G5APzPGAFPzPlagqENcE8uv2BzRv5Xamls3A14Zydo3i7alODxJPTLXIFzgcNgW9RGArCkInXbiz+KxgmfbV9i4eCkEBwAnAdiOrDaDdkpBIMDD5iz3j83eoCMcNfxp0GKYqpHnhlMei43gvOTRAq9rcshCut+5FWDKamYOaw8NuiUurF2RQx1lib2zZEducXiG0zGSzuUau82/NV079i4KSoedqUUq3Jw1FS7QgT1ZzwIDAQAB',
      verified: allVerified,
    },
    {
      id: `${domain}-spf`,
      group: 'Sending',
      type: 'TXT',
      host: domain,
      value: 'v=spf1 include:spf.mail.mailyte.com ~all',
      verified: allVerified,
    },
    {
      id: `${domain}-mx`,
      group: 'Receiving',
      type: 'MX',
      priority: '10',
      host: domain,
      value: 'mail.mailyte.com',
      verified: allVerified,
    },
    {
      id: `${domain}-autodiscover`,
      group: 'Mail apps',
      type: 'CNAME',
      host: `autodiscover.${domain}`,
      value: 'mail.mailyte.com',
      verified: allVerified,
    },
    {
      id: `${domain}-autoconfig`,
      group: 'Mail apps',
      type: 'CNAME',
      host: `autoconfig.${domain}`,
      value: 'mail.mailyte.com',
      verified: allVerified,
    },
    {
      id: `${domain}-dmarc`,
      group: 'Protection',
      type: 'TXT',
      host: `_dmarc.${domain}`,
      value: `v=DMARC1; p=quarantine; rua=mailto:dmarc@${domain},mailto:dmarc-reports@mailyte.com; ruf=mailto:dmarc@${domain}; sp=quarantine; adkim=r; aspf=r;`,
      verified: allVerified,
    },
    {
      id: `${domain}-srv`,
      group: 'Protection',
      type: 'SRV',
      priority: '0',
      host: `_autodiscover._tcp.${domain}`,
      value: '0 1 443 mail.mailyte.com',
      verified: allVerified,
    },
  ];
}

export function getCustomerMonthlyCost(customer: PartnerCustomer): number {
  return customer.services.reduce(
    (sum, s) => sum + s.unitPrice * s.quantity,
    0
  );
}

export function getCustomerMailboxQuota(customer: PartnerCustomer): number {
  const mb = customer.services.find((s) => s.product === 'Mailboxes');
  return mb ? mb.quantity : 0;
}

export function getDomainSummary(dom: CustomerDomain): {
  verifiedCount: number;
  totalCount: number;
  allVerified: boolean;
  missingGroups: string[];
} {
  const verifiedCount = dom.records.filter((r) => r.verified).length;
  const totalCount = dom.records.length;
  const missingGroups = Array.from(
    new Set(
      dom.records
        .filter((r) => !r.verified)
        .map((r) => r.group)
    )
  );
  return {
    verifiedCount,
    totalCount,
    allVerified: verifiedCount === totalCount,
    missingGroups,
  };
}

export interface WalletTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  balanceAfter: number;
  type: 'topup' | 'charge';
}

export const RESELLER_SELECTABLE_PLANS: Record<
  PriceCategory,
  Array<{ name: string; unitPrice: number; unitHint: string }>
> = {
  Mailboxes: [
    { name: 'Shared mailbox (Standard)', unitPrice: 357, unitHint: 'per mailbox / mo' },
    { name: 'Standard mailbox', unitPrice: 714, unitHint: 'per mailbox / mo' },
    { name: 'Shared mailbox (Pro)', unitPrice: 840, unitHint: 'per mailbox / mo' },
    { name: 'Pro mailbox', unitPrice: 1680, unitHint: 'per mailbox / mo' },
  ],
  Sending: [
    { name: 'Pro 25k', unitPrice: 3185, unitHint: '25,000 emails / mo' },
    { name: 'Pro 50k', unitPrice: 6370, unitHint: '50,000 emails / mo' },
    { name: 'Pro 100k', unitPrice: 12775, unitHint: '100,000 emails / mo' },
    { name: 'Pro 250k', unitPrice: 31990, unitHint: '250,000 emails / mo' },
  ],
  Marketing: [
    { name: 'Marketing 1k', unitPrice: 2030, unitHint: '1,000 emails / mo' },
    { name: 'Marketing 2.5k', unitPrice: 4550, unitHint: '2,500 emails / mo' },
    { name: 'Marketing 5k', unitPrice: 8400, unitHint: '5,000 emails / mo' },
    { name: 'Marketing 10k', unitPrice: 15400, unitHint: '10,000 emails / mo' },
  ],
};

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
  'Access Bank',
  'Citibank Nigeria',
  'Ecobank Nigeria',
  'Fidelity Bank',
  'First Bank of Nigeria',
  'First City Monument Bank (FCMB)',
  'Globus Bank',
  'Guaranty Trust Bank (GTBank)',
  'Jaiz Bank',
  'Keystone Bank',
  'Kuda Microfinance Bank',
  'Lotus Bank',
  'Moniepoint Microfinance Bank',
  'OPay',
  'Optimus Bank',
  'PalmPay',
  'Parallex Bank',
  'Polaris Bank',
  'PremiumTrust Bank',
  'Providus Bank',
  'Signature Bank',
  'Stanbic IBTC Bank',
  'Standard Chartered Bank',
  'Sterling Bank',
  'SunTrust Bank',
  'TAJBank',
  'Titan Trust Bank',
  'Union Bank of Nigeria',
  'United Bank for Africa (UBA)',
  'Unity Bank',
  'VFD Microfinance Bank',
  'Wema Bank / ALAT',
  'Zenith Bank',
];

export const SELL_CHANNELS = [
  'By hand, from this dashboard',
  'With the API, from my own system',
  'From my billing system',
];
