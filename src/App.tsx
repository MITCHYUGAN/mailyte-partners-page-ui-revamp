/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DashboardShell, PartnerTab, WorkspaceOption } from './components/DashboardShell';
import { PartnerOverview } from './components/PartnerOverview';
import { ApplyToResellView, SubmittedApplication } from './components/ApplyToResellView';
import { ApplicationReceivedView } from './components/ApplicationReceivedView';
import { ApprovedOnboardingView } from './components/ApprovedOnboardingView';
import { ActivePartnerHubView } from './components/ActivePartnerHubView';
import { WalletView } from './components/WalletView';
import { CustomersView } from './components/CustomersView';
import { CustomerDetailView } from './components/CustomerDetailView';
import { CustomerWorkspacePreview } from './components/CustomerWorkspacePreview';
import { AddCustomerDrawer } from './components/AddCustomerDrawer';
import { ReferralsView } from './components/ReferralsView';
import { PartnerProfileView } from './components/PartnerProfileView';
import { AllPricesDrawer } from './components/AllPricesDrawer';
import { SimulateMarkupDrawer, MarkupSimulationState } from './components/SimulateMarkupDrawer';
import { GuideDrawer } from './components/GuideDrawer';
import { BankAccountModal, PayoutBankAccount } from './components/BankAccountModal';
import { PartnerTermsModal } from './components/PartnerTermsModal';
import { QuickSearchModal } from './components/QuickSearchModal';
import { SpotlightTour, TourStep } from './components/SpotlightTour';
import {
  CustomerDomain,
  CustomerServicePlan,
  GuideDoc,
  PartnerCustomer,
  PriceCategory,
  WalletTransaction,
  getCustomerMonthlyCost,
} from './data/partnerData';

function getInitialTabFromPath(): PartnerTab {
  if (typeof window === 'undefined') return 'overview';
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/partners/apply')) return 'apply';
  if (path.includes('/partners/customers')) return 'customers';
  if (path.includes('/partners/wallet')) return 'wallet';
  if (path.includes('/partners/referrals')) return 'referrals';
  if (path.includes('/partners/profile')) return 'profile';
  return 'overview';
}

const INITIAL_TOUR_STEPS: TourStep[] = [];

