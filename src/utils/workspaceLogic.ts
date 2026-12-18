import type {
  BlueprintModule,
  CommandPaletteItem,
  ConnectorAccessLevel,
  ConnectorItem,
  ContextDocument,
  GitChangeItem,
  WorkspaceState,
} from '../types/workspace';

export function clampPaneWidth(width: number, min: number, max: number): number {
  if (Number.isNaN(width)) return min;
  return Math.max(min, Math.min(max, Math.round(width)));
}

export function approveReviewChange(state: WorkspaceState, reviewId: string): WorkspaceState {
  const review = state.reviews.find((r) => r.id === reviewId);
  if (!review) return state;

  const updatedReviews = state.reviews.map((r) =>
    r.id === reviewId ? { ...r, status: 'approved' as const } : r
  );

  const nextPreview = { ...state.previewState };
  if (review.featureKey === 'reschedule') {
    nextPreview.rescheduleEnabled = true;
  } else if (review.featureKey === 'email_alerts') {
    nextPreview.emailAlertsEnabled = true;
  } else if (review.featureKey === 'dark_header') {
    nextPreview.darkHeaderEnabled = true;
  }

  const updatedApprovals = state.approvals.map((a) =>
    a.relatedId === reviewId ? { ...a, status: 'approved' as const } : a
  );

  const activeSess = state.sessions.find((s) => s.id === state.activeSessionId);

  const newRestorePoint = {
    id: `rp-${Date.now()}`,
    label: `After: ${review.title}`,
    timestamp: 'Just now',
    summary: review.summary,
    sessionTitle: activeSess?.title || 'Active session',
    pinned: false,
    changesList: review.items.map((i) => `${i.area}: ${i.afterText}`),
    rescheduleEnabled: nextPreview.rescheduleEnabled,
    emailAlertsEnabled: nextPreview.emailAlertsEnabled,
    darkHeaderEnabled: nextPreview.darkHeaderEnabled,
  };

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: 'Approved change',
    detail: `${review.title} (draft updated locally, nothing published)`,
    reversible: true,
  };

  return {
    ...state,
    reviews: updatedReviews,
    approvals: updatedApprovals,
    previewState: { ...nextPreview, previewingRestoreId: null },
    restorePoints: [newRestorePoint, ...state.restorePoints],
    activities: [newActivity, ...state.activities],
    usage: {
      ...state.usage,
      usedUsd: Number((state.usage.usedUsd + 0.04).toFixed(2)),
    },
  };
}

export function undoReviewChange(state: WorkspaceState, reviewId: string): WorkspaceState {
  const review = state.reviews.find((r) => r.id === reviewId);
  if (!review) return state;

  const updatedReviews = state.reviews.map((r) =>
    r.id === reviewId ? { ...r, status: 'undone' as const } : r
  );

  const nextPreview = { ...state.previewState };
  if (review.featureKey === 'reschedule') {
    nextPreview.rescheduleEnabled = false;
  } else if (review.featureKey === 'email_alerts') {
    nextPreview.emailAlertsEnabled = false;
  } else if (review.featureKey === 'dark_header') {
    nextPreview.darkHeaderEnabled = false;
  }

  const updatedApprovals = state.approvals.map((a) =>
    a.relatedId === reviewId ? { ...a, status: 'pending' as const } : a
  );

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: 'Undid change',
    detail: `Reverted "${review.title}" back to previous state`,
    reversible: true,
  };

  return {
    ...state,
    reviews: updatedReviews,
    approvals: updatedApprovals,
    previewState: nextPreview,
    activities: [newActivity, ...state.activities],
  };
}

export function requestReviewChanges(
  state: WorkspaceState,
  reviewId: string,
  feedback: string
): WorkspaceState {
  const trimmed = feedback.trim();
  if (!trimmed) return state;

  const review = state.reviews.find((r) => r.id === reviewId);
  if (!review) return state;

  const updatedReviews = state.reviews.map((r) =>
    r.id === reviewId
      ? { ...r, status: 'changes_requested' as const, revisionNote: trimmed }
      : r
  );

  const sessionMsgs = state.messagesBySession[state.activeSessionId] || [];
  const nextMsgs = [
    ...sessionMsgs,
    {
      id: `msg-user-${Date.now()}`,
      sender: 'user' as const,
      text: `Change request on "${review.title}": ${trimmed}`,
      timestamp: 'Just now',
    },
    {
      id: `msg-agent-${Date.now() + 1}`,
      sender: 'agent' as const,
      text: `No problem. I'll adjust that based on your note ("${trimmed}") and prepare a fresh preview before changing anything.`,
      timestamp: 'Just now',
      progressSteps: [
        { id: 'step-rev-1', label: 'Updating draft layout', status: 'done' as const, durationLabel: '0.6s' },
        { id: 'step-rev-2', label: 'Waiting for your next sign-off', status: 'active' as const },
      ],
    },
  ];

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: 'Requested revisions',
    detail: `${review.title}: "${trimmed}"`,
  };

  return {
    ...state,
    reviews: updatedReviews,
    messagesBySession: {
      ...state.messagesBySession,
      [state.activeSessionId]: nextMsgs,
    },
    activities: [newActivity, ...state.activities],
  };
}

