import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, MessageSquare, PanelLeft } from 'lucide-react';
import { createInitialWorkspaceState } from './data/mockWorkspaceData';
import type {
  ApprovalQueueItem,
  ChangeReview,
  CommandPaletteItem,
  DebugCheckItem,
  DeviceViewport,
  MobilePane,
  ProgressStep,
  SolutionKind,
  ThemeMode,
  WorkspaceState,
  WorkspaceTab,
} from './types/workspace';
import {
  addContextDocumentAndGenerateBlueprint,
  addCustomIntegration,
  approveConnector,
  approveReviewChange,
  clampPaneWidth,
  disconnectConnector,
  evaluateTerminalCommand,
  previewRestoreSnapshot,
  publishToClientLive,
  requestReviewChanges,
  resolveDebugIssue,
  restoreToPoint,
  runAutopilotQaSuite,
  testConnectorHealth,
  toggleClientFeedbackMode,
  toggleConnectorSandbox,
  toggleGitStage,
  togglePinRestorePoint,
  toggleProtectedArea,
  toggleWhiteLabelDelivery,
  triggerSimulatedDebugIssue,
  undoReviewChange,
  type AddContextDocInput,
  type CustomIntegrationInput,
} from './utils/workspaceLogic';
import {
  DarkWorkspaceHeader,
  LoadStoneLeftRail,
  LoadStoneSubNav,
  LoadStoneTopBar,
  WorkshopOverviewView,
  type RailSection,
  type WorkshopMode,
} from './components/LoadStoneChrome';
import { LeftSidebar } from './components/LeftSidebar';
import { AgentChatPane } from './components/AgentChatPane';
import { RightWorkspacePane } from './components/RightWorkspacePane';
import { ConnectorsModal } from './components/ConnectorsModal';
import { ClientDeliveryModal } from './components/ClientDeliveryModal';
import {
  ApprovalsModal,
  CommandPaletteModal,
  NewProjectModal,
} from './components/WorkspaceModals';

