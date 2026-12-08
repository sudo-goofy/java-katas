const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const alphabetHint = document.querySelector('#alphabet-hint');
const hintAlphabet = document.querySelector('#hint-alphabet');
const hintExamples = [...alphabetHint.querySelectorAll('[data-hint-example]')];
const hintBack = document.querySelector('#hint-back');
const hintNext = document.querySelector('#hint-next');
const hintPlay = document.querySelector('#hint-play');
const hintTitle = document.querySelector('#hint-step-title');
const hintEquation = document.querySelector('#hint-equation');
const hintExplanation = document.querySelector('#hint-explanation');
let hintPair = 'BD';
let hintStep = 0;
let hintTimer;

const hintLetters = [...alphabet].map((letter, position) => {
  const tile = document.createElement('li');
  const label = document.createElement('strong');
  const number = document.createElement('small');
  label.textContent = letter;
  number.textContent = position;
  tile.append(label, number);
  hintAlphabet.append(tile);
  return tile;
});

function hintDistance() {
  return alphabet.indexOf(hintPair[1]);
}

function renderAlphabetHint() {
  const start = alphabet.indexOf(hintPair[0]);
  const distance = hintDistance();
  const raw = start - distance;
  const shifted = raw + alphabet.length;
  const result = shifted % alphabet.length;
  const hop = Math.min(hintStep, distance);
  const position = (start - hop + alphabet.length) % alphabet.length;
  for (const [index, tile] of hintLetters.entries()) {
    tile.classList.toggle('hint-current', index === position);
    tile.classList.toggle('hint-shift', hintStep === 0 && index === distance);
  }
  for (const button of hintExamples) {
    button.setAttribute('aria-pressed', String(button.dataset.hintExample === hintPair));
  }
  hintBack.disabled = hintStep === 0;
  hintNext.disabled = hintStep === distance + 2;

  if (hintStep === 0) {
    hintTitle.textContent = '1. Buchstaben als Zahlen lesen';
    hintEquation.textContent = `${hintPair[0]} = ${start} · ${hintPair[1]} = ${distance}`;
    hintExplanation.textContent = `Zähle ab A = 0. Der erste Buchstabe gibt den Start an. Der Schlüsselbuchstabe ${hintPair[1]} sagt dir, wie viele Schritte du zurückgehst.`;
  } else if (hintStep <= distance) {
    hintTitle.textContent = `2. Rückwärts zählen · ${hop} von ${distance} Schritten`;
    const path = Array.from({length: hop + 1}, (_, index) => alphabet[(start - index + alphabet.length) % alphabet.length]);
    hintEquation.textContent = path.join(' → ');
    hintExplanation.textContent = start - hop === -1
      ? 'Vor A geht es hinten bei Z weiter.'
      : `${alphabet[position]} hat die Position ${position}.`;
  } else if (hintStep === distance + 1) {
    hintTitle.textContent = '3. Eine volle Runde addieren';
    hintEquation.textContent = `${start} − ${distance} = ${raw};  ${raw} + 26 = ${shifted}`;
    hintExplanation.textContent = raw < 0
      ? 'Die Rechnung landet unter null. +26 addiert eine volle Runde und macht die Zahl positiv.'
      : `+26 addiert eine volle Runde. Die Zahl ${shifted} liegt jetzt außerhalb des Alphabets.`;
  } else {
    hintTitle.textContent = '4. Den Rest mit % 26 bestimmen';
    hintEquation.textContent = `${shifted} % 26 = ${result} → ${alphabet[result]}`;
    hintExplanation.textContent = shifted < alphabet.length
      ? `${shifted} ist kleiner als 26. Es passt keine volle Runde hinein. Der Rest bleibt ${result}. Dort steht ${alphabet[result]}.`
      : `In ${shifted} passt eine volle Runde mit 26 Buchstaben. Der Rest ist ${result}. Dort steht ${alphabet[result]}.`;
  }
}

function stopAlphabetHint() {
  clearTimeout(hintTimer);
  hintTimer = undefined;
  hintPlay.textContent = 'Abspielen';
}

function playAlphabetHint() {
  const delay = hintStep > 0 && hintStep <= hintDistance() ? 1300 : 5500;
  hintTimer = setTimeout(() => {
    if (!alphabetHint.open) {
      stopAlphabetHint();
      return;
    }
    hintStep++;
    renderAlphabetHint();
    if (hintNext.disabled) {
      stopAlphabetHint();
      return;
    }
    playAlphabetHint();
  }, delay);
}