export function approveConnector(state: WorkspaceState, connectorId: string): WorkspaceState {
  const target = state.connectors.find((c) => c.id === connectorId);
  if (!target) return state;

  const updatedConnectors = state.connectors.map((c) =>
    c.id === connectorId
      ? { ...c, connected: true, lastSyncedAt: 'Connected just now' }
      : c
  );

  const updatedApprovals = state.approvals.map((a) =>
    a.relatedId === connectorId ? { ...a, status: 'approved' as const } : a
  );

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: 'Approved connector access',
    detail: `${target.name} (${formatAccessLevel(target.accessLevel)})`,
    reversible: true,
  };

  return {
    ...state,
    connectors: updatedConnectors,
    approvals: updatedApprovals,
    activities: [newActivity, ...state.activities],
  };
}

export function disconnectConnector(state: WorkspaceState, connectorId: string): WorkspaceState {
  const target = state.connectors.find((c) => c.id === connectorId);
  if (!target) return state;

  const updatedConnectors = state.connectors.map((c) =>
    c.id === connectorId
      ? { ...c, connected: false, lastSyncedAt: undefined, lastTestResult: undefined }
      : c
  );

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: 'Disconnected integration',
    detail: target.name,
  };

  return {
    ...state,
    connectors: updatedConnectors,
    activities: [newActivity, ...state.activities],
  };
}

export function toggleConnectorSandbox(
  state: WorkspaceState,
  connectorId: string
): WorkspaceState {
  return {
    ...state,
    connectors: state.connectors.map((c) =>
      c.id === connectorId ? { ...c, sandboxOnly: !c.sandboxOnly } : c
    ),
  };
}

export function testConnectorHealth(
  state: WorkspaceState,
  connectorId: string
): WorkspaceState {
  const target = state.connectors.find((c) => c.id === connectorId);
  if (!target) return state;
  const result =
    target.accessLevel === 'read'
      ? 'Read-only check passed · Sample data verified · Nothing changed'
      : target.sandboxOnly
        ? 'Dry-run check passed · Simulated write only · Nothing sent'
        : 'Connection healthy · Ready for approved actions';

  return {
    ...state,
    connectors: state.connectors.map((c) =>
      c.id === connectorId ? { ...c, lastTestResult: result } : c
    ),
    activities: [
      {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        actor: 'You',
        action: 'Tested connector',
        detail: `${target.name}: ${result}`,
      },
      ...state.activities,
    ],
  };
}

export interface CustomIntegrationInput {
  name: string;
  description: string;
  kind: 'custom_connector' | 'webhook' | 'mcp_server';
  accessLevel: ConnectorAccessLevel;
  endpointUrl: string;
  approvedNow: boolean;
}

export function validateCustomIntegration(input: CustomIntegrationInput): string | null {
  if (!input.name.trim()) {
    return 'Please give this integration a clear name.';
  }
  if (!input.endpointUrl.trim()) {
    return 'Please enter an endpoint URL or server address.';
  }
  if (
    !input.endpointUrl.startsWith('https://') &&
    !input.endpointUrl.startsWith('http://') &&
    !input.endpointUrl.startsWith('mcp://')
  ) {
    return 'Address must start with https://, http://, or mcp://.';
  }
  return null;
}

