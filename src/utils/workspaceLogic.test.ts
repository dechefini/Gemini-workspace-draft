import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addContextDocumentAndGenerateBlueprint,
  addCustomIntegration,
  approveConnector,
  approveReviewChange,
  clampPaneWidth,
  disconnectConnector,
  evaluateTerminalCommand,
  filterCommandItems,
  previewRestoreSnapshot,
  publishToClientLive,
  requestReviewChanges,
  resolveDebugIssue,
  restoreToPoint,
  runAutopilotQaSuite,
  testConnectorHealth,
  toggleGitStage,
  toggleProtectedArea,
  triggerSimulatedDebugIssue,
  undoReviewChange,
} from './workspaceLogic';
import { createInitialWorkspaceState } from '../data/mockWorkspaceData';

test('approveReviewChange enables reschedule preview and updates approval queue without publishing externally', () => {
  const initial = createInitialWorkspaceState();
  const pendingReview = initial.reviews.find((r) => r.featureKey === 'reschedule');
  assert.ok(pendingReview);
  assert.equal(initial.previewState.rescheduleEnabled, false);

  const afterApprove = approveReviewChange(initial, pendingReview.id);
  assert.equal(afterApprove.previewState.rescheduleEnabled, true);
  assert.equal(
    afterApprove.reviews.find((r) => r.id === pendingReview.id)?.status,
    'approved'
  );
  assert.equal(afterApprove.usage.externalPublishCount, 0);
  assert.ok(afterApprove.restorePoints.length > initial.restorePoints.length);
});

test('undoReviewChange reverts reschedule preview and restores pending approval', () => {
  const initial = createInitialWorkspaceState();
  const pendingReview = initial.reviews.find((r) => r.featureKey === 'reschedule')!;
  const approved = approveReviewChange(initial, pendingReview.id);
  assert.equal(approved.previewState.rescheduleEnabled, true);

  const undone = undoReviewChange(approved, pendingReview.id);
  assert.equal(undone.previewState.rescheduleEnabled, false);
  assert.equal(
    undone.reviews.find((r) => r.id === pendingReview.id)?.status,
    'undone'
  );
});

test('requestReviewChanges records revision feedback and appends colleague response', () => {
  const initial = createInitialWorkspaceState();
  const pendingReview = initial.reviews[0];
  const beforeCount = initial.messagesBySession[initial.activeSessionId].length;

  const updated = requestReviewChanges(initial, pendingReview.id, 'Make the button purple');
  const updatedReview = updated.reviews.find((r) => r.id === pendingReview.id);
  assert.equal(updatedReview?.status, 'changes_requested');
  assert.equal(updatedReview?.revisionNote, 'Make the button purple');
  assert.equal(updated.messagesBySession[updated.activeSessionId].length, beforeCount + 2);
});

test('approveConnector and disconnectConnector respect explicit approval flow', () => {
  const initial = createInitialWorkspaceState();
  const gcal = initial.connectors.find((c) => c.id === 'conn-gcal')!;
  assert.equal(gcal.connected, false);

  const connectedState = approveConnector(initial, gcal.id);
  assert.equal(connectedState.connectors.find((c) => c.id === gcal.id)?.connected, true);

  const disconnectedState = disconnectConnector(connectedState, gcal.id);
  assert.equal(disconnectedState.connectors.find((c) => c.id === gcal.id)?.connected, false);
});

test('addCustomIntegration validates input and adds custom MCP server safely', () => {
  const initial = createInitialWorkspaceState();
  const invalid = addCustomIntegration(initial, {
    name: '',
    description: 'Test',
    kind: 'mcp_server',
    accessLevel: 'read',
    endpointUrl: 'invalid-url',
    approvedNow: false,
  });
  assert.ok(invalid.error);

  const valid = addCustomIntegration(initial, {
    name: 'Warehouse Inventory MCP',
    description: 'Checks live stock counts',
    kind: 'mcp_server',
    accessLevel: 'read',
    endpointUrl: 'mcp://inventory.internal:4000',
    approvedNow: false,
  });
  assert.equal(valid.error, null);
  assert.equal(valid.nextState.connectors[0].name, 'Warehouse Inventory MCP');
  assert.equal(valid.nextState.connectors[0].connected, false);
  assert.ok(valid.nextState.approvals.some((a) => a.targetName === 'Warehouse Inventory MCP'));
});

