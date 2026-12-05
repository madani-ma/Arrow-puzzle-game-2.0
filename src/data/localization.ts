import { DifficultyTier, LanguageCode } from '../types/game';

export interface Translations {
  gameTitle: string;
  subtitle: string;
  play: string;
  continueLevel: string;
  levelSelect: string;
  dailyChallenge: string;
  timeChallenge: string;
  endlessMode: string;
  customize: string;
  statistics: string;
  achievements: string;
  settings: string;
  sound: string;
  music: string;
  vibration: string;
  darkMode: string;
  mistakeLimit: string;
  language: string;
  resetProgress: string;
  resetConfirmTitle: string;
  resetConfirmBody: string;
  cancel: string;
  confirmReset: string;
  aboutGame: string;
  androidGuide: string;
  level: string;
  moves: string;
  mistakes: string;
  hint: string;
  undo: string;
  restart: string;
  pause: string;
  resume: string;
  home: string;
  nextLevel: string;
  replay: string;
  retryLevel: string;
  secondWind: string;
  levelCompleted: string;
  outOfMistakes: string;
  timeUp: string;
  starsEarned: string;
  completed: string;
  progress: string;
  dailyCompletedToday: string;
  dailyReady: string;
  streak: string;
  bestStreak: string;
  timeDesc: string;
  endlessDesc: string;
  dailyDesc: string;
  classicDesc: string;
  noHintsLeft: string;
  blockedMessage: string;
  tutorialIntroTap: string;
  tutorialIntroBlocker: string;
  tutorialIntroChain: string;
  tutorialIntroLong: string;
  tiers: Record<DifficultyTier, string>;
  unlocked: string;
  locked: string;
  select: string;
  selected: string;
  arrowSkins: string;
  boardThemes: string;
  perfectClears: string;
  arrowsEscaped: string;
  totalStars: string;
  levelsDone: string;
}

const EN: Translations = {
  gameTitle: 'Arrow Escape',
  subtitle: 'Clear the board by guiding every arrow out in order.',
  play: 'Play',
  continueLevel: 'Continue',
  levelSelect: 'Levels',
  dailyChallenge: 'Daily Challenge',
  timeChallenge: 'Time Challenge',
  endlessMode: 'Endless Mode',
  customize: 'Skins & Themes',
  statistics: 'Statistics',
  achievements: 'Achievements',
  settings: 'Settings',
  sound: 'Sound Effects',
  music: 'Ambient Music',
  vibration: 'Haptic Vibration',
  darkMode: 'Dark Mode',
  mistakeLimit: 'Mistake Limit (3 Hearts)',
  language: 'Language',
  resetProgress: 'Reset All Progress',
  resetConfirmTitle: 'Reset Progress?',
  resetConfirmBody: 'This will clear your completed levels, stars, stats, and unlocked skins.',
  cancel: 'Cancel',
  confirmReset: 'Reset Data',
  aboutGame: 'About Arrow Escape',
  androidGuide: 'Android Build Guide',
  level: 'Level',
  moves: 'Moves',
  mistakes: 'Mistakes',
  hint: 'Hint',
  undo: 'Undo',
  restart: 'Restart',
  pause: 'Paused',
  resume: 'Resume',
  home: 'Home',
  nextLevel: 'Next Level',
  replay: 'Replay',
  retryLevel: 'Retry Level',
  secondWind: 'Continue (+1 Heart)',
  levelCompleted: 'Level Completed',
  outOfMistakes: 'Out of Mistakes',
  timeUp: 'Time Up',
  starsEarned: 'Stars Earned',
  completed: 'Completed',
  progress: 'Campaign Progress',
  dailyCompletedToday: 'Completed Today',
  dailyReady: 'New Puzzle Ready',
  streak: 'Streak',
  bestStreak: 'Best Streak',
  timeDesc: 'Solve as many puzzles as you can in 90 seconds.',
  endlessDesc: 'Adaptive puzzles that grow smarter as your streak climbs.',
  dailyDesc: 'One shared curated puzzle every day.',
  classicDesc: '1,050 progressive logic puzzles across Easy, Hard, and Extreme tiers.',
  noHintsLeft: 'No hints left — earn hints by clearing levels!',
  blockedMessage: 'Path blocked! Clear the blocking arrow first.',
  tutorialIntroTap: 'Tap an arrow with an open path to guide it off the board.',
  tutorialIntroBlocker: 'The left arrow is blocked. Tap the vertical arrow first to clear its path.',
  tutorialIntroChain: 'Follow the chain: clear the outer arrow first to unlock the rest.',
  tutorialIntroLong: 'Longer arrows span multiple lanes and can block several neighbors.',
  tiers: {
    easy: 'Easy',
    hard: 'Hard',
    extreme: 'Extreme',
  },
  unlocked: 'Unlocked',
  locked: 'Locked',
  select: 'Equip',
  selected: 'Equipped',
  arrowSkins: 'Arrow Skins',
  boardThemes: 'Board Themes',
  perfectClears: 'Flawless Clears',
  arrowsEscaped: 'Arrows Escaped',
  totalStars: 'Total Stars',
  levelsDone: 'Levels Cleared',
};

