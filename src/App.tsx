/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DashboardShell, PartnerTab } from './components/DashboardShell';
import { PartnerOverview, SubmittedApplication } from './components/PartnerOverview';
import { ReferralsView } from './components/ReferralsView';
import { PartnerProfileView } from './components/PartnerProfileView';
import { AllPricesDrawer } from './components/AllPricesDrawer';
import { GuideModal } from './components/GuideModal';
import { BankAccountModal, PayoutBankAccount } from './components/BankAccountModal';
import { PartnerTermsModal } from './components/PartnerTermsModal';
import { QuickSearchModal } from './components/QuickSearchModal';
import { GuideDoc, PriceCategory } from './data/partnerData';

function getInitialTabFromPath(): PartnerTab {
  if (typeof window === 'undefined') return 'overview';
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/partners/referrals')) return 'referrals';
  if (path.includes('/partners/profile')) return 'profile';
  return 'overview';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<PartnerTab>(getInitialTabFromPath);
  const [pricesDrawerOpen, setPricesDrawerOpen] = useState(false);
  const [pricesInitialCategory, setPricesInitialCategory] = useState<'All' | PriceCategory>('All');
  const [activeGuideId, setActiveGuideId] = useState<GuideDoc['id'] | null>(null);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);

  const [selectedProducts, setSelectedProducts] = useState<PriceCategory[]>([
    'Mailboxes',
    'Sending',
  ]);
  const [submittedApplication, setSubmittedApplication] = useState<SubmittedApplication | null>(
    null
  );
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

  // Support Cmd+K / Ctrl+K shortcut for search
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

  // Sync browser back/forward navigation cleanly
  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getInitialTabFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectTab = (tab: PartnerTab) => {
    setActiveTab(tab);
    const targetPath =
      tab === 'overview'
        ? '/dashboard/partners'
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

  const handleToggleProduct = (product: PriceCategory) => {
    setSelectedProducts((prev) =>
      prev.includes(product) ? prev.filter((p) => p !== product) : [...prev, product]
    );
  };

  const handleAddCategoryFromDrawer = (category: PriceCategory) => {
    setSelectedProducts((prev) => (prev.includes(category) ? prev : [...prev, category]));
    handleSelectTab('overview');
    setTimeout(() => {
      document.getElementById('apply-to-resell')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <DashboardShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onOpenSearch={() => setQuickSearchOpen(true)}
      onOpenGuideDefault={() => setActiveGuideId('domain-dns')}
      onStartTour={() => {
        handleSelectTab('overview');
        setTourActive(true);
      }}
      toastMessage={toastMessage}
      onShowToast={showToast}
    >
      {activeTab === 'overview' && (
        <PartnerOverview
          onOpenAllPrices={handleOpenAllPrices}
          onOpenGuide={(id) => setActiveGuideId(id)}
          onOpenTerms={() => setTermsModalOpen(true)}
          onNavigateReferrals={() => handleSelectTab('referrals')}
          submittedApplication={submittedApplication}
          onSubmitApplication={(app) => {
            setSubmittedApplication(app);
            showToast('Reseller application submitted. We reply within 2 working days.');
          }}
          onResetApplication={() => setSubmittedApplication(null)}
          selectedProducts={selectedProducts}
          onToggleProduct={handleToggleProduct}
          tourActive={tourActive}
          onDismissTour={() => setTourActive(false)}
        />
      )}

      {activeTab === 'referrals' && (
        <ReferralsView
          bankAccount={bankAccount}
          onOpenBankModal={() => setBankModalOpen(true)}
          onBackToOverview={() => handleSelectTab('overview')}
        />
      )}

      {activeTab === 'profile' && (
        <PartnerProfileView
          submittedApplication={submittedApplication}
          bankAccount={bankAccount}
          onNavigateOverview={() => handleSelectTab('overview')}
          onNavigateReferrals={() => handleSelectTab('referrals')}
          onOpenBankModal={() => setBankModalOpen(true)}
        />
      )}

      {/* Slide-Over & Modal Surfaces */}
      <AllPricesDrawer
        isOpen={pricesDrawerOpen}
        onClose={() => setPricesDrawerOpen(false)}
        initialCategory={pricesInitialCategory}
        onApplyWithCategory={handleAddCategoryFromDrawer}
      />

      <GuideModal
        activeGuideId={activeGuideId}
        onClose={() => setActiveGuideId(null)}
        onSelectGuide={(id) => setActiveGuideId(id)}
      />

      <BankAccountModal
        isOpen={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        existingAccount={bankAccount}
        onSave={(account) => {
          setBankAccount(account);
          showToast(`Payout bank saved: ${account.bankName} (${account.accountNumber}).`);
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
    </DashboardShell>
  );
}