test('restoreToPoint reverts preview flags to selected snapshot', () => {
  const initial = createInitialWorkspaceState();
  const approved = approveReviewChange(initial, initial.reviews[0].id);
  assert.equal(approved.previewState.rescheduleEnabled, true);

  const baselinePoint = initial.restorePoints[initial.restorePoints.length - 1];
  const restored = restoreToPoint(approved, baselinePoint.id);
  assert.equal(restored.previewState.rescheduleEnabled, baselinePoint.rescheduleEnabled);
});

test('filterCommandItems, clampPaneWidth, toggleGitStage, and evaluateTerminalCommand work cleanly', () => {
  assert.equal(clampPaneWidth(100, 220, 400), 220);
  assert.equal(clampPaneWidth(500, 220, 400), 400);
  assert.equal(clampPaneWidth(300, 220, 400), 300);

  const items = [
    { id: '1', label: 'Open Preview', hint: 'View live app', group: 'Navigation' as const },
    { id: '2', label: 'Connect Stripe', hint: 'Payments integration', group: 'Connectors' as const },
  ];
  assert.equal(filterCommandItems(items, 'stripe').length, 1);

  const initial = createInitialWorkspaceState();
  const toggled = toggleGitStage(initial.gitChanges, initial.gitChanges[0].id);
  assert.equal(toggled[0].staged, !initial.gitChanges[0].staged);

  const term = evaluateTerminalCommand('npm test', initial);
  assert.ok(term.lines.some((l) => l.includes('vitest run')));
});

test('toggleProtectedArea, previewRestoreSnapshot, testConnectorHealth, and debug issue resolution work cleanly', () => {
  const initial = createInitialWorkspaceState();
  const billingLock = initial.protectedAreas[0];
  const unlocked = toggleProtectedArea(initial, billingLock.id);
  assert.equal(unlocked.protectedAreas[0].locked, !billingLock.locked);

  const approved = approveReviewChange(initial, initial.reviews[0].id);
  assert.equal(approved.previewState.rescheduleEnabled, true);

  const baseId = initial.restorePoints[0].id;
  const snap = previewRestoreSnapshot(approved, baseId);
  assert.equal(snap.previewState.previewingRestoreId, baseId);
  assert.equal(snap.previewState.rescheduleEnabled, false);

  const tested = testConnectorHealth(initial, 'conn-drive');
  assert.ok(tested.connectors.find((c) => c.id === 'conn-drive')?.lastTestResult?.includes('Read-only check passed'));

  const withIssue = triggerSimulatedDebugIssue(initial);
  assert.equal(withIssue.debugChecks[0].status, 'error');
  const resolved = resolveDebugIssue(withIssue, withIssue.debugChecks[0].id);
  assert.equal(resolved.debugChecks[0].status, 'pass');
});

test('addContextDocumentAndGenerateBlueprint, runAutopilotQaSuite, and publishToClientLive gate production releases safely', () => {
  const initial = createInitialWorkspaceState();

  const addedDoc = addContextDocumentAndGenerateBlueprint(initial, {
    title: 'Client Intake Form Notes.txt',
    docType: 'client_brief',
    rawContent: 'Build an onboarding intake form and email reminder automation for new leads.',
  });
  assert.equal(addedDoc.error, null);
  assert.ok(addedDoc.newModuleCount >= 1);
  assert.ok(addedDoc.nextState.contextDocs.length > initial.contextDocs.length);
  assert.ok(addedDoc.nextState.blueprintModules.length > initial.blueprintModules.length);

  // Blocked while pending approval exists
  const blockedPublish = publishToClientLive(addedDoc.nextState);
  assert.equal(blockedPublish.ok, false);
  assert.ok(blockedPublish.reason?.includes('waiting change'));

  // Approve pending review, still blocked until Autopilot QA passes
  const approved = approveReviewChange(addedDoc.nextState, initial.reviews[0].id);
  const blockedNoQa = publishToClientLive(approved);
  assert.equal(blockedNoQa.ok, false);
  assert.ok(blockedNoQa.reason?.includes('Autopilot QA'));

  // Run Autopilot QA -> then publish succeeds cleanly
  const qaPassed = runAutopilotQaSuite(approved);
  assert.equal(qaPassed.delivery.qaSuitePassed, true);
  const published = publishToClientLive(qaPassed);
  assert.equal(published.ok, true);
  assert.equal(published.nextState.delivery.isLivePublished, true);
  assert.equal(published.nextState.usage.externalPublishCount, 1);
});

