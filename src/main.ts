import './style.css'
import { addEasyTooltip } from './tooltip.functions';
import { getLanguage, initLanguage, onLanguageChange, t } from './i18n';
import { loadWordList } from './word-lists';

type StatusState = 'ready' | 'loading' | 'error';

const WORDS = {
  allowed: new Set<string>(),
  solutions: new Set<string>()
};

let lastMatches: { solutionMatches: string[]; allowedMatches: string[] } | null = null;
let loadToken = 0;

function getInputFields() {

  const inputLetter1 = (document.querySelector('.letter-1') as HTMLInputElement);
  const inputLetter2 = (document.querySelector('.letter-2') as HTMLInputElement);
  const inputLetter3 = (document.querySelector('.letter-3') as HTMLInputElement);
  const inputLetter4 = (document.querySelector('.letter-4') as HTMLInputElement);
  const inputLetter5 = (document.querySelector('.letter-5') as HTMLInputElement);

  return [inputLetter1, inputLetter2, inputLetter3, inputLetter4, inputLetter5];
}

function getMatches() {

  const allWordsCb = (document.body.querySelector('#all-words-cb') as HTMLInputElement).checked;

  const [inputLetter1, inputLetter2, inputLetter3, inputLetter4, inputLetter5] = getInputFields();
  
  const word = [
    inputLetter1.value.slice(0, 1).toUpperCase() || '_',
    inputLetter2.value.slice(0, 1).toUpperCase() || '_',
    inputLetter3.value.slice(0, 1).toUpperCase() || '_',
    inputLetter4.value.slice(0, 1).toUpperCase() || '_',
    inputLetter5.value.slice(0, 1).toUpperCase() || '_'
  ].join('');

  const yellowsTextArea = (document.querySelector('.yellow-letters') as HTMLTextAreaElement);

  const yellows = (yellowsTextArea.value || '');

  const greysTextArea = (document.querySelector('.grey-letters') as HTMLTextAreaElement);

  const greys = (greysTextArea.value || '');

  const solutionMatches: string[] = [];
  const allowedMatches: string[] = [];

  WORDS.solutions.forEach(sol => {
    if (wordMatches(sol, word, yellows, greys)) {
      solutionMatches.push(sol);
    }
  });

  if (allWordsCb) {
    WORDS.allowed.forEach(sol => {
      if (wordMatches(sol, word, yellows, greys)) {
        allowedMatches.push(sol);
      }
    });
  }

  console.log('get words =>', {word, yellows, greys, realMatches: solutionMatches, wrongMatches: allowedMatches});

  return {solutionMatches, allowedMatches};

}

function wordMatches(word: string, input: string, yellows = '', greys = '') {
  if (typeof word !== 'string' || typeof input !== 'string') {
    return false;
  }

  const wordIncludesAllYellows = yellows.split('').every(c => word.includes(c));

  if (!wordIncludesAllYellows) {
    return false;
  }

  if (
    (input[0] === '_' && !greys.includes(word[0]) || input[0] === word[0]) &&
    (input[1] === '_' && !greys.includes(word[1])  || input[1] === word[1]) &&
    (input[2] === '_' && !greys.includes(word[2])  || input[2] === word[2]) &&
    (input[3] === '_' && !greys.includes(word[3])  || input[3] === word[3]) &&
    (input[4] === '_' && !greys.includes(word[4])  || input[4] === word[4])
  ) {
    return true;
  }

  return false;
}

function setStatus(state?: StatusState) {

  const sp = document.body.querySelector('.status-text') as HTMLSpanElement;
  
  if (state === 'loading') {
    sp.classList.remove('error');
    sp.classList.remove('ready');
    sp.classList.add('loading');
  }

  if (state === 'error') {
    sp.classList.remove('loading');
    sp.classList.remove('ready');
    sp.classList.add('error');
  }

  if (state === 'ready') {
    sp.classList.remove('error');
    sp.classList.remove('loading');
    sp.classList.add('ready');
  }

  if (state) {
    sp.innerText = t(state);
  }

  const asp = document.body.querySelector('.allowed-text') as HTMLSpanElement;
  const ssp = document.body.querySelector('.solutions-text') as HTMLSpanElement;

  asp.innerText = WORDS.allowed.size + '';
  ssp.innerText = WORDS.solutions.size + '';

}

// called on startup and whenever the language changes
async function updateStatus() {
  const token = ++loadToken;
  const language = getLanguage();

  WORDS.allowed.clear();
  WORDS.solutions.clear();
  setStatus('loading');

  try {
    const list = await loadWordList(language);

    if (token !== loadToken) {
      return false;
    }

    list.solutions.forEach(word => {
      WORDS.solutions.add(word);
    });

    list.allowed.forEach(word => {
      if (!WORDS.solutions.has(word)) {
        WORDS.allowed.add(word);
      }
    });

    setStatus('ready');
    return true;
  } catch (error) {
    console.error('Could not load the word list', error);

    if (token !== loadToken) {
      return false;
    }

    setStatus('error');
    return false;
  }
}

function getWordsAndWriteResult() {
  
  lastMatches = getMatches();
  renderMatches();
}

