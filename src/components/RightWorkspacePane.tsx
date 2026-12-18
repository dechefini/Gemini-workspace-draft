import React from 'react';
import {
  Bug,
  Eye,
  FileDiff,
  FolderCode,
  GitBranch,
  Layers,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type {
  DebugCheckItem,
  DeviceViewport,
  WorkspaceState,
  WorkspaceTab,
} from '../types/workspace';
import type { AddContextDocInput } from '../utils/workspaceLogic';
import { LivePreviewPanel } from './LivePreviewPanel';
import { BlueprintAndDataPanel } from './BlueprintAndDataPanel';
import { ReviewDiffPanel } from './ReviewDiffPanel';
import { DebugPanel } from './DebugPanel';
import {
  FilesEditorPanel,
  GitPanel,
  TerminalPanel,
} from './TechnicalAdminPanels';
import { ContextAndSafetyPanel } from './ContextAndSafetyPanel';

interface RightWorkspacePaneProps {
  state: WorkspaceState;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  technicalMode: boolean;
  onToggleTechnicalMode: () => void;
  viewport: DeviceViewport;
  onChangeViewport: (vp: DeviceViewport) => void;
  terminalHistory: string[];
  onRunTerminalCommand: (cmd: string) => void;
  onApproveReview: (reviewId: string) => void;
  onUndoReview: (reviewId: string) => void;
  onRequestReviewChanges: (reviewId: string, feedback: string) => void;
  onSimulatePreviewState: (mode: 'normal' | 'loading' | 'error') => void;
  onAskAgentToFixError: () => void;
  onPickPreviewTarget: (targetLabel: string) => void;
  onPreviewRestorePoint: (id: string | null) => void;
  onRestorePoint: (id: string) => void;
  onTogglePinRestorePoint: (id: string) => void;
  onToggleProtectedArea: (id: string) => void;
  onRunAutopilotQa: () => void;
  onSimulateDebugIssue: () => void;
  onFixDebugIssue: (check: DebugCheckItem) => void;
  onAddContextDoc: (input: AddContextDocInput) => string | null;
  onBuildFromBlueprint: (prompt: string) => void;
  onLaunchStarterPrompt: (prompt: string) => void;
  onOpenDelivery: () => void;
  onUpdateFileContent: (path: string, content: string) => void;
  onToggleGitStage: (id: string) => void;
  onCommitDraft: (msg: string) => void;
  onAddBusinessNote: (note: string) => void;
}

export function RightWorkspacePane({
  state,
  activeTab,
  onSelectTab,
  technicalMode,
  onToggleTechnicalMode,
  viewport,
  onChangeViewport,
  terminalHistory,
  onRunTerminalCommand,
  onApproveReview,
  onUndoReview,
  onRequestReviewChanges,
  onSimulatePreviewState,
  onAskAgentToFixError,
  onPickPreviewTarget,
  onPreviewRestorePoint,
  onRestorePoint,
  onTogglePinRestorePoint,
  onToggleProtectedArea,
  onRunAutopilotQa,
  onSimulateDebugIssue,
  onFixDebugIssue,
  onAddContextDoc,
  onBuildFromBlueprint,
  onLaunchStarterPrompt,
  onOpenDelivery,
  onUpdateFileContent,
  onToggleGitStage,
  onCommitDraft,
  onAddBusinessNote,
}: RightWorkspacePaneProps) {
  const activeProject =
    state.projects.find((p) => p.id === state.activeProjectId) || state.projects[0];
  const pendingReviewCount = state.reviews.filter(
    (r) => r.projectId === state.activeProjectId && r.status === 'pending'
  ).length;
  const debugAttentionCount = state.debugChecks.filter(
    (d) => d.status === 'error'
  ).length;
  const projectFiles = state.filesByProject[state.activeProjectId] || [];
  const previewingRestorePoint = state.previewState.previewingRestoreId
    ? state.restorePoints.find((rp) => rp.id === state.previewState.previewingRestoreId)
    : undefined;

  const coreTabs: { id: WorkspaceTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'preview', label: 'Preview', icon: <Eye className="w-3.5 h-3.5" /> },
    {
      id: 'review',
      label: pendingReviewCount > 0 ? `Changes · ${pendingReviewCount}` : 'Changes',
      icon: <FileDiff className="w-3.5 h-3.5" />,
    },
    { id: 'blueprint', label: 'Blueprint', icon: <Layers className="w-3.5 h-3.5" /> },
    {
      id: 'debug',
      label: 'Auto-QA',
      icon: <Bug className="w-3.5 h-3.5" />,
      badge: debugAttentionCount > 0 ? debugAttentionCount : undefined,
    },
    { id: 'context', label: 'Safety', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ];

  const adminTabs: { id: WorkspaceTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'files', label: 'Code', icon: <FolderCode className="w-3.5 h-3.5" /> },
    { id: 'terminal', label: 'Terminal', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'git', label: 'Git', icon: <GitBranch className="w-3.5 h-3.5" /> },
  ];

  const visibleTabs = technicalMode ? [...coreTabs, ...adminTabs] : coreTabs;

  return (
    <section
      aria-label="Workspace tools and preview"
      className="h-full flex flex-col bg-[#0F1016] border-l border-[#1E212E] text-slate-100 min-w-0"
    >
      {/* Top Tab Strip matching reference */}
      <div className="h-11 shrink-0 px-3 border-b border-[#1E212E] bg-[#101118] flex items-center justify-between gap-2 overflow-x-auto">
        <div role="tablist" aria-label="Workspace panels" className="flex items-center gap-1">
          {visibleTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectTab(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#211E33] border border-[#433772] text-[#E6E1FF]'
                    : 'text-[#8E95A8] hover:text-white hover:bg-[#181A24] border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-bold tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleTechnicalMode}
          aria-pressed={technicalMode}
          className={`text-[11px] px-2 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors ${
            technicalMode
              ? 'bg-[#211E33] text-[#C8BBFF]'
              : 'text-[#7E8599] hover:text-[#C8BBFF]'
          }`}
          title="Show or hide developer Code, Terminal, and Git tabs"
        >
          {technicalMode ? 'Hide Code & Git' : '+ Code & Git'}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'preview' && (
          <LivePreviewPanel
            project={activeProject}
            previewState={state.previewState}
            viewport={viewport}
            onChangeViewport={onChangeViewport}
            hasPendingReview={pendingReviewCount > 0}
            onOpenReviewTab={() => onSelectTab('review')}
            onSimulateState={onSimulatePreviewState}
            onAskAgentToFixError={onAskAgentToFixError}
            onPickPreviewTarget={onPickPreviewTarget}
            previewingRestorePoint={previewingRestorePoint}
            onExitRestorePreview={() => onPreviewRestorePoint(null)}
            onCommitRestorePreview={onRestorePoint}
            onLaunchStarterPrompt={onLaunchStarterPrompt}
            onOpenDelivery={onOpenDelivery}
          />
        )}

        {activeTab === 'blueprint' && (
          <BlueprintAndDataPanel
            projectId={state.activeProjectId}
            projectName={activeProject.name}
            docs={state.contextDocs}
            modules={state.blueprintModules}
            tables={state.clientDataTables}
            onAddContextDoc={onAddContextDoc}
            onBuildFromBlueprint={onBuildFromBlueprint}
          />
        )}

        {activeTab === 'review' && (
          <ReviewDiffPanel
            reviews={state.reviews}
            activeProjectId={state.activeProjectId}
            onApprove={onApproveReview}
            onUndo={onUndoReview}
            onRequestChanges={onRequestReviewChanges}
          />
        )}

        {activeTab === 'debug' && (
          <DebugPanel
            checks={state.debugChecks}
            qaSuitePassed={state.delivery.qaSuitePassed}
            lastQaRunAt={state.delivery.lastQaRunAt}
            onRunAutopilotQa={onRunAutopilotQa}
            onSimulateIssue={onSimulateDebugIssue}
            onFixIssue={onFixDebugIssue}
          />
        )}

        {activeTab === 'files' && (
          <FilesEditorPanel
            files={projectFiles}
            onUpdateFileContent={onUpdateFileContent}
          />
        )}

        {activeTab === 'terminal' && (
          <TerminalPanel
            history={terminalHistory}
            onRunCommand={onRunTerminalCommand}
          />
        )}

        {activeTab === 'git' && (
          <GitPanel
            changes={state.gitChanges}
            onToggleStage={onToggleGitStage}
            onCommitDraft={onCommitDraft}
          />
        )}

        {activeTab === 'context' && (
          <ContextAndSafetyPanel
            businessNotes={state.businessContextNotes}
            onAddBusinessNote={onAddBusinessNote}
            restorePoints={state.restorePoints}
            previewingRestoreId={state.previewState.previewingRestoreId}
            onPreviewRestorePoint={(id) => {
              onPreviewRestorePoint(id);
              if (id) onSelectTab('preview');
            }}
            onRestorePoint={onRestorePoint}
            onTogglePinRestorePoint={onTogglePinRestorePoint}
            protectedAreas={state.protectedAreas}
            onToggleProtectedArea={onToggleProtectedArea}
            activities={state.activities}
            usage={state.usage}
          />
        )}
      </div>

      {/* Bottom Right Status Footer matching screenshot */}
      <div className="h-8 shrink-0 px-4 border-t border-[#1E212E] bg-[#0B0C10] flex items-center justify-between text-[11px] text-[#7E8599]">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full ${
              activeTab === 'preview' ? 'bg-slate-400' : 'border border-slate-500'
            }`}
          />
          <span>
            {activeTab === 'preview' ? 'Running · private' : 'Draft ready · paused'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('context')}
          className="hover:text-slate-200 transition-colors"
        >
          {state.usage.externalPublishCount === 0
            ? 'Checkpoint available · Nothing published'
            : `${state.usage.externalPublishCount} published · Restore points active`}
        </button>
      </div>
    </section>
  );
}
