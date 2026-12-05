import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  ChevronRight,
  Globe,
  Grid3X3,
  Heart,
  Infinity as InfinityIcon,
  Info,
  Moon,
  Music,
  Palette,
  Smartphone,
  Timer,
  Trash2,
  Vibrate,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { LANGUAGES, Translations } from '../data/localization';
import { GameSettings, LanguageCode, ScreenName } from '../types/game';

interface SettingsScreenProps {
  settings: GameSettings;
  t: Translations;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onNavigate: (screen: ScreenName) => void;
  onStartDaily: () => void;
  onStartTimeChallenge: () => void;
  onStartEndless: () => void;
  onResetProgress: () => void;
  onBack: () => void;
}

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ icon, label, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => {
      soundEngine.unlockFromGesture();
      soundEngine.playButton();
      onChange();
    }}
    className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between gap-3 cursor-pointer"
  >
    <div className="flex items-center gap-3 text-sm font-semibold text-[#0F2547] dark:text-slate-100">
      <span className="text-[#0EA5E9]">{icon}</span>
      <span>{label}</span>
    </div>
    <span
      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
        checked ? 'bg-[#0EA5E9]' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

interface NavRowProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

const NavRow: React.FC<NavRowProps> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={() => {
      soundEngine.unlockFromGesture();
      soundEngine.playButton();
      onClick();
    }}
    className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 hover:border-sky-300 dark:hover:border-sky-500/60 flex items-center justify-between gap-3 cursor-pointer transition-colors"
  >
    <div className="flex items-center gap-3 text-sm font-semibold text-[#0F2547] dark:text-slate-100">
      <span className="text-[#0EA5E9]">{icon}</span>
      <span>{label}</span>
    </div>
    <ChevronRight className="w-4 h-4 text-slate-400" />
  </button>
);

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  t,
  onUpdateSettings,
  onNavigate,
  onStartDaily,
  onStartTimeChallenge,
  onStartEndless,
  onResetProgress,
  onBack,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);

  return (
    <div className="h-full flex flex-col px-5 py-5 sm:px-6 relative">
      {/* Header */}
      <header className="flex items-center justify-between pb-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            onBack();
          }}
          aria-label={t.home}
          className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-[#0F2547] dark:text-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">
          {t.settings}
        </h2>

        <div className="w-11" aria-hidden="true" />
      </header>

      <div className="flex-1 overflow-y-auto space-y-2.5 pb-6 pr-1 -mr-1">
        <ToggleRow
          icon={<Volume2 className="w-5 h-5" />}
          label={t.sound}
          checked={settings.soundEnabled}
          onChange={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
        />

        <ToggleRow
          icon={<Music className="w-5 h-5" />}
          label={t.music}
          checked={settings.musicEnabled}
          onChange={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
        />

        <ToggleRow
          icon={<Vibrate className="w-5 h-5" />}
          label={t.vibration}
          checked={settings.vibrationEnabled}
          onChange={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
        />

        <ToggleRow
          icon={<Moon className="w-5 h-5" />}
          label={t.darkMode}
          checked={settings.darkMode}
          onChange={() => onUpdateSettings({ darkMode: !settings.darkMode })}
        />

        <ToggleRow
          icon={<Heart className="w-5 h-5" />}
          label={t.mistakeLimit}
          checked={settings.mistakeLimitEnabled}
          onChange={() =>
            onUpdateSettings({ mistakeLimitEnabled: !settings.mistakeLimitEnabled })
          }
        />

        {/* Language Selector */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm font-semibold text-[#0F2547] dark:text-slate-100">
            <Globe className="w-5 h-5 text-[#0EA5E9]" />
            <span>{t.language}</span>
          </div>
          <select
            value={settings.language}
            onChange={(e) => {
              soundEngine.playButton();
              onUpdateSettings({ language: e.target.value as LanguageCode });
            }}
            aria-label={t.language}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-[#0F2547] dark:text-slate-100 cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Additional Modes & Collection */}
        <div className="pt-3 space-y-2.5">
          <NavRow
            icon={<Grid3X3 className="w-5 h-5" />}
            label={t.levelSelect}
            onClick={() => onNavigate('levels')}
          />
          <NavRow
            icon={<Palette className="w-5 h-5" />}
            label={t.customize}
            onClick={() => onNavigate('customize')}
          />
          <NavRow
            icon={<Award className="w-5 h-5" />}
            label={`${t.statistics} & ${t.achievements}`}
            onClick={() => onNavigate('stats')}
          />
          <NavRow
            icon={<Calendar className="w-5 h-5" />}
            label={t.dailyChallenge}
            onClick={onStartDaily}
          />
          <NavRow
            icon={<Timer className="w-5 h-5" />}
            label={t.timeChallenge}
            onClick={onStartTimeChallenge}
          />
          <NavRow
            icon={<InfinityIcon className="w-5 h-5" />}
            label={t.endlessMode}
            onClick={onStartEndless}
          />
        </div>

        {/* About & Android Build Guide */}
        <div className="pt-2 space-y-2.5">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 flex items-start gap-3">
            <img
              src="/assets/aistudio/file_00000000cc288246b794bd8d114131e8_6a4e66f9.png"
              alt={t.gameTitle}
              className="w-11 h-11 rounded-xl shrink-0 object-cover shadow-sm"
            />
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F2547] dark:text-white">
                <Info className="w-4 h-4 text-[#0EA5E9]" />
                <span>{t.aboutGame}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                Arrow Route is an original minimalist 2D logic puzzle game featuring 1,050 verified solvable levels, offline local saving, synthesized Web Audio feedback, and adaptive endless play.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setShowAndroidGuide((v) => !v);
            }}
            className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between text-sm font-semibold text-[#0F2547] dark:text-slate-100 cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-[#0EA5E9]" />
              <span>{t.androidGuide}</span>
            </span>
            <span className="text-xs text-slate-400">
              {showAndroidGuide ? 'Hide' : 'View'}
            </span>
          </button>

          {showAndroidGuide && (
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2 font-mono">
              <div className="font-sans font-semibold text-[#0F2547] dark:text-white">
                Package as Android APK / AAB (Android 8+)
              </div>
              <p className="font-sans">
                1. Build web bundle: <code>npm run build</code>
              </p>
              <p className="font-sans">
                2. Install Capacitor: <code>npm i @capacitor/core @capacitor/cli @capacitor/android</code>
              </p>
              <p className="font-sans">
                3. Initialize & sync: <code>npx cap init "Arrow Route" com.arrowroute.puzzle --web-dir dist && npx cap add android && npx cap sync</code>
              </p>
              <p className="font-sans">
                4. Open in Android Studio (<code>npx cap open android</code>) and build signed APK/AAB. Full details are in <code>ANDROID_BUILD.md</code>.
              </p>
            </div>
          )}

          {/* Reset Progress */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playButton();
              setConfirmResetOpen(true);
            }}
            className="w-full p-3.5 rounded-2xl bg-red-50/80 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 flex items-center justify-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.resetProgress}</span>
          </button>
        </div>
      </div>

      {/* In-app Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div className="absolute inset-0 z-40 bg-slate-950/55 flex items-center justify-center p-5 animate-pop-in">
          <div className="w-full max-w-xs rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 shadow-2xl text-center">
            <h3 className="text-lg font-bold text-[#0F2547] dark:text-white">
              {t.resetConfirmTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
              {t.resetConfirmBody}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButton();
                  setConfirmResetOpen(false);
                }}
                className="py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F2547] dark:text-slate-200 text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButton();
                  onResetProgress();
                  setConfirmResetOpen(false);
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                {t.confirmReset}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
