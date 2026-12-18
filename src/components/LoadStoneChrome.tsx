import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Database,
  Home,
  LayoutGrid,
  Lock,
  Menu,
  Moon,
  Play,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react';
import type { ProjectItem, ThemeMode, UsageMetrics } from '../types/workspace';
import { LoadStoneLogo } from './BotAvatar';

export type RailSection = 'home' | 'crm' | 'sidekick' | 'agents' | 'tools';
export type WorkshopMode = 'workshop' | 'builder';

interface LoadStoneTopBarProps {
  onOpenCommandPalette: () => void;
  onToggleMobileSidebar: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  usage: UsageMetrics;
  onOpenDelivery: () => void;
  onOpenSafety: () => void;
  onOpenNewProject: () => void;
}

export function LoadStoneTopBar({
  onOpenCommandPalette,
  onToggleMobileSidebar,
  theme,
  onToggleTheme,
  usage,
  onOpenDelivery,
  onOpenSafety,
  onOpenNewProject,
}: LoadStoneTopBarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className="h-12 shrink-0 bg-white border-b border-[#E5E7EF] px-3 lg:px-4 flex items-center justify-between gap-4 z-30">
      {/* Zone 1: Brand + Mobile Menu */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Open workspace navigation"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
          <LoadStoneLogo className="w-5.5 h-5.5" />
          <span className="font-display font-bold text-[15px] tracking-tight text-[#14151B]">
            LoadStone
          </span>
        </div>
      </div>

      {/* Zone 2: Pill Global Search Trigger */}
      <button
        type="button"
        onClick={onOpenCommandPalette}
        aria-label="Search workspace or open command palette"
        className="flex-1 max-w-[360px] h-8 px-3.5 rounded-full border border-[#DCE0EA] bg-[#F8FAFC] hover:border-[#9B7BFF] hover:bg-white transition-colors flex items-center justify-between gap-2 text-xs text-slate-500"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">Search for anything...</span>
        </span>
        <kbd className="hidden sm:inline-block font-mono text-[10px] text-slate-400 shrink-0">
          Ctrl K
        </kbd>
      </button>

      {/* Zone 3: User Profile Popover */}
      <div className="relative shrink-0" ref={menuRef}>
        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          aria-label="Workspace profile and preferences"
          aria-expanded={profileOpen}
          className="w-8 h-8 rounded-full border border-[#CBD2E1] bg-white hover:border-[#7C5CFF] text-[#181A22] font-display text-xs font-semibold flex items-center justify-center transition-colors"
        >
          DL
        </button>

        {profileOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-64 rounded-[10px] border border-slate-200 bg-white shadow-xl p-2 text-xs text-slate-700 z-50 space-y-1"
          >
            <div className="px-2.5 py-2 border-b border-slate-100">
              <div className="font-semibold text-slate-900">Devon Lane · Agency Admin</div>
              <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                Usage this month: ${usage.usedUsd.toFixed(2)} / ${usage.monthlyBudgetUsd.toFixed(0)}
              </div>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onToggleTheme();
                setProfileOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-2">
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-[#7C5CFF]" />}
                <span>{theme === 'dark' ? 'Use light workshop canvas' : 'Use dark workshop canvas'}</span>
              </span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onOpenNewProject();
                setProfileOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-left"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7C5CFF]" />
              <span>Start new client solution</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onOpenDelivery();
                setProfileOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-left"
            >
              <Rocket className="w-3.5 h-3.5 text-[#7C5CFF]" />
              <span>Client demo & publish gate</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onOpenSafety();
                setProfileOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-left"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Safety, locks & restore points</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

interface LoadStoneRailProps {
  activeSection: RailSection;
  onSelectSection: (section: RailSection) => void;
}

export function LoadStoneLeftRail({
  activeSection,
  onSelectSection,
}: LoadStoneRailProps) {
  const items: { id: RailSection; label: string; icon: React.ReactNode; title: string }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" />, title: 'Client solutions & starters' },
    { id: 'crm', label: 'CRM', icon: <LayoutGrid className="w-4 h-4" />, title: 'Client data tables & briefs' },
    { id: 'sidekick', label: 'Sidekick', icon: <Sparkles className="w-4 h-4" />, title: 'Goji plain-English agent chat' },
    { id: 'agents', label: 'Agents', icon: <Bot className="w-4 h-4" />, title: 'Build Workspace' },
    { id: 'tools', label: 'Tools', icon: <Wrench className="w-4 h-4" />, title: 'Connectors, webhooks & MCP' },
  ];

  return (
    <nav
      aria-label="LoadStone product navigation"
      className="hidden lg:flex w-[58px] shrink-0 bg-[#F6F8FB] border-r border-[#E5E7EF] flex-col items-center py-2.5 gap-1.5 select-none"
    >
      {items.map((item) => {
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSection(item.id)}
            title={item.title}
            aria-current={active ? 'page' : undefined}
            className={`w-[46px] py-1.5 rounded-[10px] flex flex-col items-center justify-center gap-1 transition-colors ${
              active
                ? 'bg-[#DCF2F6] text-[#0E6474] font-semibold'
                : 'text-[#555D70] hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            {item.icon}
            <span className="text-[10px] leading-none whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

interface SubNavStripProps {
  workshopMode: WorkshopMode;
  onChangeMode: (mode: WorkshopMode) => void;
  externalPublishCount: number;
  onOpenSafety: () => void;
}

export function LoadStoneSubNav({
  workshopMode,
  onChangeMode,
  externalPublishCount,
  onOpenSafety,
}: SubNavStripProps) {
  return (
    <div className="h-10 shrink-0 bg-white border-b border-[#E5E7EF] px-3 lg:px-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChangeMode('workshop')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            workshopMode === 'workshop'
              ? 'bg-[#DCF2F6] text-[#0E6474]'
              : 'text-[#1E202B] hover:bg-slate-100'
          }`}
        >
          Goji workshop
        </button>
        <button
          type="button"
          onClick={() => onChangeMode('builder')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            workshopMode === 'builder'
              ? 'bg-[#DCF2F6] text-[#0E6474]'
              : 'text-[#1E202B] hover:bg-slate-100'
          }`}
        >
          Build Workspace
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenSafety}
        className="text-xs text-[#646B7D] hover:text-[#181A22] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
        title="Inspect safety guarantees and restore points"
      >
        <span className="hidden sm:inline">
          {externalPublishCount === 0
            ? 'Private draft · no live changes'
            : `Live published (${externalPublishCount}) · restore points active`}
        </span>
        <span className="sm:hidden">
          {externalPublishCount === 0 ? 'Private draft' : 'Published'}
        </span>
      </button>
    </div>
  );
}

interface DarkWorkspaceHeaderProps {
  project: ProjectItem;
  pendingReviewCount: number;
  pendingApprovalCount: number;
  lockedFlowsCount: number;
  qaSuitePassed: boolean;
  isRunningQa: boolean;
  onBackToProjects: () => void;
  onOpenReview: () => void;
  onOpenLocks: () => void;
  onOpenDelivery: () => void;
  onRunAutoQa: () => void;
}

export function DarkWorkspaceHeader({
  project,
  pendingReviewCount,
  pendingApprovalCount,
  lockedFlowsCount,
  qaSuitePassed,
  isRunningQa,
  onBackToProjects,
  onOpenReview,
  onOpenLocks,
  onOpenDelivery,
  onRunAutoQa,
}: DarkWorkspaceHeaderProps) {
  const totalReviewCount = Math.max(pendingReviewCount, pendingApprovalCount);

  return (
    <div className="shrink-0 bg-[#101118] border-b border-[#212432] px-3 lg:px-4 py-2 sm:py-0 sm:h-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
      {/* Left: Back Button + Title + Breadcrumb + Draft/Branch/Locks */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onBackToProjects}
          aria-label="Switch project or start a new client solution"
          title="Switch project or create new solution"
          className="w-8 h-8 rounded-full bg-[#191B26] border border-[#2C3042] hover:border-[#9B7BFF] text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="font-display font-semibold text-sm text-white truncate">
              {project.name}
            </h1>
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full bg-[#112A22] border border-[#1E5440] text-[11px] font-medium text-[#54D89C] whitespace-nowrap shrink-0">
              Private Draft
            </span>
            <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full bg-[#1B1830] border border-[#302A54] font-mono text-[11px] text-[#B8A6FF] whitespace-nowrap shrink-0">
              draft/client-reschedule
            </span>
            {lockedFlowsCount > 0 && (
              <button
                type="button"
                onClick={onOpenLocks}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#171925] border border-[#2A2E42] hover:border-[#9B7BFF] text-[11px] text-[#C8CCE0] transition-colors whitespace-nowrap shrink-0"
                title="View protected flows Goji cannot overwrite"
              >
                <Lock className="w-2.5 h-2.5 text-[#9B7BFF]" />
                <span>{lockedFlowsCount} locked</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-[#8A91A6] truncate">
            Build Workspace / {project.previewSubtitle}
          </p>
        </div>
      </div>

      {/* Right: Review + Deliver + Run Auto-QA */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 flex-wrap">
        <button
          type="button"
          onClick={onOpenReview}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#191B26] border border-[#2D3145] hover:border-[#9B7BFF] text-xs font-medium text-slate-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums"
        >
          <span>Review</span>
          {totalReviewCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#9B7BFF] text-[#101118] text-[10px] font-bold">
              {totalReviewCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenDelivery}
          className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#191B26] border border-[#2D3145] hover:border-[#9B7BFF] text-xs font-medium text-slate-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="Share private client demo link or publish live"
        >
          <Rocket className="w-3.5 h-3.5 text-[#9B7BFF]" />
          <span>Deliver</span>
        </button>

        <button
          type="button"
          onClick={onRunAutoQa}
          disabled={isRunningQa}
          className="px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#9B7BFF] hover:bg-[#8965F7] disabled:opacity-75 text-[#111218] text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="Run hands-free Autopilot QA across desktop, mobile, forms, and security"
        >
          {isRunningQa ? (
            <>
              <span className="w-2.5 h-2.5 rounded-xs bg-[#111218] inline-block" />
              <span>Testing...</span>
            </>
          ) : qaSuitePassed ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>QA verified</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 fill-current" />
              <span>Run Auto-QA</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

interface WorkshopOverviewViewProps {
  project: ProjectItem;
  docsCount: number;
  modulesCount: number;
  qaSuitePassed: boolean;
  pendingApprovalCount: number;
  connectedConnectorsCount: number;
  onEnterBuilder: (tab?: 'preview' | 'blueprint' | 'review' | 'debug' | 'context') => void;
  onOpenConnectors: () => void;
  onOpenDelivery: () => void;
  onOpenNewProject: () => void;
}

export function WorkshopOverviewView({
  project,
  docsCount,
  modulesCount,
  qaSuitePassed,
  pendingApprovalCount,
  connectedConnectorsCount,
  onEnterBuilder,
  onOpenConnectors,
  onOpenDelivery,
  onOpenNewProject,
}: WorkshopOverviewViewProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-[#0D0E14] text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#202332] pb-5">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#9B7BFF]">
              Goji workshop · Agency Client Delivery Overview
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              {project.name}
            </h2>
            <p className="text-sm text-[#949BA8] max-w-2xl">
              Turn messy discovery notes into production-ready client apps, forms, and automations—with Autopilot QA, protected flow locks, and white-label staging links built in.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNewProject}
              className="px-3.5 py-2 rounded-lg bg-[#191B26] border border-[#2D3145] hover:border-[#9B7BFF] text-xs font-medium text-white"
            >
              New client solution
            </button>
            <button
              type="button"
              onClick={() => onEnterBuilder('preview')}
              className="px-4 py-2 rounded-lg bg-[#9B7BFF] hover:bg-[#8965F7] text-[#111218] text-xs font-semibold"
            >
              Open Build Workspace
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onEnterBuilder('blueprint')}
            className="text-left p-5 rounded-[12px] border border-[#222636] bg-[#13151F] hover:border-[#9B7BFF] transition-colors space-y-2"
          >
            <div className="flex items-center justify-between">
              <Database className="w-4 h-4 text-[#9B7BFF]" />
              <span className="text-xs font-mono tabular-nums text-[#949BA8]">{docsCount} docs · {modulesCount} modules</span>
            </div>
            <div className="font-display font-semibold text-sm text-white">Context Docs & Auto-Blueprint</div>
            <p className="text-xs text-[#949BA8] leading-relaxed">
              Upload client call transcripts or brand rules and inspect hosted Client Data Tables with zero SQL.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onEnterBuilder('debug')}
            className="text-left p-5 rounded-[12px] border border-[#222636] bg-[#13151F] hover:border-[#9B7BFF] transition-colors space-y-2"
          >
            <div className="flex items-center justify-between">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">
                {qaSuitePassed ? 'QA verified' : 'Ready to check'}
              </span>
            </div>
            <div className="font-display font-semibold text-sm text-white">Autopilot QA & Diagnostics</div>
            <p className="text-xs text-[#949BA8] leading-relaxed">
              Checks desktop/phone responsiveness, forms, privacy isolation, and secrets automatically.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenDelivery}
            className="text-left p-5 rounded-[12px] border border-[#222636] bg-[#13151F] hover:border-[#9B7BFF] transition-colors space-y-2"
          >
            <div className="flex items-center justify-between">
              <Rocket className="w-4 h-4 text-[#9B7BFF]" />
              <span className="text-xs font-mono tabular-nums text-[#949BA8]">{pendingApprovalCount} waiting</span>
            </div>
            <div className="font-display font-semibold text-sm text-white">White-Label Demo & Handoff</div>
            <p className="text-xs text-[#949BA8] leading-relaxed">
              Copy an agency-branded staging link or publish to your client’s live URL after QA passes.
            </p>
          </button>
        </div>

        <div className="p-5 rounded-[12px] border border-[#222636] bg-[#13151F] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-white">
              Safe Connectors & Custom MCP / Webhooks ({connectedConnectorsCount} active)
            </div>
            <p className="text-xs text-[#949BA8]">
              11 built-in business integrations with explicit Read-only vs Write permissions and Dry-Run Sandbox testing.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenConnectors}
            className="px-3.5 py-2 rounded-lg bg-[#1C1F2C] border border-[#2D3248] hover:border-[#9B7BFF] text-xs font-medium text-white"
          >
            Manage connectors
          </button>
        </div>
      </div>
    </div>
  );
}
