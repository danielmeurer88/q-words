export type Language = 'de' | 'en' | 'es';

const translations = {
  de: {
    status: 'Status',
    allowed: 'Erlaubt',
    solutions: 'Lösungen',
    useNonSolutionWords: 'Auch Nicht-Lösungswörter verwenden -',
    showWords: 'Wörter statt Anzahl anzeigen',
    yellowLetters: 'Gelbe Buchstaben',
    greyLetters: 'Graue Buchstaben',
    reset: 'ZURÜCKSETZEN',
    getWords: 'Wörter finden',
    ready: 'bereit',
    loading: 'lädt',
    error: 'Fehler',
    solution: 'Lösung',
    solutionsPlural: 'Lösungen',
    clicked: 'Geklickt',
    pressed: 'Gedrückt',
    resetted: 'Zurückgesetzt',
  },
  en: {
    status: 'Status',
    allowed: 'Allowed',
    solutions: 'Solutions',
    useNonSolutionWords: 'Use non solution words as well -',
    showWords: 'Show words instead of amount',
    yellowLetters: 'Yellow Letters',
    greyLetters: 'Grey Letters',
    reset: 'RESET',
    getWords: 'Get Words',
    ready: 'ready',
    loading: 'loading',
    error: 'error',
    solution: 'Solution',
    solutionsPlural: 'Solutions',
    clicked: 'Clicked',
    pressed: 'Pressed',
    resetted: 'Resetted',
  },
  es: {
    status: 'Estado',
    allowed: 'Permitidas',
    solutions: 'Soluciones',
    useNonSolutionWords: 'Usar también palabras que no son solución -',
    showWords: 'Mostrar palabras en lugar de la cantidad',
    yellowLetters: 'Letras amarillas',
    greyLetters: 'Letras grises',
    reset: 'REINICIAR',
    getWords: 'Buscar palabras',
    ready: 'listo',
    loading: 'cargando',
    error: 'error',
    solution: 'Solución',
    solutionsPlural: 'Soluciones',
    clicked: 'Clicado',
    pressed: 'Pulsado',
    resetted: 'Reiniciado',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

const STORAGE_KEY = 'q-words.language';
const DEFAULT_LANGUAGE: Language = 'en';
const CHANGE_EVENT = 'app-languagechange';

let currentLanguage: Language = DEFAULT_LANGUAGE;

export function getLanguage(): Language {
  return currentLanguage;
}

export function t(key: TranslationKey): string {
  return translations[currentLanguage][key];
}

export function setLanguage(language: Language): void {
  if (!(language in translations)) {
    return;
  }

  currentLanguage = language;

  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage can be unavailable (private mode); the UI still works.
  }

  document.documentElement.lang = language;

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n as TranslationKey);
  });

  document
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]')
    .forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder as TranslationKey);
    });

  document.querySelectorAll<HTMLElement>('.lang-btn').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === language));
  });

  window.dispatchEvent(new CustomEvent<Language>(CHANGE_EVENT, { detail: language }));
}

export function onLanguageChange(callback: (language: Language) => void): void {
  window.addEventListener(CHANGE_EVENT, event => {
    callback((event as CustomEvent<Language>).detail);
  });
}

export function initLanguage(): void {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode).
  }

  let language: Language =
    stored === 'de' || stored === 'en' || stored === 'es' ? stored : DEFAULT_LANGUAGE;

  // German is hidden behind the unlock ritual, so a previously saved 'de' is
  // overridden with the default language (English) when the page loads.
  // setLanguage() persists this back to localStorage, wiping the stored 'de'.
  if (language === 'de') {
    language = DEFAULT_LANGUAGE;
  }

  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang as Language);
    });
  });

  setLanguage(language);
}