export function addCustomIntegration(
  state: WorkspaceState,
  input: CustomIntegrationInput
): { nextState: WorkspaceState; error: string | null } {
  const error = validateCustomIntegration(input);
  if (error) {
    return { nextState: state, error };
  }

  const newId = `conn-custom-${Date.now()}`;
  const scopeMap: Record<ConnectorAccessLevel, string[]> = {
    read: ['Read records only', 'No external writes allowed'],
    write: ['Send outbound updates on approval'],
    read_write: ['Read records', 'Write updates only after your sign-off'],
  };

  const newConnector: ConnectorItem = {
    id: newId,
    name: input.name.trim(),
    description:
      input.description.trim() ||
      (input.kind === 'webhook'
        ? 'Outbound event webhook'
        : input.kind === 'mcp_server'
          ? 'Custom Model Context Protocol server'
          : 'Custom API integration'),
    category: 'custom',
    accessLevel: input.accessLevel,
    scopes: scopeMap[input.accessLevel],
    connected: input.approvedNow,
    requiresApproval: true,
    kind: input.kind,
    endpointUrl: input.endpointUrl.trim(),
    lastSyncedAt: input.approvedNow ? 'Connected just now' : undefined,
    sandboxOnly: input.accessLevel !== 'read',
  };

  const newApproval = input.approvedNow
    ? []
    : [
        {
          id: `app-${Date.now()}`,
          kind: 'connector_access' as const,
          title: `Approve ${newConnector.name}`,
          plainDescription: `Allow ${formatAccessLevel(input.accessLevel)} access to ${input.endpointUrl.trim()}`,
          targetName: newConnector.name,
          status: 'pending' as const,
          createdAt: 'Just now',
          relatedId: newId,
          blastRadius:
            input.accessLevel === 'read'
              ? ('external_read' as const)
              : ('external_write' as const),
        },
      ];

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: input.approvedNow ? 'Added & approved integration' : 'Added integration (pending approval)',
    detail: `${newConnector.name} · ${formatAccessLevel(input.accessLevel)}`,
    reversible: true,
  };

  return {
    error: null,
    nextState: {
      ...state,
      connectors: [newConnector, ...state.connectors],
      approvals: [...newApproval, ...state.approvals],
      activities: [newActivity, ...state.activities],
    },
  };
}

export function restoreToPoint(state: WorkspaceState, restorePointId: string): WorkspaceState {
  const rp = state.restorePoints.find((r) => r.id === restorePointId);
  if (!rp) return state;

  const nextPreview = {
    ...state.previewState,
    rescheduleEnabled: rp.rescheduleEnabled,
    emailAlertsEnabled: rp.emailAlertsEnabled,
    darkHeaderEnabled: rp.darkHeaderEnabled,
    previewingRestoreId: null,
  };

  const newActivity = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    actor: 'You',
    action: 'Restored checkpoint',
    detail: `${rp.label} (${rp.timestamp})`,
    reversible: true,
  };

  return {
    ...state,
    previewState: nextPreview,
    activities: [newActivity, ...state.activities],
  };
}

export function previewRestoreSnapshot(
  state: WorkspaceState,
  restorePointId: string | null
): WorkspaceState {
  if (!restorePointId) {
    return {
      ...state,
      previewState: { ...state.previewState, previewingRestoreId: null },
    };
  }
  const rp = state.restorePoints.find((r) => r.id === restorePointId);
  if (!rp) return state;

  return {
    ...state,
    previewState: {
      ...state.previewState,
      rescheduleEnabled: rp.rescheduleEnabled,
      emailAlertsEnabled: rp.emailAlertsEnabled,
      darkHeaderEnabled: rp.darkHeaderEnabled,
      previewingRestoreId: rp.id,
    },
  };
}

export function togglePinRestorePoint(
  state: WorkspaceState,
  restorePointId: string
): WorkspaceState {
  return {
    ...state,
    restorePoints: state.restorePoints.map((rp) =>
      rp.id === restorePointId ? { ...rp, pinned: !rp.pinned } : rp
    ),
  };
}

export function toggleProtectedArea(
  state: WorkspaceState,
  areaId: string
): WorkspaceState {
  const target = state.protectedAreas.find((a) => a.id === areaId);
  if (!target) return state;
  const nextLocked = !target.locked;

  return {
    ...state,
    protectedAreas: state.protectedAreas.map((a) =>
      a.id === areaId ? { ...a, locked: nextLocked } : a
    ),
    activities: [
      {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        actor: 'You',
        action: nextLocked ? 'Locked flow against edits' : 'Unlocked flow',
        detail: target.label,
      },
      ...state.activities,
    ],
  };
}

export function triggerSimulatedDebugIssue(state: WorkspaceState): WorkspaceState {
  const hasIssue = state.debugChecks.some((d) => d.id === 'dbg-sim-timezone');
  if (hasIssue) return state;

  return {
    ...state,
    debugChecks: [
      {
        id: 'dbg-sim-timezone',
        title: 'Timezone mismatch on evening booking slots',
        plainExplanation:
          'Clients in Pacific Time could see Thursday 2:30 PM listed one hour early because the new slot picker forgot to read the studio timezone.',
        where: 'Time Slot Picker · RescheduleModal',
        status: 'error',
        technicalDetail:
          'RangeError: Invalid time zone offset fallback in RescheduleModal.tsx:14 (Studio TZ = America/Los_Angeles)',
        fixPrompt: 'Fix the timezone display on the reschedule time picker',
      },
      ...state.debugChecks,
    ],
  };
}