export default function App() {
  const [state, setState] = useState<WorkspaceState>(() =>
    createInitialWorkspaceState()
  );
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [railSection, setRailSection] = useState<RailSection>('agents');
  const [workshopMode, setWorkshopMode] = useState<WorkshopMode>('builder');
  const [technicalMode, setTechnicalMode] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('preview');
  const [viewport, setViewport] = useState<DeviceViewport>('desktop');
  const [mobilePane, setMobilePane] = useState<MobilePane>('chat');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Resizable desktop pane widths inside dark workshop
  const [leftWidth, setLeftWidth] = useState(236);
  const [rightWidthPct, setRightWidthPct] = useState(45);
  const containerRef = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const draggingRef = useRef<null | 'left' | 'right'>(null);

  // Modals
  const [connectorsOpen, setConnectorsOpen] = useState(false);
  const [approvalsOpen, setApprovalsOpen] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // Agent streaming & header QA state
  const [isThinking, setIsThinking] = useState(false);
  const [isRunningHeaderQa, setIsRunningHeaderQa] = useState(false);
  const [liveSteps, setLiveSteps] = useState<ProgressStep[]>([]);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [selectedTargetArea, setSelectedTargetArea] = useState<string | null>(null);

  // Terminal history
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'LoadStone workspace shell ready. Type "help" for commands.',
  ]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (draggingRef.current === 'left') {
        setLeftWidth(clampPaneWidth(e.clientX - rect.left, 200, 320));
      } else if (draggingRef.current === 'right') {
        const rightPx = rect.right - e.clientX;
        const pct = (rightPx / rect.width) * 100;
        setRightWidthPct(clampPaneWidth(pct, 32, 58));
      }
    };
    const onMouseUp = () => {
      draggingRef.current = null;
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const startDrag = (side: 'left' | 'right') => {
    draggingRef.current = side;
    document.body.style.cursor = 'col-resize';
  };

  const activeProject =
    state.projects.find((p) => p.id === state.activeProjectId) || state.projects[0];
  const activeSession =
    state.sessions.find((s) => s.id === state.activeSessionId) ||
    state.sessions.find((s) => s.projectId === state.activeProjectId) ||
    state.sessions[0];
  const activeMessages = state.messagesBySession[activeSession?.id || ''] || [];
  const activeFiles = state.filesByProject[state.activeProjectId] || [];
  const activeDocsCount = state.contextDocs.filter(
    (d) => d.projectId === state.activeProjectId
  ).length;
  const pendingApprovalCount = state.approvals.filter(
    (a) => a.status === 'pending'
  ).length;
  const pendingReviewCount = state.reviews.filter(
    (r) => r.projectId === state.activeProjectId && r.status === 'pending'
  ).length;
  const lockedFlowsCount = state.protectedAreas.filter((a) => a.locked).length;

  const handleToggleTechnicalMode = () => {
    setTechnicalMode((prev) => {
      const next = !prev;
      if (!next && (activeTab === 'files' || activeTab === 'terminal' || activeTab === 'git')) {
        setActiveTab('preview');
      } else if (next && activeTab === 'preview') {
        setActiveTab('files');
      }
      return next;
    });
  };

  const handleSelectRailSection = (section: RailSection) => {
    setRailSection(section);
    if (section === 'home') {
      setWorkshopMode('workshop');
    } else if (section === 'crm') {
      setWorkshopMode('builder');
      setActiveTab('blueprint');
      setMobilePane('workspace');
    } else if (section === 'sidekick') {
      setWorkshopMode('builder');
      setMobilePane('chat');
      setTimeout(() => composerInputRef.current?.focus(), 60);
    } else if (section === 'agents') {
      setWorkshopMode('builder');
    } else if (section === 'tools') {
      setConnectorsOpen(true);
    }
  };

  const handleSelectProject = (projectId: string) => {
    const firstSession = state.sessions.find((s) => s.projectId === projectId);
    setState((prev) => ({
      ...prev,
      activeProjectId: projectId,
      activeSessionId: firstSession ? firstSession.id : prev.activeSessionId,
    }));
    setActiveTab('preview');
    setWorkshopMode('builder');
    setRailSection('agents');
    setMobileSidebarOpen(false);
  };

  const handleNewSession = () => {
    const newId = `sess-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      activeSessionId: newId,
      sessions: [
        {
          id: newId,
          projectId: prev.activeProjectId,
          title: 'New request',
          updatedAt: 'Just now',
          messageCount: 0,
        },
        ...prev.sessions,
      ],
      messagesBySession: {
        ...prev.messagesBySession,
        [newId]: [],
      },
    }));
    setMobileSidebarOpen(false);
    setMobilePane('chat');
  };

  const handleSendMessage = useCallback(
    (rawText: string, attachedDoc?: { title: string; content: string }) => {
      const text = rawText.trim();
      if (!text || isThinking) return;

      const sessId = activeSession?.id || state.activeSessionId;
      const userMsgId = `msg-u-${Date.now()}`;

      setState((prev) => {
        let next = prev;
        if (attachedDoc) {
          const docRes = addContextDocumentAndGenerateBlueprint(next, {
            title: attachedDoc.title,
            docType: 'client_brief',
            rawContent: attachedDoc.content,
          });
          if (!docRes.error) next = docRes.nextState;
        }
        const existing = next.messagesBySession[sessId] || [];
        const nextSessions = next.sessions.map((s) =>
          s.id === sessId && s.title === 'New request'
            ? { ...s, title: text.slice(0, 38), updatedAt: 'Just now', messageCount: existing.length + 1 }
            : s.id === sessId
              ? { ...s, updatedAt: 'Just now', messageCount: existing.length + 1 }
              : s
        );
        return {
          ...next,
          sessions: nextSessions,
          messagesBySession: {
            ...next.messagesBySession,
            [sessId]: [
              ...existing,
              {
                id: userMsgId,
                sender: 'user',
                text,
                timestamp: 'Just now',
                attachedDocTitle: attachedDoc?.title,
              },
            ],
          },
        };
      });

      setIsThinking(true);
      setLiveSteps([
        { id: 'ls-1', label: 'Reading your project & context docs', status: 'active' },
        { id: 'ls-2', label: 'Planning plain-English draft', status: 'pending' },
        { id: 'ls-3', label: 'Checking preview safety', status: 'pending' },
      ]);

      setTimeout(() => {
        setLiveSteps([
          { id: 'ls-1', label: 'Reading your project & context docs', status: 'done' },
          { id: 'ls-2', label: 'Updating draft screens', status: 'active' },
          { id: 'ls-3', label: 'Checking preview safety', status: 'pending' },
        ]);
      }, 420);

      setTimeout(() => {
        setIsThinking(false);
        setLiveSteps([]);

        const lower = text.toLowerCase();

        const lockedBilling = state.protectedAreas.find(
          (a) => a.id === 'lock-billing' && a.locked
        );
        if (
          lockedBilling &&
          (lower.includes('payment') || lower.includes('deposit') || lower.includes('refund'))
        ) {
          setState((prev) => ({
            ...prev,
            messagesBySession: {
              ...prev.messagesBySession,
              [sessId]: [
                ...(prev.messagesBySession[sessId] || []),
                {
                  id: `msg-lock-${Date.now()}`,
                  sender: 'agent',
                  text: `Heads up: "${lockedBilling.label}" is currently locked so I won't touch it accidentally. Would you like me to keep it locked, or open Safety to unlock it?`,
                  timestamp: 'Just now',
                  quickReplies: ['Keep it locked and skip that part', 'Open Safety & Locks'],
                },
              ],
            },
          }));
          return;
        }

        if (lower.includes('open safety')) {
          setActiveTab('context');
          setMobilePane('workspace');
          return;
        }

        if (lower.includes('error') && lower.includes('simulate')) {
          setLastFailedPrompt(text);
          setState((prev) => ({
            ...prev,
            messagesBySession: {
              ...prev.messagesBySession,
              [sessId]: [
                ...(prev.messagesBySession[sessId] || []),
                {
                  id: `msg-err-${Date.now()}`,
                  sender: 'agent',
                  text: 'I could not validate the booking slot layout on that test run. Click Try again and I will rebuild the draft cleanly.',
                  timestamp: 'Just now',
                  isError: true,
                },
              ],
            },
          }));
          return;
        }

        const isEmailReply =
          lower.includes('email me') || lower.includes('yes, email');
        const isDarkHeader =
          lower.includes('dark header') || lower.includes('dark');
        const isJustCalendar = lower.includes('just update the calendar');

        if (isJustCalendar) {
          setState((prev) => ({
            ...prev,
            messagesBySession: {
              ...prev.messagesBySession,
              [sessId]: [
                ...(prev.messagesBySession[sessId] || []),
                {
                  id: `msg-a-${Date.now()}`,
                  sender: 'agent',
                  text: 'Sounds good — I left email alerts turned off. Review the Reschedule button change whenever you are ready.',
                  timestamp: 'Just now',
                  progressSteps: [
                    { id: 'p-c1', label: 'Kept email alerts disabled', status: 'done', durationLabel: '0.3s' },
                  ],
                },
              ],
            },
          }));
          return;
        }

        const newReviewId = `rev-${Date.now()}`;
        const featureKey: ChangeReview['featureKey'] = isEmailReply
          ? 'email_alerts'
          : isDarkHeader
            ? 'dark_header'
            : 'custom_change';

        const reviewTitle = isEmailReply
          ? 'Email owner when a client reschedules'
          : isDarkHeader
            ? 'Dark studio header on booking portal'
            : `Draft update: ${text.slice(0, 44)}`;

        const reviewSummary = isEmailReply
          ? 'Prepares an automatic owner notification whenever a client confirms a new time slot (requires Gmail approval before sending).'
          : isDarkHeader
            ? 'Switches the top bar of your Client Booking Portal to a deep charcoal header for stronger contrast.'
            : `Updated your ${activeProject.name} draft to support: "${text}".`;

        const newReview: ChangeReview = {
          id: newReviewId,
          projectId: state.activeProjectId,
          title: reviewTitle,
          summary: reviewSummary,
          createdAt: 'Just now',
          status: 'pending',
          featureKey,
          items: [
            {
              id: `diff-${Date.now()}`,
              area: isEmailReply
                ? 'Reschedule Confirmation Flow'
                : isDarkHeader
                  ? 'Portal Header'
                  : 'Primary Screen',
              beforeText: isEmailReply
                ? 'Owner receives no alert when a client picks a new appointment time.'
                : isDarkHeader
                  ? 'Portal header uses a clean light background.'
                  : 'Current layout without this new request.',
              afterText: isEmailReply
                ? 'Drafts an owner alert email with the old and new time (paused until you approve).'
                : isDarkHeader
                  ? 'Portal header uses deep charcoal with crisp white typography.'
                  : `Draft reflects "${text}" in your private preview.`,
              impactNote: 'Draft only — nothing is sent or published until you approve.',
              filePath: 'src/pages/BookingPage.tsx',
              codeBefore: `const headerTone = 'light';`,
              codeAfter: `const headerTone = '${isDarkHeader ? 'dark-studio' : 'custom-updated'}';`,
            },
          ],
        };

        const newApproval: ApprovalQueueItem = {
          id: `app-${Date.now()}`,
          kind: 'code_change',
          title: reviewTitle,
          plainDescription: reviewSummary,
          targetName: 'BookingPage.tsx',
          status: 'pending',
          createdAt: 'Just now',
          relatedId: newReviewId,
          blastRadius: isEmailReply ? 'external_write' : 'draft_ui',
        };

        const agentReplyText = isEmailReply
          ? 'Done. I drafted the owner email notification for reschedules. Review proposed edits when you are ready, and connect Gmail only if you want real emails sent.'
          : isDarkHeader
            ? 'Got it — I prepared a dark charcoal studio header in your draft. Open Changes to inspect the before and after, then apply to test in preview.'
            : `I prepared a draft for "${text}". Open Changes to inspect what will update, then click Apply to see it in your private preview.`;

        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === prev.activeProjectId
              ? { ...p, isEmptyStarter: false, lastEdited: 'Just now' }
              : p
          ),
          reviews: [newReview, ...prev.reviews],
          approvals: [newApproval, ...prev.approvals],
          usage: {
            ...prev.usage,
            agentRunsToday: prev.usage.agentRunsToday + 1,
            usedUsd: Number((prev.usage.usedUsd + 0.06).toFixed(2)),
          },
          messagesBySession: {
            ...prev.messagesBySession,
            [sessId]: [
              ...(prev.messagesBySession[sessId] || []),
              {
                id: `msg-a-${Date.now()}`,
                sender: 'agent',
                text: agentReplyText,
                timestamp: 'Just now',
                progressSteps: [
                  { id: 'p1', label: 'Reading your project', status: 'done', durationLabel: '0.5s' },
                  { id: 'p2', label: 'Updating draft screens', status: 'done', durationLabel: '0.9s' },
                  { id: 'p3', label: 'Prepared plain-English review', status: 'done', durationLabel: '0.3s' },
                ],
                reviewId: newReviewId,
              },
            ],
          },
        }));
      }, 850);
    },
    [
      activeProject.name,
      activeSession?.id,
      isThinking,
      state.activeProjectId,
      state.activeSessionId,
      state.protectedAreas,
    ]
  );

  const handleRunHeaderAutoQa = () => {
    setIsRunningHeaderQa(true);
    setActiveTab('debug');
    setMobilePane('workspace');
    setWorkshopMode('builder');
    setTimeout(() => {
      setState((prev) => runAutopilotQaSuite(prev));
      setIsRunningHeaderQa(false);
    }, 550);
  };

  const handleApproveReview = (reviewId: string) => {
    setState((prev) => approveReviewChange(prev, reviewId));
    setActiveTab('preview');
  };

  const handleUndoReview = (reviewId: string) => {
    setState((prev) => undoReviewChange(prev, reviewId));
  };

  const handleRequestReviewChanges = (reviewId: string, feedback: string) => {
    setState((prev) => requestReviewChanges(prev, reviewId, feedback));
    setMobilePane('chat');
  };

  const handleInspectReview = () => {
    setActiveTab('review');
    setMobilePane('workspace');
  };

  const handleCreateProject = (
    name: string,
    goalPrompt: string,
    clientCompany: string,
    solutionKind: SolutionKind
  ) => {
    const projId = `proj-${Date.now()}`;
    const sessId = `sess-${Date.now()}`;
    setState((prev) => {
      let next: WorkspaceState = {
        ...prev,
        activeProjectId: projId,
        activeSessionId: sessId,
        projects: [
          {
            id: projId,
            name,
            businessType: `${clientCompany} · Solution`,
            solutionKind,
            clientCompany,
            lastEdited: 'Just now',
            isEmptyStarter: !goalPrompt,
            previewSubtitle: `${clientCompany} · Draft`,
          },
          ...prev.projects,
        ],
        sessions: [
          {
            id: sessId,
            projectId: projId,
            title: goalPrompt ? goalPrompt.slice(0, 36) : 'Start here',
            updatedAt: 'Just now',
            messageCount: 0,
          },
          ...prev.sessions,
        ],
        messagesBySession: {
          ...prev.messagesBySession,
          [sessId]: [],
        },
        filesByProject: {
          ...prev.filesByProject,
          [projId]: [],
        },
      };
      if (goalPrompt) {
        const res = addContextDocumentAndGenerateBlueprint(next, {
          title: `${name} Kickoff Brief.txt`,
          docType: 'client_brief',
          rawContent: goalPrompt,
        });
        if (!res.error) next = res.nextState;
      }
      return next;
    });
    setWorkshopMode('builder');
    setRailSection('agents');
    if (goalPrompt) {
      setTimeout(() => handleSendMessage(goalPrompt), 80);
    }
  };

  const handleRunTerminalCommand = (cmd: string) => {
    const result = evaluateTerminalCommand(cmd, state);
    if (result.clear) {
      setTerminalHistory([]);
      return;
    }
    setTerminalHistory((prev) => [...prev, `$ ${cmd}`, ...result.lines]);
  };

  const commandItems: CommandPaletteItem[] = useMemo(
    () => [
      { id: 'tab-preview', label: 'Open Private Preview', hint: 'Client app, intake form, automation flow, and Point & ask', group: 'Navigation' },
      { id: 'tab-review', label: 'Open Changes & Diff Review', hint: 'Exact before & after review before applying edits', group: 'Navigation' },
      { id: 'tab-blueprint', label: 'Open Blueprint & Client Docs', hint: 'Upload discovery notes, auto-plan, and inspect data tables', group: 'Navigation' },
      { id: 'tab-debug', label: 'Open Autopilot QA & Debug', hint: 'Hands-free testing and plain-English diagnostics', group: 'Navigation' },
      { id: 'tab-context', label: 'Open Safety & Restore Timeline', hint: 'Cross-session restore points, flow locks, usage meter', group: 'Navigation' },
      { id: 'open-delivery', label: 'Client Demo & Production Delivery', hint: 'Share white-label staging link or publish live', group: 'Actions' },
      { id: 'toggle-admin', label: technicalMode ? 'Hide Code, Terminal & Git' : 'Show Code, Terminal & Git', hint: 'Technical admin panels', group: 'Actions' },
      { id: 'open-connectors', label: 'Browse Connectors (11+)', hint: 'Gmail, Calendar, Slack, Stripe, MCP, webhooks', group: 'Connectors' },
      { id: 'open-approvals', label: 'Open Approvals Inbox', hint: `${pendingApprovalCount} waiting for sign-off`, group: 'Actions' },
      { id: 'new-project', label: 'Start New Client Solution', hint: 'Describe a new webpage, portal, form, or automation', group: 'Projects' },
      { id: 'toggle-theme', label: theme === 'dark' ? 'Switch Workshop to Light' : 'Switch Workshop to Dark', hint: 'Change inner workshop palette', group: 'Actions' },
    ],
    [pendingApprovalCount, technicalMode, theme]
  );

  const handleCommandSelect = (item: CommandPaletteItem) => {
    setWorkshopMode('builder');
    if (item.id === 'tab-preview') {
      setActiveTab('preview');
      setMobilePane('workspace');
    } else if (item.id === 'tab-blueprint') {
      setActiveTab('blueprint');
      setMobilePane('workspace');
    } else if (item.id === 'tab-review') {
      setActiveTab('review');
      setMobilePane('workspace');
    } else if (item.id === 'tab-debug') {
      setActiveTab('debug');
      setMobilePane('workspace');
    } else if (item.id === 'tab-context') {
      setActiveTab('context');
      setMobilePane('workspace');
    } else if (item.id === 'open-delivery') {
      setDeliveryOpen(true);
    } else if (item.id === 'toggle-admin') {
      handleToggleTechnicalMode();
    } else if (item.id === 'open-connectors') {
      setConnectorsOpen(true);
    } else if (item.id === 'open-approvals') {
      setApprovalsOpen(true);
    } else if (item.id === 'new-project') {
      setNewProjectOpen(true);
    } else if (item.id === 'toggle-theme') {
      setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F6F8FB] text-[#141720]">
      {/* Layer 1: Light LoadStone Global Bar */}
      <LoadStoneTopBar
        onOpenCommandPalette={() => setCommandOpen(true)}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        usage={state.usage}
        onOpenDelivery={() => setDeliveryOpen(true)}
        onOpenSafety={() => {
          setWorkshopMode('builder');
          setActiveTab('context');
          setMobilePane('workspace');
        }}
        onOpenNewProject={() => setNewProjectOpen(true)}
      />

      {/* Layer 2: Light Rail + Sub-Nav + Dark Goji Inner Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <LoadStoneLeftRail
          activeSection={railSection}
          onSelectSection={handleSelectRailSection}
        />

        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <LoadStoneSubNav
            workshopMode={workshopMode}
            onChangeMode={(mode) => {
              setWorkshopMode(mode);
              if (mode === 'workshop') setRailSection('home');
              else setRailSection('agents');
            }}
            externalPublishCount={state.usage.externalPublishCount}
            onOpenSafety={() => {
              setWorkshopMode('builder');
              setActiveTab('context');
              setMobilePane('workspace');
            }}
          />

          {/* Dark Goji Workshop Shell */}
          <div className="flex-1 min-h-0 flex flex-col bg-[#0B0C10] text-slate-100 overflow-hidden">
            <DarkWorkspaceHeader
              project={activeProject}
              pendingReviewCount={pendingReviewCount}
              pendingApprovalCount={pendingApprovalCount}
              lockedFlowsCount={lockedFlowsCount}
              qaSuitePassed={state.delivery.qaSuitePassed}
              isRunningQa={isRunningHeaderQa}
              onBackToProjects={() => setNewProjectOpen(true)}
              onOpenReview={() => {
                setWorkshopMode('builder');
                setActiveTab('review');
                setMobilePane('workspace');
              }}
              onOpenLocks={() => {
                setWorkshopMode('builder');
                setActiveTab('context');
                setMobilePane('workspace');
              }}
              onOpenDelivery={() => setDeliveryOpen(true)}
              onRunAutoQa={handleRunHeaderAutoQa}
            />

            {workshopMode === 'workshop' ? (
              <WorkshopOverviewView
                project={activeProject}
                docsCount={activeDocsCount}
                modulesCount={state.blueprintModules.length}
                qaSuitePassed={state.delivery.qaSuitePassed}
                pendingApprovalCount={pendingApprovalCount}
                connectedConnectorsCount={state.connectors.filter((c) => c.connected).length}
                onEnterBuilder={(tab) => {
                  setWorkshopMode('builder');
                  setRailSection('agents');
                  if (tab) {
                    setActiveTab(tab);
                    setMobilePane('workspace');
                  }
                }}
                onOpenConnectors={() => setConnectorsOpen(true)}
                onOpenDelivery={() => setDeliveryOpen(true)}
                onOpenNewProject={() => setNewProjectOpen(true)}
              />
            ) : (
              <>
                {/* Mobile Pane Switcher */}
                <div className="lg:hidden px-3 py-2 border-b border-[#1E212E] bg-[#111218] flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(true)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#282C3D] text-xs font-medium text-slate-200 flex items-center gap-1.5"
                  >
                    <PanelLeft className="w-3.5 h-3.5" />
                    <span>Explorer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobilePane('chat')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      mobilePane === 'chat'
                        ? 'bg-[#9B7BFF] text-[#111218]'
                        : 'bg-[#191B26] text-slate-300'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Goji Chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobilePane('workspace')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      mobilePane === 'workspace'
                        ? 'bg-[#9B7BFF] text-[#111218]'
                        : 'bg-[#191B26] text-slate-300'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview & Tools</span>
                  </button>
                </div>

                {/* Main Three-Pane Dark Workspace */}
                <main
                  ref={containerRef}
                  className="flex-1 min-h-0 flex relative overflow-hidden"
                >
                  {/* Left Sidebar (Desktop) */}
                  <div
                    style={{ width: `${leftWidth}px` }}
                    className="hidden lg:block shrink-0 h-full"
                  >
                    <LeftSidebar
                      projects={state.projects}
                      activeProjectId={state.activeProjectId}
                      onSelectProject={handleSelectProject}
                      onOpenNewProject={() => setNewProjectOpen(true)}
                      sessions={state.sessions}
                      activeSessionId={activeSession?.id || ''}
                      onSelectSession={(id) =>
                        setState((prev) => ({ ...prev, activeSessionId: id }))
                      }
                      onNewSession={handleNewSession}
                      contextDocs={state.contextDocs}
                      onOpenBlueprint={() => {
                        setActiveTab('blueprint');
                        setMobilePane('workspace');
                      }}
                      files={activeFiles}
                      onOpenFileInEditor={() => {
                        setTechnicalMode(true);
                        setActiveTab('files');
                        setMobilePane('workspace');
                      }}
                      connectors={state.connectors}
                      onOpenConnectors={() => setConnectorsOpen(true)}
                      approvals={state.approvals}
                      onOpenApprovals={() => setApprovalsOpen(true)}
                      onOpenSourceControl={() => {
                        setTechnicalMode(true);
                        setActiveTab('git');
                        setMobilePane('workspace');
                      }}
                      usage={state.usage}
                      onOpenSafetyContext={() => {
                        setActiveTab('context');
                        setMobilePane('workspace');
                      }}
                    />
                  </div>

                  {/* Left Resizer */}
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize explorer sidebar"
                    onMouseDown={() => startDrag('left')}
                    className="hidden lg:block w-1 shrink-0 cursor-col-resize hover:bg-[#9B7BFF]/60 active:bg-[#9B7BFF] transition-colors"
                  />

                  {/* Center Goji Agent Chat */}
                  <div
                    className={`flex-1 min-w-0 h-full ${
                      mobilePane === 'chat' ? 'block' : 'hidden lg:block'
                    }`}
                  >
                    <AgentChatPane
                      projectName={activeProject.name}
                      docsCount={activeDocsCount}
                      messages={activeMessages}
                      reviews={state.reviews}
                      isThinking={isThinking}
                      liveSteps={liveSteps}
                      onSendMessage={(text, attachedDoc) => {
                        const finalPrompt = selectedTargetArea
                          ? `[On ${selectedTargetArea}] ${text}`
                          : text;
                        setSelectedTargetArea(null);
                        handleSendMessage(finalPrompt, attachedDoc);
                      }}
                      onInspectReview={handleInspectReview}
                      onApproveReview={handleApproveReview}
                      onUndoReview={handleUndoReview}
                      onOpenPreview={() => {
                        setActiveTab('preview');
                        setMobilePane('workspace');
                      }}
                      onOpenBlueprint={() => {
                        setActiveTab('blueprint');
                        setMobilePane('workspace');
                      }}
                      onRetryLastError={() => {
                        if (lastFailedPrompt) {
                          handleSendMessage('Add a dark header to the booking page');
                        }
                      }}
                      selectedTargetArea={selectedTargetArea}
                      onClearTargetArea={() => setSelectedTargetArea(null)}
                      composerInputRef={composerInputRef}
                    />
                  </div>

                  {/* Right Resizer */}
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize workspace panel"
                    onMouseDown={() => startDrag('right')}
                    className="hidden lg:block w-1 shrink-0 cursor-col-resize hover:bg-[#9B7BFF]/60 active:bg-[#9B7BFF] transition-colors"
                  />

                  {/* Right Workspace Panel */}
                  <div
                    style={
                      {
                        '--right-pane-w': `clamp(380px, ${rightWidthPct}vw, 820px)`,
                      } as React.CSSProperties
                    }
                    className={`h-full shrink-0 lg:w-[var(--right-pane-w)] ${
                      mobilePane === 'workspace' ? 'w-full block' : 'hidden lg:block'
                    }`}
                    data-testid="right-workspace-pane"
                  >
                    <RightWorkspacePane
                      state={state}
                      activeTab={activeTab}
                      onSelectTab={setActiveTab}
                      technicalMode={technicalMode}
                      onToggleTechnicalMode={handleToggleTechnicalMode}
                      viewport={viewport}
                      onChangeViewport={setViewport}
                      terminalHistory={terminalHistory}
                      onRunTerminalCommand={handleRunTerminalCommand}
                      onApproveReview={handleApproveReview}
                      onUndoReview={handleUndoReview}
                      onRequestReviewChanges={handleRequestReviewChanges}
                      onSimulatePreviewState={(mode) =>
                        setState((prev) => ({
                          ...prev,
                          previewState: {
                            ...prev.previewState,
                            simulateLoading: mode === 'loading',
                            simulateError: mode === 'error',
                          },
                        }))
                      }
                      onAskAgentToFixError={() => {
                        setMobilePane('chat');
                        handleSendMessage('Fix the booking slot list loading issue');
                      }}
                      onPickPreviewTarget={(targetLabel) => {
                        setSelectedTargetArea(targetLabel);
                        setMobilePane('chat');
                      }}
                      onPreviewRestorePoint={(id) =>
                        setState((prev) => previewRestoreSnapshot(prev, id))
                      }
                      onRestorePoint={(id) =>
                        setState((prev) => restoreToPoint(prev, id))
                      }
                      onTogglePinRestorePoint={(id) =>
                        setState((prev) => togglePinRestorePoint(prev, id))
                      }
                      onToggleProtectedArea={(id) =>
                        setState((prev) => toggleProtectedArea(prev, id))
                      }
                      onRunAutopilotQa={() =>
                        setState((prev) => runAutopilotQaSuite(prev))
                      }
                      onSimulateDebugIssue={() =>
                        setState((prev) => triggerSimulatedDebugIssue(prev))
                      }
                      onFixDebugIssue={(check: DebugCheckItem) => {
                        if (check.id === 'dbg-3') {
                          setConnectorsOpen(true);
                          return;
                        }
                        setState((prev) => resolveDebugIssue(prev, check.id));
                        if (check.fixPrompt) {
                          setMobilePane('chat');
                          handleSendMessage(check.fixPrompt);
                        }
                      }}
                      onAddContextDoc={(input: AddContextDocInput) => {
                        const res = addContextDocumentAndGenerateBlueprint(state, input);
                        if (!res.error) setState(res.nextState);
                        return res.error;
                      }}
                      onBuildFromBlueprint={(prompt: string) => {
                        setMobilePane('chat');
                        handleSendMessage(prompt);
                      }}
                      onLaunchStarterPrompt={(prompt: string) => {
                        setMobilePane('chat');
                        handleSendMessage(prompt);
                      }}
                      onOpenDelivery={() => setDeliveryOpen(true)}
                      onUpdateFileContent={(path, content) =>
                        setState((prev) => ({
                          ...prev,
                          filesByProject: {
                            ...prev.filesByProject,
                            [prev.activeProjectId]: (
                              prev.filesByProject[prev.activeProjectId] || []
                            ).map((f) =>
                              f.path === path ? { ...f, content, modified: true } : f
                            ),
                          },
                        }))
                      }
                      onToggleGitStage={(id) =>
                        setState((prev) => ({
                          ...prev,
                          gitChanges: toggleGitStage(prev.gitChanges, id),
                        }))
                      }
                      onCommitDraft={(msg) =>
                        setState((prev) => ({
                          ...prev,
                          gitChanges: prev.gitChanges.filter((c) => !c.staged),
                          activities: [
                            {
                              id: `act-${Date.now()}`,
                              timestamp: 'Just now',
                              actor: 'Admin',
                              action: 'Saved local git commit',
                              detail: msg,
                            },
                            ...prev.activities,
                          ],
                        }))
                      }
                      onAddBusinessNote={(note) =>
                        setState((prev) => ({
                          ...prev,
                          businessContextNotes: [...prev.businessContextNotes, note],
                        }))
                      }
                    />
                  </div>

                  {/* Mobile Explorer Drawer */}
                  {mobileSidebarOpen && (
                    <div
                      className="fixed inset-0 z-40 lg:hidden bg-black/60 flex"
                      onClick={() => setMobileSidebarOpen(false)}
                    >
                      <div
                        className="w-72 h-full"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <LeftSidebar
                          projects={state.projects}
                          activeProjectId={state.activeProjectId}
                          onSelectProject={handleSelectProject}
                          onOpenNewProject={() => {
                            setMobileSidebarOpen(false);
                            setNewProjectOpen(true);
                          }}
                          sessions={state.sessions}
                          activeSessionId={activeSession?.id || ''}
                          onSelectSession={(id) => {
                            setState((prev) => ({ ...prev, activeSessionId: id }));
                            setMobileSidebarOpen(false);
                          }}
                          onNewSession={handleNewSession}
                          contextDocs={state.contextDocs}
                          onOpenBlueprint={() => {
                            setMobileSidebarOpen(false);
                            setActiveTab('blueprint');
                            setMobilePane('workspace');
                          }}
                          files={activeFiles}
                          onOpenFileInEditor={() => {
                            setMobileSidebarOpen(false);
                            setTechnicalMode(true);
                            setActiveTab('files');
                            setMobilePane('workspace');
                          }}
                          connectors={state.connectors}
                          onOpenConnectors={() => {
                            setMobileSidebarOpen(false);
                            setConnectorsOpen(true);
                          }}
                          approvals={state.approvals}
                          onOpenApprovals={() => {
                            setMobileSidebarOpen(false);
                            setApprovalsOpen(true);
                          }}
                          onOpenSourceControl={() => {
                            setMobileSidebarOpen(false);
                            setTechnicalMode(true);
                            setActiveTab('git');
                            setMobilePane('workspace');
                          }}
                          usage={state.usage}
                          onOpenSafetyContext={() => {
                            setMobileSidebarOpen(false);
                            setActiveTab('context');
                            setMobilePane('workspace');
                          }}
                        />
                      </div>
                    </div>
                  )}
                </main>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ConnectorsModal
        isOpen={connectorsOpen}
        connectors={state.connectors}
        onClose={() => setConnectorsOpen(false)}
        onApproveConnector={(id) =>
          setState((prev) => approveConnector(prev, id))
        }
        onDisconnectConnector={(id) =>
          setState((prev) => disconnectConnector(prev, id))
        }
        onAddCustomIntegration={(input: CustomIntegrationInput) => {
          const result = addCustomIntegration(state, input);
          if (!result.error) {
            setState(result.nextState);
          }
          return result.error;
        }}
        onTestConnector={(id) =>
          setState((prev) => testConnectorHealth(prev, id))
        }
        onToggleSandbox={(id) =>
          setState((prev) => toggleConnectorSandbox(prev, id))
        }
      />

      <ApprovalsModal
        isOpen={approvalsOpen}
        approvals={state.approvals}
        onClose={() => setApprovalsOpen(false)}
        onApproveItem={(item) => {
          if (item.kind === 'code_change') {
            handleApproveReview(item.relatedId);
          } else if (item.kind === 'connector_access') {
            setState((prev) => approveConnector(prev, item.relatedId));
          }
        }}
        onDeclineItem={(item) =>
          setState((prev) => ({
            ...prev,
            approvals: prev.approvals.map((a) =>
              a.id === item.id ? { ...a, status: 'declined' as const } : a
            ),
          }))
        }
        onInspectItem={() => {
          setWorkshopMode('builder');
          setActiveTab('review');
          setMobilePane('workspace');
        }}
      />

      <ClientDeliveryModal
        isOpen={deliveryOpen}
        projectName={activeProject.name}
        delivery={state.delivery}
        pendingApprovalCount={pendingApprovalCount}
        debugChecks={state.debugChecks}
        lockedFlowsCount={lockedFlowsCount}
        onClose={() => setDeliveryOpen(false)}
        onRunAutopilotQa={() => setState((prev) => runAutopilotQaSuite(prev))}
        onPublishLive={() => {
          const result = publishToClientLive(state);
          if (result.ok) {
            setState(result.nextState);
          }
          return { ok: result.ok, reason: result.reason };
        }}
        onToggleWhiteLabel={() => setState((prev) => toggleWhiteLabelDelivery(prev))}
        onToggleClientComments={() => setState((prev) => toggleClientFeedbackMode(prev))}
      />

      <NewProjectModal
        isOpen={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreateProject={handleCreateProject}
      />

      <CommandPaletteModal
        isOpen={commandOpen}
        items={commandItems}
        onClose={() => setCommandOpen(false)}
        onSelect={handleCommandSelect}
      />
    </div>
  );
}
