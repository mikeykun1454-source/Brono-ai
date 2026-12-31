import React, { useState } from 'react';
import JSZip from 'jszip';
import { Copy, Download, FileCode2 } from 'lucide-react';
import { BORNO_ANDROID_FILES } from '../../data/bornoAndroidProject';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface AndroidExportScreenProps {
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const AndroidExportScreen: React.FC<AndroidExportScreenProps> = ({ onNotify }) => {
  const [selectedPath, setSelectedPath] = useState(BORNO_ANDROID_FILES[0]?.path || '');
  const [downloading, setDownloading] = useState(false);

  const selectedFile =
    BORNO_ANDROID_FILES.find((f) => f.path === selectedPath) || BORNO_ANDROID_FILES[0];

  const downloadZip = async () => {
    setDownloading(true);
    try {
      const zip = new JSZip();
      for (const file of BORNO_ANDROID_FILES) {
        zip.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'BORNO-AI-Android-Project.zip';
      a.click();
      URL.revokeObjectURL(url);
      onNotify(
        'Downloaded BORNO-AI-Android-Project.zip — upload without unzipping to GitHub Actions or open in Android Studio.',
        'success'
      );
    } catch {
      onNotify('Failed to generate ZIP archive.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const copyCode = () => {
    if (!selectedFile) return;
    navigator.clipboard?.writeText(selectedFile.content).catch(() => undefined);
    onNotify(`Copied ${selectedFile.path}`, 'success');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Real Android Kotlin APK Project"
        description="Complete modular Android Studio project (package com.bornoai.keyboard) with InputMethodService, Trie + phonetic engine, Room SQLite, DataStore, Gboard-level Canvas renderer, Firebase AI Logic Gemini integration, and auto-detecting GitHub Actions workflow."
        action={
          <button
            type="button"
            disabled={downloading}
            onClick={() => void downloadZip()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            {downloading ? 'Packaging ZIP…' : 'Download Android Project (.zip)'}
          </button>
        }
      />

      <div className="rounded-2xl border border-blue-500/25 bg-blue-500/[0.06] p-4 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
        <div className="mb-1.5 font-semibold text-blue-700 dark:text-blue-300">
          Build a Real APK for Free on GitHub Actions (No PC Needed)
        </div>
        <ol className="list-decimal space-y-1 pl-4 text-zinc-700 dark:text-zinc-300">
          <li>
            Tap <strong>Download Android Project (.zip)</strong> above. Do <strong>not</strong> unzip{' '}
            <span className="font-mono">BORNO-AI-Android-Project.zip</span>.
          </li>
          <li>
            Create a GitHub repo (e.g. <span className="font-mono">borno-ai-keyboard</span>) and add{' '}
            <span className="font-mono">.github/workflows/build-apk.yml</span> (included inside the ZIP). Our workflow accepts <strong>any</strong> <span className="font-mono">*.zip</span> name (even if Chrome adds <span className="font-mono">(1)</span>!).
          </li>
          <li>
            Open <strong>Actions</strong> → wait ~2–3 minutes for the green checkmark (✓).
          </li>
          <li>
            Scroll down to <strong>Artifacts</strong> → download <span className="font-mono">BORNO-AI-debug-apk</span> → unzip <strong>that</strong> file → install <span className="font-mono">app-debug.apk</span>.
          </li>
        </ol>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <SettingCard className="lg:col-span-4" title={`Project Files (${BORNO_ANDROID_FILES.length})`}>
          <div className="max-h-[480px] space-y-1 overflow-y-auto pr-1">
            {BORNO_ANDROID_FILES.map((file) => {
              const active = file.path === selectedFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600/15 text-blue-600 dark:text-blue-400 font-medium'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <FileCode2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-mono">{file.path}</span>
                </button>
              );
            })}
          </div>
        </SettingCard>

        <SettingCard className="lg:col-span-8">
          {selectedFile && (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {selectedFile.path}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedFile.description}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-white/15 dark:text-zinc-200 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
              <pre className="max-h-[430px] overflow-auto rounded-xl border border-zinc-200 bg-zinc-950 p-4 font-mono text-[11.5px] leading-relaxed text-zinc-100 dark:border-white/10">
                <code>{selectedFile.content}</code>
              </pre>
            </>
          )}
        </SettingCard>
      </div>
    </div>
  );
};
