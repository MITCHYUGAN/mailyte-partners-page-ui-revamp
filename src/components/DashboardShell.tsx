import React, { useState } from 'react';
import {
  LayoutDashboard,
  Mail,
  Calendar,
  Send,
  FlaskConical,
  Megaphone,
  Activity,
  BarChart3,
  FileBarChart2,
  ArrowLeftRight,
  Users,
  CreditCard,
  Settings,
  Code2,
  HelpCircle,
  Gift,
  User,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Search,
  Compass,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Home,
} from 'lucide-react';

export type PartnerTab =
  | 'overview'
  | 'apply'
  | 'customers'
  | 'customer-detail'
  | 'wallet'
  | 'referrals'
  | 'profile';

export interface WorkspaceOption {
  id: string;
  name: string;
  role: string;
}

interface DashboardShellProps {
  activeTab: PartnerTab;
  onSelectTab: (tab: PartnerTab) => void;
  onOpenSearch: () => void;
  onOpenGuideDefault: () => void;
  onStartTour: () => void;
  workspaces: WorkspaceOption[];
  activeWorkspaceId: string;
  onSelectWorkspace: (workspaceId: string) => void;
  toastMessage: string | null;
  onShowToast: (msg: string) => void;
  children: React.ReactNode;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  hasChevron?: boolean;
}

const PRIMARY_NAV: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'mail-setup', label: 'Mail Setup', icon: Mail, hasChevron: true },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'sending', label: 'Sending', icon: Send, hasChevron: true },
  { id: 'sandbox', label: 'Sandbox', icon: FlaskConical },
  { id: 'marketing', label: 'Marketing', icon: Megaphone, hasChevron: true },
  { id: 'email-activity', label: 'Email Activity', icon: Activity },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, hasChevron: true },
  { id: 'usage-reports', label: 'Usage Reports', icon: FileBarChart2 },
  { id: 'import-export', label: 'Import & export', icon: ArrowLeftRight },
  { id: 'team', label: 'Team Management', icon: Users, badge: '4' },
  { id: 'billing', label: 'Billing', icon: CreditCard, hasChevron: true },
  { id: 'settings', label: 'Settings', icon: Settings, hasChevron: true },
  { id: 'developer', label: 'Developer', icon: Code2 },
  { id: 'help', label: 'Help & Docs', icon: HelpCircle, hasChevron: true },
];

