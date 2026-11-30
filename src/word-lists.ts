import type { Language } from './i18n';

export type WordList = {
  allowed: string[];
  solutions: string[];
};

export async function loadWordList(language: Language): Promise<WordList> {
  switch (language) {
    case 'de': {
      const { allowed, solutions } = await import('./list');
      return { allowed, solutions };
    }
    case 'en': {
      const { allowed, solutions } = await import('./list.en');
      return { allowed, solutions };
    }
    case 'es': {
      const { allowed, solutions } = await import('./list.es');
      return { allowed, solutions };
    }
  }
}