const ES: Translations = {
  ...EN,
  subtitle: 'Despeja el tablero guiando cada flecha en el orden correcto.',
  play: 'Jugar',
  continueLevel: 'Continuar',
  levelSelect: 'Niveles',
  dailyChallenge: 'Reto Diario',
  timeChallenge: 'Contrarreloj',
  endlessMode: 'Modo Infinito',
  customize: 'Diseños y Temas',
  statistics: 'Estadísticas',
  achievements: 'Logros',
  settings: 'Ajustes',
  sound: 'Efectos de Sonido',
  music: 'Música Ambiental',
  vibration: 'Vibración',
  darkMode: 'Modo Oscuro',
  mistakeLimit: 'Límite de Errores (3 Vidas)',
  language: 'Idioma',
  resetProgress: 'Reiniciar Progreso',
  resetConfirmTitle: '¿Reiniciar progreso?',
  resetConfirmBody: 'Se borrarán tus niveles completados, estrellas y estadísticas.',
  cancel: 'Cancelar',
  confirmReset: 'Reiniciar',
  aboutGame: 'Acerca del Juego',
  level: 'Nivel',
  moves: 'Movs',
  mistakes: 'Errores',
  hint: 'Pista',
  undo: 'Deshacer',
  restart: 'Reiniciar',
  pause: 'Pausa',
  resume: 'Reanudar',
  home: 'Inicio',
  nextLevel: 'Siguiente',
  replay: 'Repetir',
  retryLevel: 'Reintentar',
  secondWind: 'Seguir (+1 Vida)',
  levelCompleted: 'Nivel Completado',
  outOfMistakes: 'Sin Vidas',
  timeUp: 'Tiempo Agotado',
  completed: 'Completado',
  progress: 'Progreso',
  dailyCompletedToday: 'Completado Hoy',
  dailyReady: 'Nuevo Reto Listo',
  blockedMessage: '¡Camino bloqueado! Retira primero la flecha que estorba.',
  tiers: {
    easy: 'Fácil',
    hard: 'Difícil',
    extreme: 'Extremo',
  },
  select: 'Elegir',
  selected: 'Activo',
};

const FR: Translations = {
  ...EN,
  subtitle: 'Libérez le plateau en sortant chaque flèche dans le bon ordre.',
  play: 'Jouer',
  continueLevel: 'Continuer',
  levelSelect: 'Niveaux',
  dailyChallenge: 'Défi du Jour',
  timeChallenge: 'Contre la Montre',
  endlessMode: 'Mode Infini',
  customize: 'Styles & Thèmes',
  statistics: 'Statistiques',
  achievements: 'Succès',
  settings: 'Paramètres',
  sound: 'Effets Sonores',
  music: 'Musique Douce',
  vibration: 'Vibration',
  darkMode: 'Mode Sombre',
  mistakeLimit: 'Limite d’erreurs (3 Cœurs)',
  language: 'Langue',
  resetProgress: 'Réinitialiser',
  cancel: 'Annuler',
  level: 'Niveau',
  moves: 'Coups',
  mistakes: 'Erreurs',
  hint: 'Indice',
  undo: 'Annuler',
  restart: 'Recommencer',
  pause: 'Pause',
  resume: 'Reprendre',
  home: 'Accueil',
  nextLevel: 'Suivant',
  replay: 'Rejouer',
  retryLevel: 'Réessayer',
  levelCompleted: 'Niveau Terminé',
  outOfMistakes: 'Plus de Cœurs',
  timeUp: 'Temps Écoulé',
  tiers: {
    easy: 'Facile',
    hard: 'Difficile',
    extreme: 'Extrême',
  },
  select: 'Choisir',
  selected: 'Équipé',
};