export const DashboardShell: React.FC<DashboardShellProps> = ({
  activeTab,
  onSelectTab,
  onOpenSearch,
  onOpenGuideDefault,
  onStartTour,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  toastMessage,
  onShowToast,
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [partnersExpanded, setPartnersExpanded] = useState(true);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? {
      id: 'org',
      name: 'Bunky Rabbit',
      role: 'owner',
    };
  const initials = activeWorkspace.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'BR';

  const handleOtherNavClick = (item: SidebarItem) => {
    if (item.id === 'help') {
      onOpenGuideDefault();
      setMobileMenuOpen(false);
      return;
    }
    onShowToast(`${item.label} stays intact in the main Mailyte workspace—currently previewing Partners.`);
    setMobileMenuOpen(false);
  };

  const tabTitle =
    activeTab === 'overview'
      ? 'Overview'
      : activeTab === 'apply'
      ? 'Apply'
      : activeTab === 'customers' || activeTab === 'customer-detail'
      ? 'Customers'
      : activeTab === 'wallet'
      ? 'Wallet'
      : activeTab === 'referrals'
      ? 'Referrals'
      : 'Profile';

  const renderSidebarContent = (isMobile = false) => {
    const compact = !isMobile && sidebarCollapsed;

    return (
      <div className="flex h-full flex-col bg-white">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#F3F4F6]">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#3830a3] rounded-md"
          >
            {/* Mailyte Brand Logo Mark */}
            <svg
              viewBox="0 0 32 24"
              className="h-6 w-7 shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 4.5C3 3.12 4.12 2 5.5 2H8.4C9.24 2 10.02 2.42 10.48 3.12L16 11.4L21.52 3.12C21.98 2.42 22.76 2 23.6 2H26.5C27.88 2 29 3.12 29 4.5V19.5C29 20.88 27.88 22 26.5 22H23.5C22.4 22 21.5 21.1 21.5 20V11.2L17.25 17.55C16.65 18.45 15.35 18.45 14.75 17.55L10.5 11.2V20C10.5 21.1 9.6 22 8.5 22H5.5C4.12 22 3 20.88 3 19.5V4.5Z"
                stroke="#3830a3"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
            {!compact && (
              <span className="text-[22px] font-bold tracking-tight text-[#111827] whitespace-nowrap">
                Mailyte
              </span>
            )}
          </button>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#4B5563] hover:bg-[#F3F4F6]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Interactive Workspace Switcher (Main Org + Customer Workspaces) */}
        <div className="relative px-3 pt-3 pb-2">
          <button
            type="button"
            onClick={() => setWorkspaceMenuOpen((prev) => !prev)}
            className={`flex w-full items-center rounded-lg border border-transparent px-2.5 py-2 text-left hover:bg-[#F9FAFB] hover:border-[#E5E7EB] transition-colors ${
              compact ? 'justify-center' : 'justify-between'
            }`}
            title={`${activeWorkspace.name} · ${activeWorkspace.role}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${
                  activeWorkspace.id === 'org' ? 'bg-[#111827]' : 'bg-[#3830a3]'
                }`}
              >
                {initials}
              </div>
              {!compact && (
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold leading-tight text-[#111827]">
                    {activeWorkspace.name}
                  </p>
                  <p className="truncate text-[13px] text-[#6B7280]">{activeWorkspace.role}</p>
                </div>
              )}
            </div>
            {!compact && <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />}
          </button>

          {workspaceMenuOpen && !compact && (
            <div className="absolute left-3 right-3 top-full z-40 mt-1 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg">
              <p className="px-2.5 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Workspaces
              </p>
              {workspaces.map((ws) => {
                const isSelected = ws.id === activeWorkspace.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      onSelectWorkspace(ws.id);
                      setWorkspaceMenuOpen(false);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#F4F3FB] font-semibold text-[#3830a3]'
                        : 'text-[#111827] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <span className="truncate">{ws.name}</span>
                    <span className="ml-2 shrink-0 text-[12px] text-[#6B7280]">{ws.role}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5" aria-label="Sidebar">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOtherNavClick(item)}
                title={compact ? item.label : undefined}
                className={`flex w-full items-center rounded-lg px-2.5 py-2 text-[15px] font-medium text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors ${
                  compact ? 'justify-center' : 'justify-between'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0 text-[#6B7280]" />
                  {!compact && <span className="truncate">{item.label}</span>}
                </span>
                {!compact && (
                  <span className="flex items-center gap-1.5 shrink-0">
                    {item.badge && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FEF3C7] px-1.5 text-[12px] font-semibold text-[#B45309] tabular-nums">
                        {item.badge}
                      </span>
                    )}
                    {item.hasChevron && <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]" />}
                  </span>
                )}
              </button>
            );
          })}

          {/* Partners Section (Active) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                if (compact) {
                  setSidebarCollapsed(false);
                  setPartnersExpanded(true);
                } else {
                  setPartnersExpanded((prev) => !prev);
                }
              }}
              title={compact ? 'Partners' : undefined}
              className={`flex w-full items-center rounded-lg bg-[#F4F3FB] px-2.5 py-2 text-[15px] font-semibold text-[#3830a3] transition-colors ${
                compact ? 'justify-center' : 'justify-between'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Gift className="h-4 w-4 shrink-0 text-[#3830a3]" />
                {!compact && <span className="truncate">Partners</span>}
              </span>
              {!compact && (
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#3830a3] transition-transform ${
                    partnersExpanded ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              )}
            </button>

            {!compact && partnersExpanded && (
              <div className="mt-1 space-y-0.5 pl-6">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('overview');
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-1.5 text-[15px] transition-colors ${
                    activeTab === 'overview' || activeTab === 'apply'
                      ? 'border border-[#3830a3] bg-[#F4F3FB] font-medium text-[#111827]'
                      : 'border border-transparent font-medium text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
                  }`}
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('customers');
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-1.5 text-[15px] transition-colors ${
                    activeTab === 'customers' || activeTab === 'customer-detail'
                      ? 'border border-[#3830a3] bg-[#F4F3FB] font-medium text-[#111827]'
                      : 'border border-transparent font-medium text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
                  }`}
                >
                  Customers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('wallet');
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-1.5 text-[15px] transition-colors ${
                    activeTab === 'wallet'
                      ? 'border border-[#3830a3] bg-[#F4F3FB] font-medium text-[#111827]'
                      : 'border border-transparent font-medium text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
                  }`}
                >
                  Wallet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('referrals');
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-1.5 text-[15px] transition-colors ${
                    activeTab === 'referrals'
                      ? 'border border-[#3830a3] bg-[#F4F3FB] font-medium text-[#111827]'
                      : 'border border-transparent font-medium text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
                  }`}
                >
                  Referrals
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectTab('profile');
              setMobileMenuOpen(false);
            }}
            title={compact ? 'Account Profile' : undefined}
            className={`flex w-full items-center rounded-lg px-2.5 py-2 text-[15px] font-medium transition-colors ${
              activeTab === 'profile'
                ? 'bg-[#F4F3FB] text-[#3830a3] font-semibold'
                : 'text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827]'
            } ${compact ? 'justify-center' : 'gap-2.5'}`}
          >
            <User className="h-4 w-4 shrink-0 text-[#6B7280]" />
            {!compact && <span className="truncate">Profile</span>}
          </button>
        </nav>

        {/* Bottom Utility Actions */}
        <div className="border-t border-[#E5E7EB] px-3 py-2.5 space-y-0.5">
          {!isMobile && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className={`flex w-full items-center rounded-lg px-2.5 py-2 text-[15px] font-medium text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors ${
                compact ? 'justify-center' : 'gap-2.5'
              }`}
            >
              {compact ? (
                <ChevronsRight className="h-4 w-4 shrink-0 text-[#6B7280]" />
              ) : (
                <>
                  <ChevronsLeft className="h-4 w-4 shrink-0 text-[#6B7280]" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => onShowToast('Signed in as Bunky Rabbit (Owner).')}
            className={`flex w-full items-center rounded-lg px-2.5 py-2 text-[15px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors ${
              compact ? 'justify-center' : 'gap-2.5'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!compact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex">
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-[#E5E7EB] bg-white transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#111827]/40"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-[276px] border-r border-[#E5E7EB] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F9FAFB] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-xs text-[#6B7280] whitespace-nowrap">
              <Home className="h-3.5 w-3.5 text-[#6B7280]" />
              <span>Dashboard</span>
              <span aria-hidden="true">›</span>
              <button
                type="button"
                onClick={() => onSelectTab('overview')}
                className="hover:text-[#111827] transition-colors"
              >
                Partners
              </button>
              <span aria-hidden="true">›</span>
              <span className="font-medium text-[#111827]">{tabTitle}</span>
            </nav>

            <button
              type="button"
              onClick={onOpenSearch}
              className="ml-0 sm:ml-4 flex items-center justify-between gap-6 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs text-[#6B7280] hover:border-[#D1D5DB] hover:bg-white transition-colors min-w-[160px] sm:min-w-[220px]"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search...</span>
              </span>
              <kbd className="hidden sm:inline-block rounded border border-[#E5E7EB] bg-white px-1.5 py-0.5 font-mono text-[12px] text-[#6B7280]">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="h-3.5 w-3.5 text-[#3830a3]" />
              <span className="hidden sm:inline">Take a tour</span>
              <span className="sm:hidden">Tour</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F3FB] text-xs font-semibold text-[#3830a3]">
                B
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold leading-tight text-[#111827]">Bunky Rabbit</p>
                <p className="text-[13px] leading-tight text-[#6B7280]">Owner</p>
              </div>
            </button>
          </div>
        </header>

        {/* Sub-navigation bar inside Partner Workspace */}
        <div className="border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div
              data-tour="partner-tracks-tabs"
              className="flex items-center gap-6 overflow-x-auto"
            >
              {(
                [
                  { id: 'overview', label: 'Track 1 · Wholesale Reseller' },
                  { id: 'referrals', label: 'Track 2 · Referral Partner' },
                ] as Array<{ id: PartnerTab; label: string }>
              ).map((tab) => {
                const isActive =
                  activeTab === tab.id ||
                  (tab.id === 'overview' &&
                    (activeTab === 'apply' ||
                      activeTab === 'customers' ||
                      activeTab === 'customer-detail' ||
                      activeTab === 'wallet'));
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    className={`relative py-3 text-[15px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#3830a3] font-semibold'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#3830a3]" />
                    )}
                  </button>
                );
              })}
            </div>

            <span className="hidden md:inline-block text-xs text-[#6B7280] whitespace-nowrap">
              Two ways to earn · 30% wholesale or referral payouts
            </span>
          </div>
        </div>

        {/* Toast Feedback Banner */}
        {toastMessage && (
          <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-medium text-[#111827]">
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => onShowToast('')}
                className="ml-4 font-semibold text-[#3830a3] hover:underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
