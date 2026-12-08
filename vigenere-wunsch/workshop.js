const alphabetHint = document.querySelector('#alphabet-hint');
document.querySelector('#show-alphabet-hint').addEventListener('click', () => alphabetHint.showModal());

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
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
