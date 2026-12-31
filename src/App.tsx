import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  Download,
  Home,
  Keyboard,
  Languages,
  Menu,
  Moon,
  Palette,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Sun,
  Wand2,
  X,
} from 'lucide-react';
import { BornoScreen, BornoState, KeyboardTheme } from './types/borno';
import { BORNO_THEMES } from './data/bornoThemes';
import { loadBornoState, saveBornoState } from './engine/bornoStorage';
import { recordSelectionPreference } from './engine/learningEngine';
import { checkAiHealth } from './engine/aiClient';
import { HomeScreen } from './components/borno/HomeScreen';
import { PreviewScreen } from './components/borno/PreviewScreen';
import { ThemeGalleryScreen } from './components/borno/ThemeGalleryScreen';
import { CustomizerStudioScreen } from './components/borno/CustomizerStudioScreen';
import { LanguageEngineScreen } from './components/borno/LanguageEngineScreen';
import { WritingAssistantScreen } from './components/borno/WritingAssistantScreen';
import { DictionaryLearningScreen } from './components/borno/DictionaryLearningScreen';
import { EmojiCenterScreen } from './components/borno/EmojiCenterScreen';
import { ClipboardScreen } from './components/borno/ClipboardScreen';
import { TypingSettingsScreen } from './components/borno/TypingSettingsScreen';
import { PrivacyAiScreen } from './components/borno/PrivacyAiScreen';
import { AndroidExportScreen } from './components/borno/AndroidExportScreen';

const NAV_ITEMS: Array<{
  id: BornoScreen;
  label: string;
  icon: React.FC<{ className?: string }>;
  group: 'Core' | 'Studio' | 'Tools' | 'System';
}> = [
  { id: 'home', label: 'Home', icon: Home, group: 'Core' },
  { id: 'preview', label: 'Live Keyboard', icon: Keyboard, group: 'Core' },
  { id: 'writer', label: 'Writing Assistant', icon: Wand2, group: 'Core' },
  { id: 'themes', label: 'Themes', icon: Palette, group: 'Studio' },
  { id: 'customizer', label: 'Customize', icon: SlidersHorizontal, group: 'Studio' },
  { id: 'languages', label: 'Banglish Engine', icon: Languages, group: 'Studio' },
  { id: 'dictionary', label: 'Dictionary', icon: BookOpen, group: 'Tools' },
  { id: 'emoji', label: 'Emoji & Mood', icon: Smile, group: 'Tools' },
  { id: 'clipboard', label: 'Clipboard', icon: ClipboardList, group: 'Tools' },
  { id: 'settings', label: 'Sound & Typing', icon: Settings, group: 'System' },
  { id: 'privacy', label: 'Privacy & AI', icon: ShieldCheck, group: 'System' },
  { id: 'android', label: 'Android APK', icon: Download, group: 'System' },
];

const MOBILE_TABS: Array<{ id: BornoScreen; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'preview', label: 'Type', icon: Keyboard },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'writer', label: 'AI Write', icon: Wand2 },
  { id: 'android', label: 'APK', icon: Download },
];

