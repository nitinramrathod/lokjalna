const VOWELS = {
  "\u0905": "a", "\u0906": "aa", "\u0907": "i", "\u0908": "ee", "\u0909": "u",
  "\u090A": "oo", "\u090B": "ru", "\u090F": "e", "\u0910": "ai", "\u0913": "o",
  "\u0914": "au", "\u0911": "o", "\u090D": "e",
};

const CONSONANTS = {
  "\u0915": "k", "\u0916": "kh", "\u0917": "g", "\u0918": "gh", "\u0919": "ng",
  "\u091A": "ch", "\u091B": "chh", "\u091C": "j", "\u091D": "jh", "\u091E": "ny",
  "\u091F": "t", "\u0920": "th", "\u0921": "d", "\u0922": "dh", "\u0923": "n",
  "\u0924": "t", "\u0925": "th", "\u0926": "d", "\u0927": "dh", "\u0928": "n",
  "\u092A": "p", "\u092B": "ph", "\u092C": "b", "\u092D": "bh", "\u092E": "m",
  "\u092F": "y", "\u0930": "r", "\u0932": "l", "\u0933": "l", "\u0935": "v",
  "\u0936": "sh", "\u0937": "sh", "\u0938": "s", "\u0939": "h", "\u0958": "q",
  "\u0959": "kh", "\u095A": "g", "\u095B": "z", "\u095C": "d", "\u095D": "dh", "\u095E": "f",
};

const MATRAS = {
  "\u093E": "a", "\u093F": "i", "\u0940": "i", "\u0941": "u", "\u0942": "u",
  "\u0943": "ru", "\u0947": "e", "\u0948": "ai", "\u094B": "o", "\u094C": "au",
  "\u0949": "o", "\u0945": "a",
};

const DIGITS = {
  "\u0966": "0", "\u0967": "1", "\u0968": "2", "\u0969": "3", "\u096A": "4",
  "\u096B": "5", "\u096C": "6", "\u096D": "7", "\u096E": "8", "\u096F": "9",
};

const HALANT = "\u094D";
const ANUSVARA = "\u0902";
const CHANDRABINDU = "\u0901";
const VISARGA = "\u0903";
const NUKTA = "\u093C";

const isDevanagariChar = (ch) => ch >= "\u0900" && ch <= "\u097F";

function transliterateWord(word) {
  let out = "";
  const chars = Array.from(word);

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (DIGITS[ch]) {
      out += DIGITS[ch];
      continue;
    }
    if (VOWELS[ch]) {
      out += VOWELS[ch];
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(CONSONANTS, ch)) {
      if (ch === "\u0915" && next === HALANT && chars[i + 2] === "\u0937") {
        out += "ksh";
        i += 2;
      } else if (ch === "\u091C" && next === HALANT && chars[i + 2] === "\u091E") {
        out += "dny";
        i += 2;
      } else {
        out += CONSONANTS[ch];
      }

      if (chars[i + 1] === NUKTA) i += 1;

      const mod = chars[i + 1];
      if (mod === HALANT) {
        i += 1;
      } else if (Object.prototype.hasOwnProperty.call(MATRAS, mod)) {
        out += MATRAS[mod];
        i += 1;
      } else {
        const isLastInWord = i + 1 >= chars.length || !isDevanagariChar(chars[i + 1]);
        if (!isLastInWord) out += "a";
      }
      continue;
    }
    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      const following = chars[i + 1];
      out += following && ["\u092A", "\u092B", "\u092C", "\u092D", "\u092E"].includes(following) ? "m" : "n";
      continue;
    }
    if (ch === VISARGA) {
      out += "h";
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(MATRAS, ch)) {
      out += MATRAS[ch];
      continue;
    }
    if (/[a-zA-Z0-9]/.test(ch)) {
      out += ch.toLowerCase();
    }
  }
  return out;
}

export function transliterateSlug(text = "") {
  if (!text) return "";
  const words = String(text)
    .trim()
    .split(/[\s\-_/|,.;:!?'"()[\]{}]+/)
    .filter(Boolean);

  return words
    .map((w) => transliterateWord(w))
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120)
    .replace(/-$/g, "");
}
