export type ThemeMode = 'dark' | 'light';

export type WorkspaceTab =
  | 'preview'
  | 'blueprint'
  | 'review'
  | 'debug'
  | 'files'
  | 'terminal'
  | 'git'
  | 'context';

export type SolutionKind = 'webpage' | 'client_app' | 'internal_tool' | 'intake_form' | 'automation';

export type DeviceViewport = 'desktop' | 'tablet' | 'phone';

export type MobilePane = 'sidebar' | 'chat' | 'workspace';

export type ApprovalStatus = 'pending' | 'approved' | 'undone' | 'changes_requested';

export type ConnectorAccessLevel = 'read' | 'write' | 'read_write';

export type ConnectorCategory = 'productivity' | 'engineering' | 'crm_commerce' | 'custom';

export interface ProgressStep {
  id: string;
  label: string;
  detail?: string;
  status: 'done' | 'active' | 'pending';
  durationLabel?: string;
}

export interface PlainDiffItem {
  id: string;
  area: string;
  beforeText: string;
  afterText: string;
  impactNote: string;
  filePath: string;
  codeBefore: string;
  codeAfter: string;
}

export interface ChangeReview {
  id: string;
  projectId: string;
  title: string;
  summary: string;
  createdAt: string;
  status: ApprovalStatus;
  featureKey: 'reschedule' | 'email_alerts' | 'dark_header' | 'custom_change';
  items: PlainDiffItem[];
  revisionNote?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  progressSteps?: ProgressStep[];
  reviewId?: string;
  quickReplies?: string[];
  isError?: boolean;
  targetAreaLabel?: string;
  attachedDocTitle?: string;
}

export interface SessionRecord {
  id: string;
  projectId: string;
  title: string;
  updatedAt: string;
  messageCount: number;
}

export interface ProjectFile {
  path: string;
  name: string;
  folder: string;
  language: 'tsx' | 'ts' | 'css' | 'json';
  content: string;
  modified?: boolean;
}

export interface GitChangeItem {
  id: string;
  filePath: string;
  status: 'modified' | 'added' | 'deleted';
  summary: string;
  staged: boolean;
}

export interface ConnectorItem {
  id: string;
  name: string;
  description: string;
  category: ConnectorCategory;
  accessLevel: ConnectorAccessLevel;
  scopes: string[];
  connected: boolean;
  requiresApproval: boolean;
  kind: 'built_in' | 'custom_connector' | 'webhook' | 'mcp_server';
  endpointUrl?: string;
  lastSyncedAt?: string;
  sandboxOnly?: boolean;
  lastTestResult?: string;
}

export interface ApprovalQueueItem {
  id: string;
  kind: 'code_change' | 'connector_access' | 'publish_action';
  title: string;
  plainDescription: string;
  targetName: string;
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
  relatedId: string;
  blastRadius: 'draft_ui' | 'external_read' | 'external_write';
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
  reversible?: boolean;
}

export interface RestorePoint {
  id: string;
  label: string;
  timestamp: string;
  summary: string;
  sessionTitle: string;
  pinned?: boolean;
  changesList: string[];
  rescheduleEnabled: boolean;
  emailAlertsEnabled: boolean;
  darkHeaderEnabled: boolean;
}

export interface ProtectedArea {
  id: string;
  label: string;
  description: string;
  locked: boolean;
}

export interface DebugCheckItem {
  id: string;
  title: string;
  plainExplanation: string;
  where: string;
  status: 'pass' | 'warning' | 'error';
  technicalDetail: string;
  fixPrompt?: string;
  category?: 'ui' | 'forms' | 'security' | 'integrations' | 'mobile';
}

export interface ContextDocument {
  id: string;
  projectId: string;
  title: string;
  docType: 'call_notes' | 'brand_guide' | 'sop_policy' | 'client_brief';
  uploadedAt: string;
  excerpt: string;
  extractedRules: string[];
}

export interface BlueprintModule {
  id: string;
  category: 'Page or Screen' | 'Intake Form' | 'Background Automation' | 'Client Data Table';
  title: string;
  plainOutcome: string;
  status: 'built' | 'draft' | 'planned';
}

export interface ClientDataTable {
  id: string;
  name: string;
  plainDescription: string;
  columns: string[];
  rows: string[][];
}

export interface ClientDeliveryState {
  clientName: string;
  agencyBrandName: string;
  stagingUrl: string;
  liveUrl: string;
  isLivePublished: boolean;
  lastQaRunAt: string;
  qaSuitePassed: boolean;
  whiteLabelEnabled: boolean;
  clientFeedbackCommentsEnabled: boolean;
}

export interface PreviewState {
  rescheduleEnabled: boolean;
  emailAlertsEnabled: boolean;
  darkHeaderEnabled: boolean;
  simulateLoading: boolean;
  simulateError: boolean;
  previewingRestoreId?: string | null;
  previewSurfaceMode?: 'app' | 'form' | 'automation';
}

export interface UsageMetrics {
  monthlyBudgetUsd: number;
  usedUsd: number;
  agentRunsToday: number;
  agentRunsLimit: number;
  externalPublishCount: number;
}

export interface ProjectItem {
  id: string;
  name: string;
  businessType: string;
  solutionKind: SolutionKind;
  clientCompany: string;
  lastEdited: string;
  isEmptyStarter?: boolean;
  previewSubtitle: string;
}

export interface WorkspaceState {
  activeProjectId: string;
  activeSessionId: string;
  projects: ProjectItem[];
  sessions: SessionRecord[];
  messagesBySession: Record<string, ChatMessage[]>;
  reviews: ChangeReview[];
  connectors: ConnectorItem[];
  approvals: ApprovalQueueItem[];
  activities: ActivityEvent[];
  restorePoints: RestorePoint[];
  protectedAreas: ProtectedArea[];
  debugChecks: DebugCheckItem[];
  contextDocs: ContextDocument[];
  blueprintModules: BlueprintModule[];
  clientDataTables: ClientDataTable[];
  delivery: ClientDeliveryState;
  filesByProject: Record<string, ProjectFile[]>;
  gitChanges: GitChangeItem[];
  previewState: PreviewState;
  usage: UsageMetrics;
  businessContextNotes: string[];
}

export interface CommandPaletteItem {
  id: string;
  label: string;
  hint: string;
  group: 'Navigation' | 'Actions' | 'Connectors' | 'Projects';
  shortcut?: string;
}