export default function App() {
  const [state, setState] = useState<BornoState>(() => loadBornoState());
  const [screen, setScreen] = useState<BornoScreen>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [testText, setTestText] = useState('vlo amk tmr onk mone pore');
  const [aiAvailable, setAiAvailable] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: 'info' | 'success' | 'error' } | null>(null);

  useEffect(() => {
    saveBornoState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.appTheme === 'dark');
  }, [state.appTheme]);

  useEffect(() => {
    void checkAiHealth().then((h) => setAiAvailable(h.aiAvailable));
  }, []);

  const notify = (msg: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ msg, tone });
    window.setTimeout(() => setToast((cur) => (cur?.msg === msg ? null : cur)), 3200);
  };

  const activeTheme: KeyboardTheme = useMemo(() => {
    const base =
      [...BORNO_THEMES, ...state.customThemes].find((t) => t.id === state.activeThemeId) ||
      BORNO_THEMES[0];
    return { ...base, ...state.themeOverrides };
  }, [state.activeThemeId, state.customThemes, state.themeOverrides]);

  const handleLearnSelection = (trigger: string, chosen: string) => {
    setState((prev) => ({
      ...prev,
      learned: recordSelectionPreference(
        prev.learned,
        trigger,
        chosen,
        prev.customization.personalizedLearning,
        prev.privacy.incognitoMode
      ),
    }));
  };

  const navigate = (next: BornoScreen) => {
    setScreen(next);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-zinc-200/80 px-5 py-4 dark:border-white/[0.08]">
        <div>
          <div className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            BORNO AI
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Write Naturally. Type Intelligently.
          </div>
        </div>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-zinc-500 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {(['Core', 'Studio', 'Tools', 'System'] as const).map((group) => (
          <div key={group}>
            <div className="mb-1.5 px-3 text-[11px] font-medium text-zinc-500 dark:text-zinc-500">
              {group}
            </div>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const Icon = item.icon;
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-blue-600/12 font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F8] text-zinc-900 dark:bg-[#0B0B0F] dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-zinc-200/80 bg-white dark:border-white/[0.08] dark:bg-[#101015] lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[82vw] border-r border-zinc-200 bg-white dark:border-white/10 dark:bg-[#101015]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-8 border-b border-zinc-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0B0B0F]/85 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/[0.06] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-base font-bold tracking-tight whitespace-nowrap shrink-0">
              BORNO AI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => navigate('preview')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Keyboard
            </button>
            <button
              type="button"
              onClick={() => navigate('themes')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Themes
            </button>
            <button
              type="button"
              onClick={() => navigate('writer')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI Writer
            </button>
            <button
              type="button"
              onClick={() => navigate('privacy')}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Privacy
            </button>
          </nav>

          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setState((p) => ({ ...p, appTheme: p.appTheme === 'dark' ? 'light' : 'dark' }))}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.08] cursor-pointer"
          >
            {state.appTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:pb-12">
          {screen === 'home' && (
            <HomeScreen
              state={state}
              activeTheme={activeTheme}
              testText={testText}
              onTestTextChange={setTestText}
              onNavigate={navigate}
              onUpdateState={setState}
              onLearnSelection={handleLearnSelection}
              onNotify={notify}
            />
          )}
          {screen === 'preview' && (
            <PreviewScreen
              state={state}
              activeTheme={activeTheme}
              testText={testText}
              onTestTextChange={setTestText}
              onNavigate={navigate}
              onUpdateState={setState}
              onLearnSelection={handleLearnSelection}
              onNotify={notify}
            />
          )}
          {screen === 'themes' && (
            <ThemeGalleryScreen
              state={state}
              onSelectTheme={(id) =>
                setState((p) => ({ ...p, activeThemeId: id, themeOverrides: {} }))
              }
              onNavigate={navigate}
              onUpdateState={setState}
              onNotify={notify}
            />
          )}
          {screen === 'customizer' && (
            <CustomizerStudioScreen
              state={state}
              activeTheme={activeTheme}
              onUpdateState={setState}
              onLearnSelection={handleLearnSelection}
              onNotify={notify}
            />
          )}
          {screen === 'languages' && (
            <LanguageEngineScreen state={state} onUpdateState={setState} />
          )}
          {screen === 'writer' && (
            <WritingAssistantScreen
              state={state}
              initialText={testText}
              onApplyText={(next) => setTestText(next)}
              onNotify={notify}
            />
          )}
          {screen === 'dictionary' && (
            <DictionaryLearningScreen
              state={state}
              onUpdateState={setState}
              onNotify={notify}
            />
          )}
          {screen === 'emoji' && (
            <EmojiCenterScreen
              state={state}
              onUpdateState={setState}
              onNotify={notify}
            />
          )}
          {screen === 'clipboard' && (
            <ClipboardScreen
              state={state}
              onUpdateState={setState}
              onNotify={notify}
            />
          )}
          {screen === 'settings' && (
            <TypingSettingsScreen state={state} onUpdateState={setState} />
          )}
          {screen === 'privacy' && (
            <PrivacyAiScreen
              state={state}
              aiAvailable={aiAvailable}
              onUpdateState={setState}
              onNotify={notify}
            />
          )}
          {screen === 'android' && <AndroidExportScreen onNotify={notify} />}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-5 border-t border-zinc-200/80 bg-white/95 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#101015]/95 lg:hidden">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = screen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
                active ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xl lg:bottom-6 max-w-[90vw] text-center ${
            toast.tone === 'success'
              ? 'border-emerald-500/35 bg-zinc-900 text-emerald-300'
              : toast.tone === 'error'
              ? 'border-red-500/35 bg-zinc-900 text-red-300'
              : 'border-blue-500/35 bg-zinc-900 text-zinc-100'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
