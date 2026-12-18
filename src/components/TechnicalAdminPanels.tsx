import React, { useState } from 'react';
import {
  CheckSquare,
  FileCode2,
  FolderOpen,
  GitBranch,
  Play,
  Square,
  Terminal as TerminalIcon,
  X,
} from 'lucide-react';
import type { GitChangeItem, ProjectFile } from '../types/workspace';

interface FilesEditorPanelProps {
  files: ProjectFile[];
  onUpdateFileContent: (path: string, content: string) => void;
}

export function FilesEditorPanel({ files, onUpdateFileContent }: FilesEditorPanelProps) {
  const [openPaths, setOpenPaths] = useState<string[]>(() =>
    files.slice(0, 2).map((f) => f.path)
  );
  const [activePath, setActivePath] = useState<string>(files[0]?.path || '');

  if (files.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center">
        <div className="max-w-xs space-y-1.5">
          <FolderOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            No files in this draft yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ask LoadStone to build your first screen and the generated code files will appear here.
          </p>
        </div>
      </div>
    );
  }

  const currentFile =
    files.find((f) => f.path === activePath) || files[0];

  const handleOpenFile = (path: string) => {
    if (!openPaths.includes(path)) {
      setOpenPaths((prev) => [...prev, path]);
    }
    setActivePath(path);
  };

  const handleCloseTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = openPaths.filter((p) => p !== path);
    setOpenPaths(remaining);
    if (activePath === path && remaining.length > 0) {
      setActivePath(remaining[0]);
    }
  };

  const lines = currentFile.content.split('\n');

  return (
    <div className="h-full flex flex-col sm:flex-row bg-white dark:bg-[#111318]">
      {/* File Tree */}
      <div className="w-full sm:w-52 shrink-0 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-[#232630] bg-slate-50 dark:bg-[#0E1015] p-2.5 overflow-y-auto">
        <div className="px-2 pb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Project files
        </div>
        <div className="space-y-0.5">
          {files.map((file) => {
            const active = file.path === currentFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => handleOpenFile(file.path)}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-[#7C5CFF]/15 text-[#6344E5] dark:text-[#C0B2FF] font-medium'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#191C24]'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  <span className="truncate font-mono text-[11px]">{file.name}</span>
                </span>
                {file.modified && (
                  <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 shrink-0">
                    M
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabbed Monaco-style Editor */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-9 border-b border-slate-200 dark:border-[#232630] bg-slate-100/70 dark:bg-[#13161D] flex items-center overflow-x-auto">
          {(openPaths.length > 0 ? openPaths : [currentFile.path]).map((path) => {
            const f = files.find((item) => item.path === path);
            if (!f) return null;
            const active = f.path === currentFile.path;
            return (
              <div
                key={f.path}
                className={`h-full flex items-center border-r border-slate-200 dark:border-[#232630] ${
                  active
                    ? 'bg-white dark:bg-[#111318] text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActivePath(f.path)}
                  className="px-3 h-full text-xs font-mono flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{f.name}</span>
                </button>
                {openPaths.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(f.path, e)}
                    aria-label={`Close ${f.name}`}
                    className="pr-2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-3 py-1.5 border-b border-slate-200 dark:border-[#1E212B] text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span>{currentFile.path}</span>
          <span>{currentFile.language.toUpperCase()} · UTF-8</span>
        </div>

        <div className="flex-1 overflow-auto flex font-mono text-xs leading-6 bg-[#FAFAFC] dark:bg-[#0E1015]">
          {/* Line Numbers */}
          <div
            aria-hidden="true"
            className="py-3 px-3 text-right select-none text-slate-400 dark:text-slate-600 border-r border-slate-200 dark:border-[#1E212B] tabular-nums"
          >
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          {/* Editable Code Surface */}
          <textarea
            aria-label={`Code editor for ${currentFile.name}`}
            value={currentFile.content}
            onChange={(e) => onUpdateFileContent(currentFile.path, e.target.value)}
            spellCheck={false}
            className="flex-1 p-3 bg-transparent text-slate-800 dark:text-[#D5D9E4] focus:outline-none resize-none font-mono text-xs leading-6 whitespace-pre overflow-x-auto"
          />
        </div>
      </div>
    </div>
  );
}

interface TerminalPanelProps {
  history: string[];
  onRunCommand: (cmd: string) => void;
}

export function TerminalPanel({ history, onRunCommand }: TerminalPanelProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onRunCommand(input);
    setInput('');
  };

  return (
    <div className="h-full flex flex-col bg-[#101218] text-slate-200 font-mono text-xs">
      <div className="px-3 py-2 border-b border-[#232632] flex items-center justify-between gap-2 bg-[#141720]">
        <div className="flex items-center gap-2 text-slate-300">
          <TerminalIcon className="w-3.5 h-3.5 text-[#9F87FF]" />
          <span>Workspace shell</span>
        </div>
        <div className="flex items-center gap-1.5">
          {['npm test', 'git status', 'help'].map((quickCmd) => (
            <button
              key={quickCmd}
              type="button"
              onClick={() => onRunCommand(quickCmd)}
              className="px-2 py-1 rounded bg-[#1E2230] hover:bg-[#2A2F42] text-[11px] text-slate-300 transition-colors flex items-center gap-1"
            >
              <Play className="w-2.5 h-2.5 text-[#9F87FF]" />
              <span>{quickCmd}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-1 leading-relaxed">
        {history.map((line, i) => (
          <div
            key={i}
            className={
              line.startsWith('$ ')
                ? 'text-[#B5A4FF] font-medium pt-1'
                : line.includes('✓')
                  ? 'text-emerald-400'
                  : 'text-slate-300'
            }
          >
            {line}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="px-3.5 py-2.5 border-t border-[#232632] flex items-center gap-2 bg-[#141720]"
      >
        <span className="text-[#9F87FF]">$</span>
        <label htmlFor="workspace-terminal-input" className="sr-only">
          Terminal command
        </label>
        <input
          id="workspace-terminal-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a command (try npm test, git status, help)..."
          className="flex-1 bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
      </form>
    </div>
  );
}

interface GitPanelProps {
  changes: GitChangeItem[];
  onToggleStage: (id: string) => void;
  onCommitDraft: (message: string) => void;
}

export function GitPanel({ changes, onToggleStage, onCommitDraft }: GitPanelProps) {
  const [commitMessage, setCommitMessage] = useState('Add self-serve reschedule button');

  const stagedCount = changes.filter((c) => c.staged).length;

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4 bg-white dark:bg-[#13151B]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#7C5CFF]" />
          <span className="font-mono text-xs font-medium text-slate-900 dark:text-white">
            draft/client-reschedule
          </span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Local only · Nothing pushed
        </span>
      </div>

      <div className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50 dark:bg-[#171A23] p-3 space-y-2.5">
        <label
          htmlFor="git-commit-msg"
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Save local checkpoint
        </label>
        <input
          id="git-commit-msg"
          type="text"
          value={commitMessage}
          onChange={(e) => setCommitMessage(e.target.value)}
          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-white dark:bg-[#111319] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
        />
        <button
          type="button"
          disabled={!commitMessage.trim() || stagedCount === 0}
          onClick={() => {
            onCommitDraft(commitMessage);
            setCommitMessage('');
          }}
          className="px-3.5 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] disabled:opacity-40 text-white text-xs font-medium transition-colors"
        >
          Commit staged ({stagedCount})
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          Changed files ({changes.length})
        </div>
        {changes.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            Working tree clean.
          </p>
        ) : (
          changes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleStage(item.id)}
              className="w-full text-left p-3 rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23] hover:border-[#7C5CFF]/50 transition-colors flex items-start gap-2.5"
            >
              {item.staged ? (
                <CheckSquare className="w-4 h-4 text-[#7C5CFF] shrink-0 mt-0.5" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-900 dark:text-white truncate">
                    {item.filePath}
                  </span>
                  <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 shrink-0">
                    {item.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.summary}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