function renderMatches() {

  if (!lastMatches) {
    return;
  }

  const divs = document.body.querySelectorAll('.matches-container');

  const showWordsCb = document.body.querySelector('#show-words-cb') as HTMLInputElement;
  
  if (showWordsCb?.checked) {
    (divs[0] as HTMLDivElement).innerText = lastMatches.solutionMatches.join(', ');
    (divs[1] as HTMLDivElement).innerText = lastMatches.allowedMatches.join(', ');
  } else {

    let len = lastMatches.solutionMatches.length;
    let str = len + ' ' + t(len === 1 ? 'solution' : 'solutionsPlural');
    (divs[0] as HTMLDivElement).innerText = str;

    len = lastMatches.allowedMatches.length;
    str = len + ' ' + t(len === 1 ? 'solution' : 'solutionsPlural');
    (divs[1] as HTMLDivElement).innerText = str;
  }
}

document.addEventListener('DOMContentLoaded', () => {

  initLanguage();

  onLanguageChange(async () => {
    const hadMatches = lastMatches !== null;
    const loaded = await updateStatus();

    if (loaded && hadMatches) {
      getWordsAndWriteResult();
    }
  });

  void updateStatus();

  const allWordsCB = (document.body.querySelector('#all-words-cb') as HTMLInputElement);
  allWordsCB.addEventListener('input', () => {

    const div = (document.body.querySelector('#allowed-matches') as HTMLDivElement);
    
    if (allWordsCB.checked) {
      div.style.display = 'inherit';
    } else {
      div.style.display = 'none';
    }

  });

  // The German language button is hidden by CSS by default. It is revealed only
  // after the user checks and unchecks the first checkbox three times (three
  // complete check -> uncheck cycles).
  let deUnlockCycles = 0;
  let deUnlocked = false;
  let deLastChecked = allWordsCB.checked;

  allWordsCB.addEventListener('change', () => {

    // A full cycle is counted when the box goes from checked back to unchecked.
    if (deLastChecked && !allWordsCB.checked) {
      deUnlockCycles += 1;

      if (deUnlockCycles >= 3 && !deUnlocked) {
        deUnlocked = true;
        document.body.classList.add('de-unlocked');
      }
    }

    deLastChecked = allWordsCB.checked;

  });

  const getWordsButton = document.querySelector('#GET_WORDS') as HTMLButtonElement;

  getWordsButton.addEventListener('click', () => {
    getWordsAndWriteResult();

    addEasyTooltip(getWordsButton, {
      text: t('clicked'),
      classes: ['get-words-button-tooltip'],
      duration: 1000
    });

  });

  const resetButton = document.querySelector('#RESET_BTN') as HTMLButtonElement;

  resetButton.addEventListener('click', () => {
    lastMatches = null;

    let elements = document.querySelectorAll('.form input');
    elements.forEach(el => {
      (el as HTMLInputElement).value = '';
    });

    (elements.item(0) as HTMLInputElement)?.focus();

    elements = document.querySelectorAll('.form textarea');
    elements.forEach(el => {
      (el as HTMLTextAreaElement).value = '';
    });
    elements = document.querySelectorAll('.form .matches-container');
    elements.forEach(el => {
      (el as HTMLDivElement).innerHTML = '';
    });

    addEasyTooltip(resetButton, {
      text: t('resetted'),
      classes: ['reset-button-tooltip'],
      duration: 1000
    });
  });

  const inputLetters = getInputFields();

  inputLetters.forEach(inp => {
    
    inp.addEventListener('input', e => {
      let letter = typeof e.data === 'string' ? e.data.toUpperCase() : '_';

      const letterPattern = getLanguage() === 'es' ? /^[A-ZÑ_]$/ : /^[A-Z_]$/;

      if (!letterPattern.test(letter)) {
        letter = '_';
      }

      inp.value = letter;
      
      if (letter !== '_') {
        const ind = Math.max(0, inputLetters.indexOf(inp!));
        inputLetters[Math.min(4, ind + 1)].focus();
      }    
    });


  });

  document.body.addEventListener('keyup', e => {

    if (e.key === 'Delete' || e.key === 'Backspace') {
      const selectedInputLetter = inputLetters.find(inp => document.activeElement === inp);
      const ind = inputLetters.indexOf(selectedInputLetter!);

      if (selectedInputLetter) {
        selectedInputLetter.value = '_';
        inputLetters[Math.max(0, ind - 1)].focus();
      }
    }

    if (e.key === 'Enter' && ['INPUT', 'TEXTAREA'].includes((document.activeElement as HTMLElement).tagName)) {
      getWordsAndWriteResult();

      addEasyTooltip(getWordsButton, {
        text: t('pressed'),
        classes: ['get-words-button-tooltip'],
        duration: 1000
      });
    }

  });

  const yellowsTA = document.body.querySelector('.yellow-letters') as HTMLTextAreaElement;

  const greysTA = document.body.querySelector('.grey-letters') as HTMLTextAreaElement;

  function taInputHandler(e: InputEvent) {
    const ta = e.target as HTMLTextAreaElement;

    const upperText = ta.value.toUpperCase();
    const disallowed = getLanguage() === 'es' ? /[^A-ZÑ]/g : /[^A-Z]/g;

    ta.value = upperText.replace(disallowed, '');
  }

  yellowsTA.addEventListener('input', taInputHandler);
  greysTA.addEventListener('input', taInputHandler);

});