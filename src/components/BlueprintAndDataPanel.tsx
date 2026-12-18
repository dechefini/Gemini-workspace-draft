import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileText,
  Layers,
  MessageSquare,
  Plus,
  Sparkles,
  Upload,
} from 'lucide-react';
import type {
  BlueprintModule,
  ClientDataTable,
  ContextDocument,
} from '../types/workspace';
import type { AddContextDocInput } from '../utils/workspaceLogic';

interface BlueprintAndDataPanelProps {
  projectId: string;
  projectName: string;
  docs: ContextDocument[];
  modules: BlueprintModule[];
  tables: ClientDataTable[];
  onAddContextDoc: (input: AddContextDocInput) => string | null;
  onBuildFromBlueprint: (summaryPrompt: string) => void;
}

const SAMPLE_BRIEF_PRESET = {
  title: 'Client Onboarding Call — Harborview.txt',
  docType: 'call_notes' as const,
  rawContent:
    'Client needs a clean intake form for new patients to upload insurance cards, plus an automated email reminder 24 hours ahead and a HubSpot contact sync.',
};

export function BlueprintAndDataPanel({
  projectId,
  projectName,
  docs,
  modules,
  tables,
  onAddContextDoc,
  onBuildFromBlueprint,
}: BlueprintAndDataPanelProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<ContextDocument['docType']>('client_brief');
  const [rawContent, setRawContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [activeTableId, setActiveTableId] = useState(tables[0]?.id || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const projectDocs = docs.filter((d) => d.projectId === projectId);
  const activeTable = tables.find((t) => t.id === activeTableId) || tables[0];

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onAddContextDoc({ title, docType, rawContent });
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setTitle('');
    setRawContent('');
    setComposerOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTitle(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawContent(
        text.trim() ||
          `Uploaded ${file.name}. Build a client-ready intake form, confirmation screen, and automated email alert.`
      );
    };
    reader.readAsText(file);
  };

  const docTypeLabel = (kind: ContextDocument['docType']) => {
    if (kind === 'call_notes') return 'Call notes';
    if (kind === 'brand_guide') return 'Brand guide';
    if (kind === 'sop_policy') return 'Policy & SOP';
    return 'Client brief';
  };

  return (
    <div className="h-full overflow-y-auto p-4 lg:p-5 space-y-6 bg-white dark:bg-[#0F1016]">
      {/* Auto-Blueprint Overview Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Context Docs & Auto-Blueprint
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Drop client notes or briefs—LoadStone turns them into screens, forms, automations, and data tables automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onBuildFromBlueprint(
              `Build and update the remaining draft items in the ${projectName} blueprint from our client context docs`
            )
          }
          className="px-3 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Build from brief</span>
        </button>
      </div>

      {/* Section 1: Client Context Documents */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Client context documents ({projectDocs.length})</span>
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTitle(SAMPLE_BRIEF_PRESET.title);
                setDocType(SAMPLE_BRIEF_PRESET.docType);
                setRawContent(SAMPLE_BRIEF_PRESET.rawContent);
                setError(null);
                setComposerOpen(true);
              }}
              className="text-[11px] font-medium text-[#7C5CFF] hover:underline whitespace-nowrap"
            >
              Load sample notes
            </button>
            <button
              type="button"
              onClick={() => {
                setComposerOpen((v) => !v);
                setError(null);
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2B3040] hover:border-[#7C5CFF]/60 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3 h-3" />
              <span>Add context doc</span>
            </button>
          </div>
        </div>

        {composerOpen && (
          <form
            onSubmit={handleSaveDoc}
            className="rounded-[10px] border border-[#7C5CFF]/45 bg-[#7C5CFF]/6 dark:bg-[#181B25] p-3.5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Add client brief, transcript, or SOP
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                  aria-label="Upload text document"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2E3342] bg-white dark:bg-[#13151B] text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1"
                >
                  <Upload className="w-3 h-3 text-[#7C5CFF]" />
                  <span>Upload file</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label htmlFor="doc-title-input" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Document title
                </label>
                <input
                  id="doc-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Client Discovery Notes.txt"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
                />
              </div>
              <div>
                <label htmlFor="doc-type-select" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Document type
                </label>
                <select
                  id="doc-type-select"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as ContextDocument['docType'])}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
                >
                  <option value="client_brief">Client brief</option>
                  <option value="call_notes">Call notes</option>
                  <option value="sop_policy">Policy & SOP</option>
                  <option value="brand_guide">Brand guide</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="doc-content-input" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                Paste notes, requirements, or scope
              </label>
              <textarea
                id="doc-content-input"
                rows={3}
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                placeholder="Paste messy meeting notes or client emails here. LoadStone will turn them into clear screens and rules..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2D3242] text-xs text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium"
              >
                Extract rules & update blueprint
              </button>
            </div>
          </form>
        )}

        {projectDocs.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-slate-300 dark:border-[#2C3140] p-4 text-center space-y-1.5">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              No client documents uploaded for this project yet
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Add discovery call notes or a scope doc above and LoadStone will design the solution plan automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {projectDocs.map((doc) => (
              <article
                key={doc.id}
                className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50/70 dark:bg-[#171A23] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {doc.title}
                    </h4>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {docTypeLabel(doc.docType)} · {doc.uploadedAt}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {doc.excerpt}
                </p>
                <div className="space-y-1 pt-0.5">
                  <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    Rules extracted automatically:
                  </div>
                  <ul className="space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {doc.extractedRules.map((rule) => (
                      <li key={rule}>· {rule}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Auto-Generated Solution Blueprint */}
      <section className="space-y-2.5">
        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Auto-generated solution plan</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Built automatically from your chat and docs—no wireframes or technical specs needed.
          </p>
        </div>

        <div className="space-y-2">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23] p-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{mod.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      mod.status === 'built'
                        ? 'font-medium text-emerald-600 dark:text-emerald-400'
                        : 'font-medium text-[#6344E5] dark:text-[#B3A1FF]'
                    }
                  >
                    {mod.status === 'built'
                      ? 'Built in preview'
                      : mod.status === 'draft'
                        ? 'Draft ready'
                        : 'Planned'}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  {mod.title}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {mod.plainOutcome}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onBuildFromBlueprint(`Adjust "${mod.title}": `)
                }
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2D3242] hover:border-[#7C5CFF]/60 text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                <MessageSquare className="w-3 h-3" />
                <span>Ask to adjust</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Plain-English Client Data Tables */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#7C5CFF]" />
              <span>Client data tables (hosted automatically)</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Managed database created for your client—inspect records without writing SQL.
            </p>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#1B1E27] border border-slate-200 dark:border-[#262A34]">
            {tables.map((tbl) => (
              <button
                key={tbl.id}
                type="button"
                onClick={() => setActiveTableId(tbl.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                  activeTable?.id === tbl.id
                    ? 'bg-white dark:bg-[#272B38] text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tbl.name}
              </button>
            ))}
          </div>
        </div>

        {activeTable && (
          <div className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23] overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-200 dark:border-[#232734] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{activeTable.plainDescription}</span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                <span>Isolated & backed up</span>
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#232734] bg-slate-50/70 dark:bg-[#13151B]">
                    {activeTable.columns.map((col) => (
                      <th
                        key={col}
                        className="px-3 py-2 font-medium text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#232734] tabular-nums">
                  {activeTable.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3 py-2 text-slate-700 dark:text-slate-200 whitespace-nowrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