export default function App() {
  const [activeTab, setActiveTab] = useState<PartnerTab>(getInitialTabFromPath);
  const [pricesDrawerOpen, setPricesDrawerOpen] = useState(false);
  const [pricesInitialCategory, setPricesInitialCategory] = useState<'All' | PriceCategory>('All');
  const [markupDrawerOpen, setMarkupDrawerOpen] = useState(false);
  const [addCustomerDrawerOpen, setAddCustomerDrawerOpen] = useState(false);

  const [simulation, setSimulation] = useState<MarkupSimulationState>({
    clients: 1,
    mailboxesPerClient: 10,
    markupPct: 42.9,
  });

  const [activeGuideId, setActiveGuideId] = useState<GuideDoc['id'] | null>(null);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [activeTourSteps, setActiveTourSteps] = useState<TourStep[]>(INITIAL_TOUR_STEPS);

  const [selectedProducts, setSelectedProducts] = useState<PriceCategory[]>([
    'Mailboxes',
    'Sending',
  ]);
  const [submittedApplication, setSubmittedApplication] = useState<SubmittedApplication | null>(
    null
  );
  const [partnerStage, setPartnerStage] = useState<'unapplied' | 'pending' | 'approved'>(
    'unapplied'
  );
  const [showOnboardingChecklist, setShowOnboardingChecklist] = useState(true);
  const [showCalculatorOverview, setShowCalculatorOverview] = useState(false);

  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [customers, setCustomers] = useState<PartnerCustomer[]>([]);
  const [customerServiceFilter, setCustomerServiceFilter] = useState<'All' | PriceCategory>('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('org');

  const [bankAccount, setBankAccount] = useState<PayoutBankAccount | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg || null);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getInitialTabFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectTab = (tab: PartnerTab) => {
    setActiveWorkspaceId('org');
    setActiveTab(tab);
    if (tab === 'overview') {
      setShowCalculatorOverview(false);
    }
    const targetPath =
      tab === 'overview'
        ? '/dashboard/partners'
        : tab === 'apply'
        ? '/dashboard/partners/apply'
        : tab === 'customers' || tab === 'customer-detail'
        ? '/dashboard/partners/customers'
        : tab === 'wallet'
        ? '/dashboard/partners/wallet'
        : tab === 'referrals'
        ? '/dashboard/partners/referrals'
        : '/dashboard/partners/profile';

    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAllPrices = (category: 'All' | PriceCategory = 'All') => {
    setPricesInitialCategory(category);
    setPricesDrawerOpen(true);
  };

  const handleOpenSimulateMarkup = (preset?: MarkupSimulationState) => {
    if (preset) {
      setSimulation(preset);
    }
    setMarkupDrawerOpen(true);
  };

  const handleToggleProduct = (product: PriceCategory) => {
    setSelectedProducts((prev) =>
      prev.includes(product) ? prev.filter((p) => p !== product) : [...prev, product]
    );
  };

  const handleAddCategoryFromDrawer = (category: PriceCategory) => {
    setSelectedProducts((prev) => (prev.includes(category) ? prev : [...prev, category]));
    handleSelectTab('apply');
  };

  const handleWalletTopUp = (amount: number) => {
    const nextBalance = walletBalance + amount;
    setWalletBalance(nextBalance);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        date: '1 December',
        description: 'Top-up · Card',
        amount,
        balanceAfter: nextBalance,
        type: 'topup',
      },
      ...prev,
    ]);
    setPartnerStage('approved');

    if (customers.length === 0) {
      setShowOnboardingChecklist(true);
      setShowCalculatorOverview(false);
      handleSelectTab('overview');
      showToast(`₦${amount.toLocaleString('en-NG')} added to your wallet.`);
    } else {
      showToast(`₦${amount.toLocaleString('en-NG')} added to your partner wallet.`);
    }
  };

  const handleCreateCustomer = (payload: {
    name: string;
    services: CustomerServicePlan[];
    domains: CustomerDomain[];
    reference: string;
    asTest?: boolean;
    instantTopUpAmount?: number;
  }) => {
    const monthlyCost = payload.services.reduce(
      (sum, s) => sum + s.unitPrice * s.quantity,
      0
    );
    const id = `01m8${Math.random().toString(36).slice(2, 16)}`;
    const isTest = Boolean(payload.asTest);

    let updatedBalance = walletBalance;
    const newTx: WalletTransaction[] = [];

    if (!isTest) {
      if (payload.instantTopUpAmount && payload.instantTopUpAmount > 0) {
        updatedBalance += payload.instantTopUpAmount;
        newTx.unshift({
          id: `tx-top-${Date.now()}`,
          date: '1 December',
          description: `Top-up · Card (for ${payload.name})`,
          amount: payload.instantTopUpAmount,
          balanceAfter: updatedBalance,
          type: 'topup',
        });
      }

      updatedBalance = Math.max(0, updatedBalance - monthlyCost);
      newTx.unshift({
        id: `tx-chg-${Date.now() + 1}`,
        date: '1 December',
        description: `Invoice INV-202612-0000${transactions.length + newTx.length + 1} · ${payload.name}`,
        amount: -monthlyCost,
        balanceAfter: updatedBalance,
        type: 'charge',
      });
    }

    const newCustomer: PartnerCustomer = {
      id,
      name: payload.name,
      services: payload.services,
      domains: payload.domains,
      mailboxes: [],
      reference: payload.reference,
      status: isTest ? 'Test' : 'Running',
      startedDate: '1 December',
      nextRenewal: '1 January 2027',
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    if (newTx.length > 0) {
      setWalletBalance(updatedBalance);
      setTransactions((prev) => [...newTx, ...prev]);
    }
    setPartnerStage('approved');
    setShowOnboardingChecklist(isTest);
    setAddCustomerDrawerOpen(false);
    setSelectedCustomerId(id);
    handleSelectTab('customer-detail');
    showToast(
      isTest
        ? `${newCustomer.name} created in test mode (₦0). Add domains & mailboxes, then pay to go live.`
        : `${newCustomer.name} is live! Verify their domain to activate mailboxes.`
    );
  };

  const handleActivateTestCustomer = (customerId: string, topUpShortfall: number) => {
    const target = customers.find((c) => c.id === customerId);
    if (!target || target.status !== 'Test') return;

    const monthlyCost = getCustomerMonthlyCost(target);
    let updatedBalance = walletBalance;
    const newTx: WalletTransaction[] = [];

    if (topUpShortfall > 0) {
      updatedBalance += topUpShortfall;
      newTx.unshift({
        id: `tx-top-${Date.now()}`,
        date: '1 December',
        description: `Top-up · Card (for ${target.name})`,
        amount: topUpShortfall,
        balanceAfter: updatedBalance,
        type: 'topup',
      });
    }

    updatedBalance = Math.max(0, updatedBalance - monthlyCost);
    newTx.unshift({
      id: `tx-chg-${Date.now() + 1}`,
      date: '1 December',
      description: `Invoice INV-202612-0000${transactions.length + newTx.length + 1} · ${target.name}`,
      amount: -monthlyCost,
      balanceAfter: updatedBalance,
      type: 'charge',
    });

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              status: 'Running',
              mailboxes: c.mailboxes.map((mb) =>
                mb.status === 'Test' ? { ...mb, status: 'Pending' } : mb
              ),
            }
          : c
      )
    );
    setWalletBalance(updatedBalance);
    setTransactions((prev) => [...newTx, ...prev]);
    setShowOnboardingChecklist(false);
    showToast(`${target.name} is now live! Click Verify domain below to verify DNS and mailboxes.`);
  };

  const handleUpdateCustomer = (updated: PartnerCustomer, message: string) => {
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    showToast(message);
  };

  const handleRemoveCustomer = (customerId: string) => {
    const target = customers.find((c) => c.id === customerId);
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    setSelectedCustomerId(null);
    if (activeWorkspaceId === customerId) {
      setActiveWorkspaceId('org');
    }
    handleSelectTab('customers');
    showToast(
      target ? `${target.name} removed. Billing stopped immediately.` : 'Customer removed.'
    );
  };

  const monthlyRunRate = customers
    .filter((c) => c.status === 'Running')
    .reduce((sum, c) => sum + getCustomerMonthlyCost(c), 0);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) ?? null;
  const scopedWorkspaceCustomer =
    activeWorkspaceId !== 'org'
      ? customers.find((c) => c.id === activeWorkspaceId) ?? null
      : null;

  const workspaceOptions: WorkspaceOption[] = [
    { id: 'org', name: 'Bunky Rabbit', role: 'owner' },
    ...customers.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.status === 'Test' ? 'test customer' : 'client workspace',
    })),
  ];

  const startContextualTour = () => {
    setActiveWorkspaceId('org');

    if (partnerStage === 'pending' && !showCalculatorOverview) {
      const pendingSteps: TourStep[] = [
        {
          targetSelector: '[data-tour="pending-tracker"]',
          title: 'Track your application progress',
          description:
            'Your wholesale application is under review. Once approved, you can create a test customer before paying a Naira.',
          onEnter: () => {
            handleSelectTab('overview');
            setShowCalculatorOverview(false);
            setShowOnboardingChecklist(true);
          },
        },
        {
          targetSelector: '[data-tour="pending-track2"]',
          title: 'Track 2 works immediately',
          description:
            'Track 2 (Referral Partner) is separate from wholesale and needs no approval—share your link to start earning right away.',
        },
        {
          targetSelector: '[data-tour="pending-simulate"]',
          title: 'Preview approved partner flow',
          description:
            'Click Simulate approval anytime to jump straight into post-approval onboarding and test customer setup.',
          finishLabel: 'Done',
        },
      ];
      setActiveTourSteps(pendingSteps);
      setTourActive(true);
      return;
    }

    if (partnerStage === 'approved') {
      if (activeTab === 'customer-detail' && selectedCustomer) {
        const detailSteps: TourStep[] = [
          {
            targetSelector: '[data-tour="customer-header-action"]',
            title: 'Test mode or live customer control',
            description:
              'Test customers cost ₦0 while you configure them. Open their scoped dashboard anytime or pay to go live when ready.',
          },
          {
            targetSelector: '[data-tour="customer-stepper"]',
            title: '3-step customer launch flow',
            description:
              'Add their domain first, pay to go live and verify DNS records, then watch their mailboxes verify automatically.',
          },
          {
            targetSelector: '[data-tour="customer-domain-dns"]',
            title: 'Grouped DNS records & verification',
            description:
              'Filter Sending, Receiving, Mail apps, or Protection records, copy Host and Value in one click, and verify DNS once live.',
          },
          {
            targetSelector: '[data-tour="customer-mailboxes"]',
            title: 'Mailboxes verify with the domain',
            description:
              'Create test mailboxes anytime. As soon as you go live and verify the domain, mailboxes verify and unlock webmail.',
            finishLabel: 'Done',
          },
        ];
        setActiveTourSteps(detailSteps);
        setTourActive(true);
        return;
      }

      const firstCustId = customers[0]?.id ?? null;
      const postApprovalSteps: TourStep[] = [
        {
          targetSelector: '[data-tour="approved-hub-entry"]',
          title: 'Post-approval hub & setup runway',
          description:
            'Track your onboarding steps, monthly renewals, wallet coverage, and any test or live customers needing attention.',
          onEnter: () => {
            handleSelectTab('overview');
            setShowCalculatorOverview(false);
            setShowOnboardingChecklist(true);
          },
        },
        {
          targetSelector: '[data-tour="customers-section"]',
          title: 'Manage test & live customers',
          description:
            'Create test customers at ₦0, filter by Mailboxes, Sending, or Marketing, and open any client to configure domains.',
          onEnter: () => {
            handleSelectTab('customers');
          },
        },
        ...(firstCustId
          ? [
              {
                targetSelector: '[data-tour="customer-domain-dns"]',
                title: 'Domains, DNS & Go-Live verification',
                description:
                  'Inside a customer, inspect grouped DNS records, test mailboxes, pay to go live, and verify DNS + mailboxes in sequence.',
                onEnter: () => {
                  setSelectedCustomerId(firstCustId);
                  handleSelectTab('customer-detail');
                },
              } as TourStep,
            ]
          : []),
        {
          targetSelector: '[data-tour="wallet-section"]',
          title: 'Partner Naira wallet',
          description:
            'Top up by card or pay per customer when going live. Active customers renew automatically from this balance on the 1st.',
          onEnter: () => {
            handleSelectTab('wallet');
          },
        },
        {
          targetSelector: '[data-tour="referrals-section"]',
          title: 'Track 2 · Referral Partner payouts',
          description:
            'Switch to Referrals anytime to copy your Track 2 link and configure your bank account for monthly payouts.',
          onEnter: () => {
            handleSelectTab('referrals');
          },
          finishLabel: 'Finish tour',
        },
      ];
      setActiveTourSteps(postApprovalSteps);
      setTourActive(true);
      return;
    }

    // Default Pre-Approval Tour: Overview -> walks into Apply page and stops there
    const overviewToApplySteps: TourStep[] = [
      {
        targetSelector: '[data-tour="partner-tracks-tabs"]',
        title: 'Two tracks: Wholesale or Referrals',
        description:
          'Stay on Track 1 (Wholesale Reseller) for 30% wholesale discounts, or switch to Track 2 (Referral Partner) for monthly payouts.',
        onEnter: () => {
          handleSelectTab('overview');
          setShowCalculatorOverview(true);
        },
      },
      {
        targetSelector: '[data-tour="partner-hero"]',
        title: 'Sell email under your own brand',
        description:
          'Buy Mailboxes, Sending, and Marketing at 30% off list price, browse all 165 rates, or apply in 3 short steps.',
        onEnter: () => {
          handleSelectTab('overview');
          setShowCalculatorOverview(true);
        },
      },
      {
        targetSelector: '[data-tour="margin-snapshot"]',
        title: 'Simulate your monthly spread',
        description:
          'See what your client pays, what you pay Mailyte, and what you keep—click Simulate markup to test different client sizes.',
        onEnter: () => {
          handleSelectTab('overview');
          setShowCalculatorOverview(true);
        },
      },
      {
        targetSelector: '[data-tour="how-it-works"]',
        title: 'Chronological setup, ₦0 upfront',
        description:
          'Apply in 3 steps, get approved, add a test customer & domain first, and fund your wallet only at launch.',
        onEnter: () => {
          handleSelectTab('overview');
          setShowCalculatorOverview(true);
        },
      },
      {
        targetSelector: '[data-tour="client-preview"]',
        title: 'Real Web Agency setup example',
        description:
          'Preview one live client domain, mailbox bundle, and monthly profit, or load it directly into the simulator.',
        onEnter: () => {
          handleSelectTab('overview');
          setShowCalculatorOverview(true);
        },
      },
      {
        targetSelector: '[data-tour="apply-wizard"]',
        title: 'Apply to resell in 3 short steps',
        description:
          'Pick Mailboxes, Sending, or Marketing, enter your business details, and accept terms. Setup guides sit right beside the form—we stop here so you can apply.',
        onEnter: () => {
          handleSelectTab('apply');
        },
        finishLabel: 'Start applying',
      },
    ];
    setActiveTourSteps(overviewToApplySteps);
    setTourActive(true);
  };

  const activateApprovedPreview = () => {
    if (!submittedApplication) {
      setSubmittedApplication({
        company: 'Aug Jun',
        website: 'https://augjun.ng',
        country: 'Nigeria',
        sellChannel: 'By hand, from this dashboard',
        whatsapp: '',
        products: ['Mailboxes', 'Sending', 'Marketing'],
        submittedDate: '1 December',
      });
    }
    setPartnerStage('approved');
    setShowOnboardingChecklist(true);
    setShowCalculatorOverview(false);
    handleSelectTab('overview');
    showToast(
      'Approved reseller workspace active. Step 3: configure your first customer before funding.'
    );
  };

  const renderOverviewRoute = () => {
    if (showCalculatorOverview) {
      return (
        <PartnerOverview
          onNavigateApply={() => handleSelectTab('apply')}
          onOpenAllPrices={handleOpenAllPrices}
          onOpenSimulateMarkup={handleOpenSimulateMarkup}
          onViewOnboardingStatus={() => {
            setShowCalculatorOverview(false);
            setShowOnboardingChecklist(true);
          }}
          partnerStage={partnerStage}
          simulation={simulation}
          submittedApplication={submittedApplication}
        />
      );
    }

    if (partnerStage === 'pending' && showOnboardingChecklist && submittedApplication) {
      return (
        <ApplicationReceivedView
          application={submittedApplication}
          onEditApplication={() => handleSelectTab('apply')}
          onViewOverview={() => setShowCalculatorOverview(true)}
          onSimulateApproval={activateApprovedPreview}
          onOpenGuide={(id) => setActiveGuideId(id)}
          onOpenAllPrices={() => handleOpenAllPrices('All')}
          onNavigateReferrals={() => handleSelectTab('referrals')}
        />
      );
    }

    if (partnerStage === 'approved') {
      const hasRunningCustomer = customers.some((c) => c.status === 'Running');
      if (hasRunningCustomer && !showOnboardingChecklist) {
        return (
          <ActivePartnerHubView
            walletBalance={walletBalance}
            customers={customers}
            transactions={transactions}
            onAddCustomer={() => {
              handleSelectTab('customers');
              setAddCustomerDrawerOpen(true);
            }}
            onGoToCustomers={(filter = 'All') => {
              setCustomerServiceFilter(filter);
              handleSelectTab('customers');
            }}
            onSelectCustomer={(id) => {
              setSelectedCustomerId(id);
              handleSelectTab('customer-detail');
            }}
            onGoToWallet={() => handleSelectTab('wallet')}
            onViewProgramOverview={() => setShowCalculatorOverview(true)}
          />
        );
      }

      if (showOnboardingChecklist || !hasRunningCustomer) {
        return (
          <ApprovedOnboardingView
            walletBalance={walletBalance}
            customers={customers}
            onGoToWallet={() => handleSelectTab('wallet')}
            onAddCustomerByHand={() => {
              handleSelectTab('customers');
              setAddCustomerDrawerOpen(true);
            }}
            onActivateTestCustomer={handleActivateTestCustomer}
            onOpenCustomerDetail={(id) => {
              setSelectedCustomerId(id);
              handleSelectTab('customer-detail');
            }}
            onSkipToOverview={() => setShowCalculatorOverview(true)}
            onOpenAllPrices={handleOpenAllPrices}
            onOpenGuide={(id) => setActiveGuideId(id)}
          />
        );
      }
    }

    return (
      <PartnerOverview
        onNavigateApply={() => handleSelectTab('apply')}
        onOpenAllPrices={handleOpenAllPrices}
        onOpenSimulateMarkup={handleOpenSimulateMarkup}
        onViewOnboardingStatus={() => setShowOnboardingChecklist(true)}
        partnerStage={partnerStage}
        simulation={simulation}
        submittedApplication={submittedApplication}
      />
    );
  };

  return (
    <DashboardShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onOpenSearch={() => setQuickSearchOpen(true)}
      onOpenGuideDefault={() => setActiveGuideId('domain-dns')}
      onStartTour={startContextualTour}
      workspaces={workspaceOptions}
      activeWorkspaceId={activeWorkspaceId}
      onSelectWorkspace={(wsId) => {
        setActiveWorkspaceId(wsId);
        if (wsId === 'org') {
          showToast('Switched back to Bunky Rabbit (Owner).');
        } else {
          const target = customers.find((c) => c.id === wsId);
          showToast(`Switched into ${target?.name ?? 'customer'} scoped workspace.`);
        }
      }}
      toastMessage={toastMessage}
      onShowToast={showToast}
    >
      {scopedWorkspaceCustomer ? (
        <CustomerWorkspacePreview
          customer={scopedWorkspaceCustomer}
          walletBalance={walletBalance}
          onReturnToPartnerOrg={() => {
            setActiveWorkspaceId('org');
            showToast('Returned to Bunky Rabbit main organization.');
          }}
          onManageInPartners={() => {
            setSelectedCustomerId(scopedWorkspaceCustomer.id);
            setActiveWorkspaceId('org');
            handleSelectTab('customer-detail');
          }}
          onActivateTestCustomer={handleActivateTestCustomer}
          onActionToast={showToast}
        />
      ) : (
        <>
          {activeTab === 'overview' && renderOverviewRoute()}

          {activeTab === 'apply' && (
            <ApplyToResellView
              selectedProducts={selectedProducts}
              onToggleProduct={handleToggleProduct}
              onSetProducts={setSelectedProducts}
              onOpenAllPrices={() => handleOpenAllPrices('All')}
              onOpenTerms={() => setTermsModalOpen(true)}
              onOpenGuide={(id) => setActiveGuideId(id)}
              onCancel={() => {
                if (submittedApplication) {
                  setShowOnboardingChecklist(true);
                }
                handleSelectTab('overview');
              }}
              existingApplication={submittedApplication}
              onSubmitApplication={(app, isUpdate) => {
                setSubmittedApplication(app);
                if (partnerStage === 'unapplied') {
                  setPartnerStage('pending');
                }
                setShowOnboardingChecklist(true);
                setShowCalculatorOverview(false);
                handleSelectTab('overview');
                showToast(
                  isUpdate
                    ? 'Application changes saved.'
                    : 'Application received. We reply within 2 working days.'
                );
              }}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView
              balance={walletBalance}
              monthlyRunRate={monthlyRunRate}
              customerCount={customers.length}
              transactions={transactions}
              onTopUpSuccess={handleWalletTopUp}
              onOpenAllPrices={handleOpenAllPrices}
              onDownloadStatement={(msg) => showToast(msg)}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              walletBalance={walletBalance}
              initialFilter={customerServiceFilter}
              onOpenAddCustomer={() => setAddCustomerDrawerOpen(true)}
              onSelectCustomer={(id) => {
                setSelectedCustomerId(id);
                handleSelectTab('customer-detail');
              }}
              onGoToWallet={() => handleSelectTab('wallet')}
              onOpenBillingGuide={() => setActiveGuideId('wallet-billing')}
            />
          )}

          {activeTab === 'customer-detail' &&
            (selectedCustomer ? (
              <CustomerDetailView
                customer={selectedCustomer}
                walletBalance={walletBalance}
                onBack={() => handleSelectTab('customers')}
                onUpdateCustomer={handleUpdateCustomer}
                onRemoveCustomer={handleRemoveCustomer}
                onOpenCustomerWorkspace={(id) => {
                  setActiveWorkspaceId(id);
                  showToast(`Opened ${selectedCustomer.name} scoped dashboard.`);
                }}
                onActivateTestCustomer={handleActivateTestCustomer}
                onShowToast={showToast}
              />
            ) : (
              <CustomersView
                customers={customers}
                walletBalance={walletBalance}
                initialFilter={customerServiceFilter}
                onOpenAddCustomer={() => setAddCustomerDrawerOpen(true)}
                onSelectCustomer={(id) => {
                  setSelectedCustomerId(id);
                  handleSelectTab('customer-detail');
                }}
                onGoToWallet={() => handleSelectTab('wallet')}
                onOpenBillingGuide={() => setActiveGuideId('wallet-billing')}
              />
            ))}

          {activeTab === 'referrals' && (
            <ReferralsView
              bankAccount={bankAccount}
              onOpenBankModal={() => setBankModalOpen(true)}
              onBackToOverview={() => handleSelectTab('overview')}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <PartnerProfileView
              submittedApplication={submittedApplication}
              bankAccount={bankAccount}
              onNavigateOverview={() => {
                setShowOnboardingChecklist(true);
                setShowCalculatorOverview(false);
                handleSelectTab('overview');
              }}
              onNavigateReferrals={() => handleSelectTab('referrals')}
              onOpenBankModal={() => setBankModalOpen(true)}
            />
          )}
        </>
      )}

      {/* Slide-Over Drawers & Modals */}
      <AllPricesDrawer
        isOpen={pricesDrawerOpen}
        onClose={() => setPricesDrawerOpen(false)}
        initialCategory={pricesInitialCategory}
        onApplyWithCategory={handleAddCategoryFromDrawer}
      />

      <SimulateMarkupDrawer
        isOpen={markupDrawerOpen}
        onClose={() => setMarkupDrawerOpen(false)}
        simulation={simulation}
        onChange={setSimulation}
      />

      <AddCustomerDrawer
        isOpen={addCustomerDrawerOpen}
        onClose={() => setAddCustomerDrawerOpen(false)}
        walletBalance={walletBalance}
        onGoToWallet={() => handleSelectTab('wallet')}
        onCreateCustomer={handleCreateCustomer}
      />

      <GuideDrawer
        activeGuideId={activeGuideId}
        onClose={() => setActiveGuideId(null)}
        onActionClick={(msg) => showToast(msg)}
      />

      <BankAccountModal
        isOpen={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        existingAccount={bankAccount}
        onSave={(account) => {
          setBankAccount(account);
          showToast(`Payout bank saved: ${account.bankName} (${account.accountNumber}).`);
        }}
        onRemove={() => {
          setBankAccount(null);
          showToast('Payout bank account removed.');
        }}
      />

      <PartnerTermsModal
        isOpen={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        onAccept={() => showToast('Partner terms reviewed.')}
      />

      <QuickSearchModal
        isOpen={quickSearchOpen}
        onClose={() => setQuickSearchOpen(false)}
        onOpenPrices={() => handleOpenAllPrices('All')}
        onOpenGuide={(id) => setActiveGuideId(id)}
        onNavigateTab={handleSelectTab}
      />

      <SpotlightTour
        isOpen={tourActive}
        steps={activeTourSteps}
        onClose={() => setTourActive(false)}
      />
    </DashboardShell>
  );
}
