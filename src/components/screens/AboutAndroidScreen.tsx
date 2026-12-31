import React, { useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode, Info, ShieldCheck } from 'lucide-react';
import { ANDROID_PROJECT_FILES } from '../../data/androidProject';
import { SectionHeader, SettingCard } from '../ui/Controls';

interface AboutAndroidScreenProps {
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export const AboutAndroidScreen: React.FC<AboutAndroidScreenProps> = ({ onNotify }) => {
  const [selectedPath, setSelectedPath] = useState(ANDROID_PROJECT_FILES[0].path);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const selectedFile =
    ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) || ANDROID_PROJECT_FILES[0];

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      onNotify(`Copied ${selectedFile.path}`, 'success');
    } catch {
      onNotify('Could not copy to clipboard', 'error');
    }
  };

  const handleDownloadZip = async () => {
    setExporting(true);
    try {
      const zip = new JSZip();
      for (const file of ANDROID_PROJECT_FILES) {
        zip.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'KEYNOVA-Android-Project.zip';
      a.click();
      URL.revokeObjectURL(url);
      onNotify('Downloaded KEYNOVA-Android-Project.zip — open directly in Android Studio.', 'success');
    } catch {
      onNotify('Failed to package Android project ZIP.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="About KEYNOVA & Android Project"
        description="Complete native Kotlin InputMethodService source code, Gradle configuration, single-file WebView dashboard (assets/index.html), and setup documentation."
        action={
          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadZip}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Packaging ZIP…' : 'Download Android Project (.zip)'}
          </button>
        }
      />

      {/* Transparent Build Environment Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <strong>Honest Build Limitation:</strong> This web sandbox runs Node.js/Vite and does not include the Android SDK, JDK 17, or Gradle compiler, so a pre-compiled binary <code className="font-mono">.apk</code> cannot be generated directly inside the browser. Download the complete, real Android Studio project ZIP above and run <code className="font-mono">./gradlew assembleDebug</code> (or <code className="font-mono">assembleRelease</code>) locally to build your installable APK.
        </div>
      </div>

      {/* Identity Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Application Identity</div>
          <div className="mt-1.5 text-lg font-semibold text-zinc-900 dark:text-zinc-100">KEYNOVA</div>
          <div className="mt-0.5 text-xs tracking-wide text-violet-600 dark:text-violet-400">
            SMART • BEAUTIFUL • PERSONAL
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Native Architecture</div>
          <div className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Kotlin IME + Canvas View + WebView
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            DataStore · Room SQLite · API 26–34
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-5 dark:border-white/[0.08] dark:bg-[#131318]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Privacy Posture
          </div>
          <div className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Offline-First · No INTERNET by default
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Restricted JS bridge · Zero telemetry
          </div>
        </div>
      </div>

      {/* Interactive Project File Explorer & Code Viewer */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200/80 bg-white/85 p-3 dark:border-white/[0.08] dark:bg-[#131318] lg:col-span-4">
          <div className="mb-2 px-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Android Project Files ({ANDROID_PROJECT_FILES.length})
          </div>
          <div className="max-h-[480px] space-y-1 overflow-y-auto pr-1">
            {ANDROID_PROJECT_FILES.map((file) => {
              const active = file.path === selectedFile.path;
              const shortName = file.path.split('/').pop() || file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <FileCode className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-80" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs font-medium">{shortName}</div>
                    <div className={`truncate text-[10px] ${active ? 'text-violet-100' : 'text-zinc-400'}`}>
                      {file.path}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-950 dark:border-white/[0.08] lg:col-span-8">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-4 py-2.5">
            <div className="min-w-0">
              <div className="truncate font-mono text-xs font-medium text-zinc-100">{selectedFile.path}</div>
              <div className="truncate text-[11px] text-zinc-400">{selectedFile.description}</div>
            </div>
            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="max-h-[450px] overflow-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>

      {/* Quick Build Steps */}
      <SettingCard title="Build a Real APK for Free (GitHub Actions or Local Gradle)">
        <div className="mb-4 rounded-xl border border-violet-500/25 bg-violet-500/[0.06] p-4 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
          <div className="mb-1.5 font-semibold text-violet-700 dark:text-violet-300">
            Free Cloud Build via GitHub Actions (No PC or Android Studio Needed)
          </div>
          <ol className="list-decimal space-y-1 pl-4 text-zinc-700 dark:text-zinc-300">
            <li>Download <code className="font-mono">KEYNOVA-Android-Project.zip</code> above and unzip it.</li>
            <li>Create a free GitHub repository and upload all extracted files (including <code className="font-mono">.github/workflows/build-apk.yml</code>).</li>
            <li>Open the <strong>Actions</strong> tab → <strong>Build KEYNOVA Android APK</strong> → click <strong>Run workflow</strong>.</li>
            <li>After ~2–4 minutes, download <strong>KEYNOVA-debug-apk</strong> from <strong>Artifacts</strong> and install <code className="font-mono">app-debug.apk</code> on your phone.</li>
          </ol>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 dark:border-white/[0.08] dark:bg-zinc-950/70">
            <div className="mb-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">Debug APK (Local)</div>
            <code className="font-mono text-xs text-violet-600 dark:text-violet-400">gradle assembleDebug</code>
            <p className="mt-1 text-[11px] text-zinc-500">Outputs app/build/outputs/apk/debug/app-debug.apk</p>
          </div>
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 dark:border-white/[0.08] dark:bg-zinc-950/70">
            <div className="mb-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100">Signed Release APK (Local)</div>
            <code className="font-mono text-xs text-violet-600 dark:text-violet-400">gradle assembleRelease</code>
            <p className="mt-1 text-[11px] text-zinc-500">Reads keystore credentials strictly from environment variables</p>
          </div>
        </div>
      </SettingCard>
    </div>
  );
};