const DE: Translations = {
  ...EN,
  subtitle: 'Räume das Feld, indem du jeden Pfeil in der richtigen Reihenfolge befreist.',
  play: 'Spielen',
  continueLevel: 'Fortsetzen',
  levelSelect: 'Level',
  dailyChallenge: 'Tagesrätsel',
  timeChallenge: 'Zeitmodus',
  endlessMode: 'Endlosmodus',
  customize: 'Designs & Themen',
  statistics: 'Statistiken',
  achievements: 'Erfolge',
  settings: 'Einstellungen',
  sound: 'Soundeffekte',
  music: 'Hintergrundmusik',
  vibration: 'Vibration',
  darkMode: 'Dunkelmodus',
  mistakeLimit: 'Fehlerlimit (3 Herzen)',
  language: 'Sprache',
  resetProgress: 'Fortschritt Zurücksetzen',
  cancel: 'Abbrechen',
  level: 'Level',
  moves: 'Züge',
  mistakes: 'Fehler',
  hint: 'Tipp',
  undo: 'Zurück',
  restart: 'Neustart',
  pause: 'Pause',
  resume: 'Weiter',
  home: 'Start',
  nextLevel: 'Nächstes Level',
  replay: 'Nochmal',
  retryLevel: 'Erneut versuchen',
  levelCompleted: 'Level Geschafft',
  outOfMistakes: 'Keine Herzen mehr',
  timeUp: 'Zeit abgelaufen',
  tiers: {
    easy: 'Leicht',
    hard: 'Schwer',
    extreme: 'Extrem',
  },
  select: 'Wählen',
  selected: 'Aktiv',
};

const HI: Translations = {
  ...EN,
  subtitle: 'सही क्रम में तीरों को बाहर निकालकर बोर्ड साफ़ करें।',
  play: 'खेलें',
  continueLevel: 'जारी रखें',
  levelSelect: 'लेवल चुनें',
  dailyChallenge: 'दैनिक चुनौती',
  timeChallenge: 'समय चुनौती',
  endlessMode: 'अनंत मोड',
  customize: 'स्किन और थीम',
  statistics: 'आंकड़े',
  achievements: 'उपलब्धियां',
  settings: 'सेटिंग्स',
  sound: 'ध्वनि प्रभाव',
  music: 'पार्श्व संगीत',
  vibration: 'वाइब्रेशन',
  darkMode: 'डार्क मोड',
  mistakeLimit: 'गलती सीमा (3 दिल)',
  language: 'भाषा',
  resetProgress: 'प्रगति रीसेट करें',
  cancel: 'रद्द करें',
  level: 'लेवल',
  moves: 'चालें',
  mistakes: 'गलतियाँ',
  hint: 'संकेत',
  undo: 'पूर्ववत',
  restart: 'पुनः प्रारंभ',
  pause: 'विराम',
  resume: 'जारी रखें',
  home: 'होम',
  nextLevel: 'अगला लेवल',
  replay: 'फिर से खेलें',
  retryLevel: 'पुनः प्रयास करें',
  levelCompleted: 'लेवल पूरा हुआ',
  outOfMistakes: 'गलती सीमा समाप्त',
  timeUp: 'समय समाप्त',
  tiers: {
    easy: 'आसान',
    hard: 'कठिन',
    extreme: 'अत्यधिक कठिन',
  },
  select: 'चुनें',
  selected: 'चयनित',
};

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'hi', label: 'हिन्दी' },
];

export function getTranslations(lang: LanguageCode): Translations {
  switch (lang) {
    case 'es':
      return ES;
    case 'fr':
      return FR;
    case 'de':
      return DE;
    case 'hi':
      return HI;
    default:
      return EN;
  }
}