export function resolveDebugIssue(state: WorkspaceState, checkId: string): WorkspaceState {
  return {
    ...state,
    debugChecks: state.debugChecks.map((d) =>
      d.id === checkId
        ? {
            ...d,
            status: 'pass' as const,
            plainExplanation: 'Fixed and verified across studio timezones.',
          }
        : d
    ),
  };
}

export function toggleGitStage(changes: GitChangeItem[], id: string): GitChangeItem[] {
  return changes.map((c) => (c.id === id ? { ...c, staged: !c.staged } : c));
}

export function filterCommandItems(
  items: CommandPaletteItem[],
  query: string
): CommandPaletteItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.hint.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q)
  );
}

export function formatAccessLevel(level: ConnectorAccessLevel): string {
  if (level === 'read') return 'Read-only';
  if (level === 'write') return 'Write access';
  return 'Read & write';
}

export function evaluateTerminalCommand(
  rawInput: string,
  state: WorkspaceState
): { clear?: boolean; lines: string[] } {
  const cmd = rawInput.trim();
  if (!cmd) return { lines: [] };
  if (cmd === 'clear') return { clear: true, lines: [] };

  if (cmd === 'help') {
    return {
      lines: [
        'Available workspace commands:',
        '  npm test       Run booking portal checks',
        '  git status     Show uncommitted draft files',
        '  ls             List project files',
        '  clear          Clear terminal output',
      ],
    };
  }

  if (cmd === 'npm test') {
    return {
      lines: [
        '> client-booking-portal@1.2.0 test',
        '> vitest run',
        '',
        ' ✓ booking-slot-validation (4 tests) 18ms',
        ` ✓ reschedule-button-visibility (${state.previewState.rescheduleEnabled ? 'enabled' : 'draft pending'}) 11ms`,
        'Test Files  2 passed (2)',
      ],
    };
  }

  if (cmd === 'git status') {
    const lines = state.gitChanges.map(
      (g) => `  ${g.staged ? 'staged  ' : 'modified'}: ${g.filePath} (${g.summary})`
    );
    return {
      lines: [
        'On branch draft/client-reschedule',
        'Nothing pushed to remote.',
        ...(lines.length ? lines : ['  Working tree clean.']),
      ],
    };
  }

  if (cmd === 'ls') {
    const files = state.filesByProject[state.activeProjectId] || [];
    return {
      lines: files.map((f) => f.path),
    };
  }

  return {
    lines: [`loadstone-sh: command not found: ${cmd}. Try "help", "npm test", or "git status".`],
  };
}

export interface AddContextDocInput {
  title: string;
  docType: ContextDocument['docType'];
  rawContent: string;
}

export function addContextDocumentAndGenerateBlueprint(
  state: WorkspaceState,
  input: AddContextDocInput
): { error: string | null; nextState: WorkspaceState; newModuleCount: number } {
  const title = input.title.trim();
  const raw = input.rawContent.trim();
  if (!title) {
    return { error: 'Please give this document a short name.', nextState: state, newModuleCount: 0 };
  }
  if (raw.length < 8) {
    return {
      error: 'Paste or upload a bit more context so LoadStone can turn it into screens and rules.',
      nextState: state,
      newModuleCount: 0,
    };
  }

  const lower = raw.toLowerCase();
  const extractedRules: string[] = [];
  const generatedModules: BlueprintModule[] = [];

  if (lower.includes('form') || lower.includes('intake') || lower.includes('onboard')) {
    extractedRules.push('Collect client intake details before their first session');
    generatedModules.push({
      id: `bp-${Date.now()}-form`,
      category: 'Intake Form',
      title: `${title.split('.')[0]} · Intake Step`,
      plainOutcome: 'Auto-generated multi-step client intake form with spam protection and CRM sync.',
      status: 'draft',
    });
  }
  if (lower.includes('email') || lower.includes('slack') || lower.includes('remind') || lower.includes('automat')) {
    extractedRules.push('Pause external reminders until owner approves notification rules');
    generatedModules.push({
      id: `bp-${Date.now()}-auto`,
      category: 'Background Automation',
      title: 'Automated Follow-up & Team Alert',
      plainOutcome: 'Sends scheduled reminders and logs every run in your client activity table.',
      status: 'draft',
    });
  }
  if (generatedModules.length === 0) {
    extractedRules.push(`Apply requirements from ${title} across client-facing screens`);
    generatedModules.push({
      id: `bp-${Date.now()}-page`,
      category: 'Page or Screen',
      title: `${title.split('.')[0]} · Custom View`,
      plainOutcome: 'Built automatically from your client document with mobile responsiveness.',
      status: 'draft',
    });
  }

  const newDoc: ContextDocument = {
    id: `doc-${Date.now()}`,
    projectId: state.activeProjectId,
    title,
    docType: input.docType,
    uploadedAt: 'Just now',
    excerpt: raw.slice(0, 140) + (raw.length > 140 ? '...' : ''),
    extractedRules,
  };

  const uniqueNotes = Array.from(
    new Set([...state.businessContextNotes, ...extractedRules])
  );

  return {
    error: null,
    newModuleCount: generatedModules.length,
    nextState: {
      ...state,
      contextDocs: [newDoc, ...state.contextDocs],
      blueprintModules: [...generatedModules, ...state.blueprintModules],
      businessContextNotes: uniqueNotes,
      activities: [
        {
          id: `act-${Date.now()}`,
          timestamp: 'Just now',
          actor: 'LoadStone Agent',
          action: 'Generated blueprint from context document',
          detail: `${title} · extracted ${extractedRules.length} business rules`,
        },
        ...state.activities,
      ],
    },
  };
}