document.querySelector('#show-alphabet-hint').addEventListener('click', () => {
  hintStep = 0;
  renderAlphabetHint();
  alphabetHint.showModal();
});
alphabetHint.addEventListener('close', stopAlphabetHint);
for (const button of hintExamples) {
  button.addEventListener('click', () => {
    stopAlphabetHint();
    hintPair = button.dataset.hintExample;
    hintStep = 0;
    renderAlphabetHint();
  });
}
hintBack.addEventListener('click', () => {
  stopAlphabetHint();
  hintStep--;
  renderAlphabetHint();
});
hintNext.addEventListener('click', () => {
  stopAlphabetHint();
  hintStep++;
  renderAlphabetHint();
});
hintPlay.addEventListener('click', () => {
  if (hintTimer !== undefined) {
    stopAlphabetHint();
    return;
  }
  if (hintNext.disabled) {
    hintStep = 0;
    renderAlphabetHint();
  }
  hintPlay.textContent = 'Pause';
  playAlphabetHint();
});

const secret = document.querySelector('#secret');
const key = document.querySelector('#key');
const letter = document.querySelector('#letter');
const calculation = document.querySelector('#calculation');
const wrapText = document.querySelector('#wrap-text');

for (const select of [secret, key]) {
  for (const character of alphabet) {
    select.add(new Option(character, character));
  }
  select.addEventListener('change', updateLab);
}

function decodeLetter(encrypted, keyword) {
  const difference = alphabet.indexOf(encrypted) - alphabet.indexOf(keyword);
  return alphabet[(difference + alphabet.length) % alphabet.length];
}

function updateLab() {
  const encryptedPosition = alphabet.indexOf(secret.value);
  const keyPosition = alphabet.indexOf(key.value);
  const decrypted = decodeLetter(secret.value, key.value);
  letter.value = decrypted;
  calculation.textContent = `(${encryptedPosition} − ${keyPosition} + 26) % 26 = ${alphabet.indexOf(decrypted)}`;
  wrapText.textContent = encryptedPosition < keyPosition
    ? `${encryptedPosition} − ${keyPosition} ergibt ${encryptedPosition - keyPosition}. Mit +26 kommst du auf ${alphabet.indexOf(decrypted)}. Dort steht ${decrypted}.`
    : `Der Rest ist ${alphabet.indexOf(decrypted)}. Dort steht ${decrypted}.`;
}

function setLab(encrypted, keyword) {
  secret.value = encrypted;
  key.value = keyword;
  updateLab();
}

for (const button of document.querySelectorAll('[data-preset]')) {
  button.addEventListener('click', () => setLab(...button.dataset.preset));
}
setLab('B', 'D');

const steps = [...document.querySelectorAll('[data-step]')];
const rows = [...document.querySelectorAll('.sequence-table tr')];

function setStep(step) {
  const keyIndex = step % 3;
  const decoded = decodeLetter('XQUOML'[step], 'EIS'[keyIndex]);

  for (const button of steps) {
    button.setAttribute('aria-pressed', Number(button.dataset.step) === step);
  }

  for (const row of rows) {
    for (const [index, cell] of [...row.cells].entries()) {
      cell.classList.toggle('selected', index === step + 1);
    }
  }

  document.querySelector('#step-call').textContent =
    `entschluessleBuchstabe(geheimtext.charAt(${step}), codewort.charAt(${keyIndex}))`;
  document.querySelector('#step-result').textContent = `ergibt '${decoded}'`;
}

for (const button of steps) {
  button.addEventListener('click', () => setStep(Number(button.dataset.step)));
}
setStep(0);

const copyFeedback = document.querySelector('#copy-feedback');
document.querySelector('#copy-code').addEventListener('click', async () => {
  const code = document.querySelector('#starter-code');

  try {
    await navigator.clipboard.writeText(code.textContent.trimEnd() + '\n');
    copyFeedback.textContent = 'Startcode kopiert.';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    copyFeedback.textContent = 'Der Code ist markiert und kann kopiert werden.';
  }
});

const answer = document.querySelector('#answer');
const answerFeedback = document.querySelector('#answer-feedback');
const epilogue = document.querySelector('#epilogue');
const wishWord = document.querySelector('#wish-word');
const expectedHash = '14916829b4b1ec08b5a388020150a87ee9b218f549cfd411ef89895c4771f3c2';

document.querySelector('#answer-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const response = answer.value.trim().toUpperCase();
  const validFormat = /^[A-Z]{6}$/.test(response);
  let correct = false;
  if (validFormat) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(response));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (answer.value.trim().toUpperCase() !== response) return;
    correct = hash === expectedHash;
  }
  wishWord.textContent = correct ? response[0] + response.slice(1).toLowerCase() : '';
  epilogue.hidden = !correct;
  answerFeedback.textContent = correct
    ? `Geknackt! Vigenères Wunsch ist ${response}.`
    : validFormat
      ? 'Prüfe deine Rechnung. Ab der vierten Stelle nutzt du wieder den ersten Buchstaben des Codeworts.'
      : 'Der Klartext hat sechs Buchstaben von A bis Z. Prüfe deine Ausgabe.';
  answerFeedback.classList.toggle('success', correct);
});
