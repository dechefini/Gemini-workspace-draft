import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Link2,
  Plus,
  Search,
  Server,
  ShieldAlert,
  Webhook,
  X,
} from 'lucide-react';
import type {
  ConnectorAccessLevel,
  ConnectorCategory,
  ConnectorItem,
} from '../types/workspace';
import {
  formatAccessLevel,
  type CustomIntegrationInput,
} from '../utils/workspaceLogic';

interface ConnectorsModalProps {
  isOpen: boolean;
  connectors: ConnectorItem[];
  onClose: () => void;
  onApproveConnector: (connectorId: string) => void;
  onDisconnectConnector: (connectorId: string) => void;
  onAddCustomIntegration: (input: CustomIntegrationInput) => string | null;
  onTestConnector: (connectorId: string) => void;
  onToggleSandbox: (connectorId: string) => void;
}

type CategoryFilter = 'all' | ConnectorCategory;

export function ConnectorsModal({
  isOpen,
  connectors,
  onClose,
  onApproveConnector,
  onDisconnectConnector,
  onAddCustomIntegration,
  onTestConnector,
  onToggleSandbox,
}: ConnectorsModalProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [pendingConsentId, setPendingConsentId] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState<
    null | 'custom_connector' | 'webhook' | 'mcp_server'
  >(null);

  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customAccess, setCustomAccess] = useState<ConnectorAccessLevel>('read');
  const [approveCustomNow, setApproveCustomNow] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const filtered = connectors.filter((c) => {
    const matchesCat = category === 'all' || c.category === category;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const pendingConnector = pendingConsentId
    ? connectors.find((c) => c.id === pendingConsentId)
    : null;

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMode) return;
    const err = onAddCustomIntegration({
      name: customName,
      description: customDesc,
      kind: customMode,
      accessLevel: customAccess,
      endpointUrl: customUrl,
      approvedNow: approveCustomNow,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setCustomMode(null);
    setCustomName('');
    setCustomDesc('');
    setCustomUrl('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Connectors and Integrations"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl max-h-[88vh] rounded-[10px] border border-slate-200 dark:border-[#2A2E3C] bg-white dark:bg-[#13151B] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232630] flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Connectors & Integrations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Every tool shows whether it has read-only or write access. Nothing connects without your explicit approval.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close connectors"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1D202B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Strip */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-[#232630] bg-slate-50/70 dark:bg-[#101218] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'All'],
                ['productivity', 'Workspace & Chat'],
                ['engineering', 'Code & Tasks'],
                ['crm_commerce', 'CRM & Billing'],
                ['custom', 'Custom'],
              ] as [CategoryFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCategory(id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  category === id
                    ? 'bg-[#7C5CFF] text-white'
                    : 'bg-white dark:bg-[#181B24] border border-slate-200 dark:border-[#262A34] text-slate-600 dark:text-slate-300 hover:border-[#7C5CFF]/50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter integrations..."
              aria-label="Filter integrations"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#161922] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
            />
          </div>
        </div>

        {/* Custom Integration Builders */}
        <div className="px-5 py-2.5 border-b border-slate-200 dark:border-[#232630] flex flex-wrap items-center gap-2 bg-white dark:bg-[#13151B]">
          <button
            type="button"
            onClick={() => {
              setCustomMode('custom_connector');
              setFormError(null);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] hover:border-[#7C5CFF] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Add custom connector</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomMode('webhook');
              setFormError(null);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] hover:border-[#7C5CFF] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <Webhook className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Add webhook</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomMode('mcp_server');
              setFormError(null);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] hover:border-[#7C5CFF] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <Server className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Add MCP server</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Custom Integration Form */}
          {customMode && (
            <form
              onSubmit={handleSaveCustom}
              className="rounded-[10px] border border-[#7C5CFF]/45 bg-[#7C5CFF]/6 dark:bg-[#191C26] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {customMode === 'webhook'
                    ? 'Add outbound webhook'
                    : customMode === 'mcp_server'
                      ? 'Add MCP server'
                      : 'Add custom connector'}
                </h3>
                <button
                  type="button"
                  onClick={() => setCustomMode(null)}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <div className="p-2.5 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-conn-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Name
                  </label>
                  <input
                    id="custom-conn-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={
                      customMode === 'mcp_server'
                        ? 'e.g. Warehouse Inventory MCP'
                        : 'e.g. Booking Alert Webhook'
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="custom-conn-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Endpoint URL or MCP address
                  </label>
                  <input
                    id="custom-conn-url"
                    type="text"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder={
                      customMode === 'mcp_server'
                        ? 'mcp://inventory.internal:4000'
                        : 'https://hooks.example.com/booking'
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-conn-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    What it does (plain English)
                  </label>
                  <input
                    id="custom-conn-desc"
                    type="text"
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                    placeholder="Optional short description..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="custom-conn-access" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Access level
                  </label>
                  <select
                    id="custom-conn-access"
                    value={customAccess}
                    onChange={(e) => setCustomAccess(e.target.value as ConnectorAccessLevel)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="read">Read-only</option>
                    <option value="write">Write access</option>
                    <option value="read_write">Read & write</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={approveCustomNow}
                    onChange={(e) => setApproveCustomNow(e.target.checked)}
                    className="accent-[#7C5CFF]"
                  />
                  <span>Approve connection immediately (otherwise add to Approval Queue)</span>
                </label>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium"
                >
                  Save integration
                </button>
              </div>
            </form>
          )}

          {/* Explicit Approval Prompt when Connecting a Tool */}
          {pendingConnector && (
            <div
              role="region"
              aria-label={`Approve access for ${pendingConnector.name}`}
              className="rounded-[10px] border border-[#7C5CFF] bg-[#7C5CFF]/8 dark:bg-[#1A1D29] p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#7C5CFF] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Approve {pendingConnector.name} access?
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Access level: <strong>{formatAccessLevel(pendingConnector.accessLevel)}</strong>
                  </p>
                  <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-300 space-y-0.5 pt-1">
                    {pendingConnector.scopes.map((scope) => (
                      <li key={scope}>{scope}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingConsentId(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2F3443] text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApproveConnector(pendingConnector.id);
                    setPendingConsentId(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve connection</span>
                </button>
              </div>
            </div>
          )}

          {/* Connectors Grid */}
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No connectors match “{search}”.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((conn) => (
                <div
                  key={conn.id}
                  className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {conn.name}
                      </h3>
                      <span
                        className={`text-[11px] font-medium ${
                          conn.accessLevel === 'read'
                            ? 'text-slate-500 dark:text-slate-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {formatAccessLevel(conn.accessLevel)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {conn.description}
                    </p>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                      Needs: {conn.scopes[0]}
                    </div>

                    {conn.lastTestResult && (
                      <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-700 dark:text-emerald-300">
                        {conn.lastTestResult}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-[#232734]">
                    {conn.connected ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>{conn.lastSyncedAt || 'Connected'}</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onTestConnector(conn.id)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2D3242] hover:border-[#7C5CFF] text-xs text-slate-700 dark:text-slate-200 transition-colors"
                            >
                              Test
                            </button>
                            <button
                              type="button"
                              onClick={() => onDisconnectConnector(conn.id)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2D3242] text-xs text-slate-600 dark:text-slate-300 hover:text-red-500 hover:border-red-500/40 transition-colors"
                            >
                              Disconnect
                            </button>
                          </div>
                        </div>
                        {conn.accessLevel !== 'read' && (
                          <label className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!conn.sandboxOnly}
                              onChange={() => onToggleSandbox(conn.id)}
                              className="accent-[#7C5CFF]"
                            />
                            <span>Dry-run sandbox only (simulate writes, send nothing)</span>
                          </label>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="text-[11px] text-slate-400">
                          Requires approval
                        </span>
                        <button
                          type="button"
                          onClick={() => setPendingConsentId(conn.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#7C5CFF]/12 hover:bg-[#7C5CFF] text-[#6344E5] dark:text-[#C0B2FF] hover:text-white text-xs font-medium transition-colors flex items-center gap-1.5"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Connect</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