export function runAutopilotQaSuite(state: WorkspaceState): WorkspaceState {
  const cleanedChecks = state.debugChecks.map((check) => {
    if (check.status === 'error') {
      return {
        ...check,
        status: 'pass' as const,
        plainExplanation: 'Automatically fixed and verified across studio viewports and edge cases.',
      };
    }
    return check;
  });

  const extraChecks = cleanedChecks.some((c) => c.id === 'dbg-qa-seo')
    ? cleanedChecks
    : [
        ...cleanedChecks,
        {
          id: 'dbg-qa-seo',
          title: 'Broken links & empty-state check',
          plainExplanation: 'Every page, button, and fallback state works without dead clicks or console errors.',
          where: 'All Screens & Forms',
          status: 'pass' as const,
          category: 'ui' as const,
          technicalDetail: 'Headless click-through verified 14 interactive elements (0 uncaught errors).',
        },
        {
          id: 'dbg-qa-secrets',
          title: 'API key & webhook secret protection',
          plainExplanation: 'No private tokens appear in browser code—external connectors stay safely server-side.',
          where: 'Connectors & Environment',
          status: 'pass' as const,
          category: 'security' as const,
          technicalDetail: 'Client bundle scan: 0 exposed secrets.',
        },
      ];

  return {
    ...state,
    debugChecks: extraChecks,
    delivery: {
      ...state.delivery,
      qaSuitePassed: true,
      lastQaRunAt: 'Just now',
    },
    activities: [
      {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        actor: 'LoadStone Auto-QA',
        action: 'Completed full autopilot verification',
        detail: `${extraChecks.filter((c) => c.status === 'pass').length} checks passed without manual testing`,
      },
      ...state.activities,
    ],
  };
}

export function publishToClientLive(
  state: WorkspaceState
): { ok: boolean; reason?: string; nextState: WorkspaceState } {
  const pendingCount = state.approvals.filter((a) => a.status === 'pending').length;
  if (pendingCount > 0) {
    return {
      ok: false,
      reason: `Please approve or decline ${pendingCount} waiting change${pendingCount > 1 ? 's' : ''} before publishing to the live client URL.`,
      nextState: state,
    };
  }
  const hasErrors = state.debugChecks.some((c) => c.status === 'error');
  if (hasErrors || !state.delivery.qaSuitePassed) {
    return {
      ok: false,
      reason: 'Run Autopilot QA first so LoadStone verifies mobile, forms, and security before your client sees it.',
      nextState: state,
    };
  }

  return {
    ok: true,
    nextState: {
      ...state,
      delivery: {
        ...state.delivery,
        isLivePublished: true,
      },
      usage: {
        ...state.usage,
        externalPublishCount: state.usage.externalPublishCount + 1,
      },
      activities: [
        {
          id: `act-${Date.now()}`,
          timestamp: 'Just now',
          actor: 'You',
          action: 'Published to client live URL',
          detail: state.delivery.liveUrl,
          reversible: true,
        },
        ...state.activities,
      ],
    },
  };
}

export function toggleWhiteLabelDelivery(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    delivery: {
      ...state.delivery,
      whiteLabelEnabled: !state.delivery.whiteLabelEnabled,
    },
  };
}

export function toggleClientFeedbackMode(state: WorkspaceState): WorkspaceState {
  return {
    ...state,
    delivery: {
      ...state.delivery,
      clientFeedbackCommentsEnabled: !state.delivery.clientFeedbackCommentsEnabled,
    },
  };
}
