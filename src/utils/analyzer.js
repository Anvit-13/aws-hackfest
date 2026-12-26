// Pure Password & Digital Hygiene analysis utilities (100% client-side)

export const COMMON_PASSWORDS = [
  'password', 'password1', 'password123', 'passw0rd', 'p@ssword', 'p@ssw0rd',
  '123456', '12345678', '123456789', '1234567890', '12345', '1234', '1234567',
  'qwerty', 'qwerty123', 'qwertyuiop', 'asdfgh', 'asdfghjkl', 'zxcvbn', 'zxcvbnm',
  'admin', 'admin123', 'administrator', 'root', 'toor', 'guest', 'user', 'test',
  'welcome', 'welcome1', 'welcome123', 'letmein', 'monkey', 'dragon', 'master',
  'iloveyou', 'sunshine', 'princess', 'football', 'baseball', 'soccer', 'cricket',
  'shadow', 'superman', 'batman', 'michael', 'jennifer', 'thomas', 'jordan',
  'india', 'india123', 'indian', 'bharat', 'mumbai', 'delhi', 'bangalore',
  'pakistan', 'london', 'paris', 'america', 'canada', 'trustno1', 'starwars',
  'pokemon', 'ninja', 'mustang', 'access', 'login', 'secret', 'hunter2',
  'charlie', 'donald', 'andrew', 'robert', 'daniel', 'matthew', 'anthony',
  'coffee', 'summer', 'winter', 'spring', 'autumn', 'flower', 'purple', 'orange',
  'silver', 'golden', 'freedom', 'whatever', 'nothing', 'hello', 'hello123',
  'abc123', 'abcd1234', '111111', '000000', '654321', '666666', '888888',
  '999999', '121212', '112233', '123123', '1q2w3e4r', '1qaz2wsx', 'qazwsx',
  'zaq12wsx', 'password!', 'changeme', 'default', 'system', 'server', 'oracle',
];

export const createBaseCommonSet = () => new Set(COMMON_PASSWORDS.map((w) => w.toLowerCase()));

export const HYGIENE_QUESTIONS = [
  {
    id: 'reuse',
    question: 'Do you reuse passwords across multiple sites?',
    why: 'If one site is breached, attackers immediately try the same password on your email and banking.',
    goodAnswer: false,
    points: 8,
    fixTitle: 'Stop reusing passwords',
    fixDesc: 'Use a unique password for every account so a single breach cannot cascade.',
    impact: '+8 pts. Blocks credential stuffing so a breach on one site never unlocks your email or banking.',
  },
  {
    id: 'mfa',
    question: 'Do you use 2FA / MFA on email and banking?',
    why: 'A second factor blocks automated credential-stuffing attacks even if your password leaks.',
    goodAnswer: true,
    points: 8,
    fixTitle: 'Enable 2FA / MFA',
    fixDesc: 'Turn on authenticator-app TOTP or hardware keys for email, banking, and primary socials.',
    impact: '+8 pts. Blocks unauthorized logins even if an attacker steals your exact password.',
  },
  {
    id: 'manager',
    question: 'Do you use a dedicated password manager?',
    why: 'Password managers generate and store long random passwords so you only remember one master passphrase.',
    goodAnswer: true,
    points: 5,
    fixTitle: 'Adopt a password manager',
    fixDesc: 'Switch to a reputable manager (e.g., Bitwarden, 1Password, Apple Passwords).',
    impact: '+5 pts. Enables unique 16+ char random passwords per site without having to memorize them.',
  },
  {
    id: 'wifi',
    question: 'Do you use public Wi-Fi without a VPN?',
    why: 'Unencrypted café or airport networks expose traffic to interception and rogue hotspots.',
    goodAnswer: false,
    points: 4,
    fixTitle: 'Avoid unprotected public Wi-Fi',
    fixDesc: 'Use mobile data or a trusted VPN when connecting on public networks.',
    impact: '+4 pts. Stops eavesdropping and man-in-the-middle (MITM) interception on café/airport networks.',
  },
  {
    id: 'plaintext',
    question: 'Do you save or share passwords in plain notes or chat?',
    why: 'Chat histories, emails, and plain notes are rarely encrypted and often synced everywhere.',
    goodAnswer: false,
    points: 5,
    fixTitle: 'Remove passwords from notes/chat',
    fixDesc: 'Delete plaintext credentials from WhatsApp, email, Slack, and unencrypted note apps.',
    impact: '+5 pts. Prevents instant account exposure if your chat app, email, or cloud notes are compromised.',
  },
  {
    id: 'phishing',
    question: 'Do you click login links from unknown emails or SMS?',
    why: 'Phishing links imitate trusted login pages to harvest your password and 2FA codes.',
    goodAnswer: false,
    points: 4,
    fixTitle: 'Stop clicking unknown login links',
    fixDesc: 'Navigate directly to bookmarks or type the official domain manually.',
    impact: '+4 pts. Stops fake login pages from harvesting your credentials and one-time codes.',
  },
  {
    id: 'updates',
    question: 'Do you install OS and browser security updates promptly?',
    why: 'Delayed updates leave known vulnerabilities open to drive-by exploits and malware.',
    goodAnswer: true,
    points: 3,
    fixTitle: 'Enable automatic security updates',
    fixDesc: 'Keep your OS, browser, and mobile apps patched as soon as updates release.',
    impact: '+3 pts. Blocks infostealer malware and browser exploits targeting unpatched vulnerabilities.',
  },
  {
    id: 'shared',
    question: 'Do you save logins on shared or public computers?',
    why: 'Saved browser sessions and autofill entries can be abused by the next person on that device.',
    goodAnswer: false,
    points: 3,
    fixTitle: 'Never save logins on shared devices',
    fixDesc: 'Use incognito/private windows and always sign out on public or borrowed computers.',
    impact: '+3 pts. Prevents session hijacking and autofill abuse by the next user on that PC.',
  },
];

export const HYGIENE_ITEMS = HYGIENE_QUESTIONS.map((q) => ({
  id: q.id,
  label: q.fixTitle,
  points: q.points,
  description: q.fixDesc,
}));

const KEYBOARD_WALKS = [
  'qwerty', 'wertyu', 'ertyui', 'rtyuio', 'tyuiop',
  'asdfgh', 'asdf', 'sdfghj', 'dfghjk', 'fghjkl',
  'zxcvbn', 'zxcv', 'xcvbnm',
  '12345', '23456', '34567', '45678', '56789', '67890',
  '09876', '98765', '87654', '76543', '65432', '54321',
  '1qaz2wsx', '1q2w3e4r', 'qazwsx', 'wsxedc', 'poiuyt', 'lkjhgf', 'mnbvcx',
];

const DICEWARE_WORDS = [
  'amber', 'anchor', 'atlas', 'autumn', 'bamboo', 'beacon', 'breeze', 'canyon',
  'cedar', 'cinder', 'cipher', 'cobalt', 'comet', 'copper', 'coral', 'cosmos',
  'crater', 'dagger', 'delta', 'desert', 'drift', 'ember', 'falcon', 'fjord',
  'forest', 'frost', 'galaxy', 'glacier', 'granite', 'harbor', 'horizon', 'indigo',
  'island', 'ivory', 'jasper', 'jungle', 'kernel', 'lantern', 'linen', 'lotus',
  'magnet', 'mango', 'marble', 'meadow', 'meteor', 'mirror', 'monsoon', 'nebula',
  'nectar', 'nickel', 'nomad', 'ocean', 'olive', 'onyx', 'orbit', 'orchid',
  'osprey', 'oxygen', 'palace', 'pebble', 'pepper', 'phoenix', 'planet', 'plasma',
  'prism', 'pulse', 'quartz', 'quiver', 'raven', 'redwood', 'ripple', 'river',
  'rocket', 'saffron', 'sahara', 'salmon', 'saturn', 'shadow', 'signal', 'silver',
  'solstice', 'sparrow', 'spiral', 'spruce', 'summit', 'sunset', 'temple', 'thistle',
  'thunder', 'timber', 'topaz', 'torrent', 'tundra', 'turbine', 'umber', 'valley',
  'velvet', 'vertex', 'violet', 'voyager', 'walnut', 'willow', 'winter', 'zenith',
];

const SYMBOLS = ['!', '@', '#', '$', '%', '&', '*', '?'];

export function normalizeL33t(str) {
  const mapped = str
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/\$/g, 's')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i');
  return mapped.replace(/[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]+$/g, '');
}

export function calcPoolEntropy(password) {
  if (!password) return { poolSize: 0, bits: 0 };
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/\d/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;
  const bits = poolSize > 0 ? password.length * Math.log2(poolSize) : 0;
  return { poolSize, bits };
}

export function calcShannonEntropy(password) {
  if (!password) return { perChar: 0, total: 0 };
  const freq = {};
  for (const ch of password) {
    freq[ch] = (freq[ch] || 0) + 1;
  }
  const len = password.length;
  let perChar = 0;
  for (const count of Object.values(freq)) {
    const p = count / len;
    perChar -= p * Math.log2(p);
  }
  return { perChar, total: perChar * len };
}

function findAsciiSequences(password) {
  const matches = [];
  let i = 0;
  while (i < password.length - 2) {
    const d1 = password.charCodeAt(i + 1) - password.charCodeAt(i);
    if (d1 === 1 || d1 === -1) {
      let j = i + 2;
      while (j < password.length && password.charCodeAt(j) - password.charCodeAt(j - 1) === d1) {
        j++;
      }
      if (j - i >= 3) {
        matches.push({ start: i, end: j, text: password.slice(i, j) });
        i = j;
        continue;
      }
    }
    i++;
  }
  return matches;
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds > 1e18) return 'Centuries+';
  if (seconds < 0.001) return 'Instant';
  if (seconds < 1) return `${Math.max(1, Math.round(seconds * 1000))} ms`;
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const mins = seconds / 60;
  if (mins < 60) return `${Math.round(mins)} min`;
  const hours = mins / 60;
  if (hours < 24) return `${Math.round(hours)} hrs`;
  const days = hours / 24;
  if (days < 365) return `${Math.round(days)} days`;
  const years = days / 365.25;
  if (years < 1000) return `${Math.round(years)} yrs`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)}k yrs`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M yrs`;
  return `${(years / 1e9).toFixed(1)}B+ yrs`;
}

export function estimateCrackTimes(effectiveEntropyBits) {
  const guesses = Math.pow(2, Math.max(0, effectiveEntropyBits));
  return {
    guesses,
    online: formatDuration(guesses / 10),
    laptop: formatDuration(guesses / 1e6),
    gpu: formatDuration(guesses / 1e10),
  };
}

function buildTokens(password, flags) {
  if (!password) return [];
  const len = password.length;
  // Priority: red (3) > orange (2) > yellow (1) > green (0)
  const marks = Array.from({ length: len }, () => ({
    priority: 0,
    color: 'green',
    reason: 'Strong / unflagged',
  }));

  const mark = (start, end, priority, color, reason) => {
    for (let i = Math.max(0, start); i < Math.min(len, end); i++) {
      if (priority > marks[i].priority) {
        marks[i] = { priority, color, reason };
      }
    }
  };

  // Exact or l33t dictionary match
  if (flags.exactCommon) {
    mark(0, len, 3, 'red', 'Exact match in common password wordlist');
  } else if (flags.l33tCommon) {
    const strippedLen = password.replace(/[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]+$/g, '').length;
    mark(0, strippedLen || len, 3, 'red', 'L33t / stripped match in common wordlist');
    if (strippedLen > 0 && strippedLen < len) {
      mark(strippedLen, len, 1, 'yellow', 'Predictable trailing digits/symbols');
    }
  }

  // Keyboard walks
  const lower = password.toLowerCase();
  for (const walk of KEYBOARD_WALKS) {
    let idx = lower.indexOf(walk);
    while (idx !== -1) {
      mark(idx, idx + walk.length, 2, 'orange', `Keyboard walk ("${walk}")`);
      idx = lower.indexOf(walk, idx + 1);
    }
  }

  // Sequential ASCII runs
  for (const seq of flags.sequences) {
    mark(seq.start, seq.end, 2, 'orange', `ASCII sequence ("${seq.text}")`);
  }

  // Dates / years / 4+ digit runs
  const dateRegex = /(19[5-9]\d|20[0-2]\d|\d{4,})/g;
  let m;
  while ((m = dateRegex.exec(password)) !== null) {
    mark(m.index, m.index + m[0].length, 2, 'orange', `Year/date or 4+ digits ("${m[0]}")`);
  }

  // Repeating chars/chunks
  const repeatRegex = /(.)\1{2,}|(.{2,})\2+/g;
  while ((m = repeatRegex.exec(password)) !== null) {
    mark(m.index, m.index + m[0].length, 1, 'yellow', `Repeating pattern ("${m[0]}")`);
  }

  // Trailing symbols on predictable structure
  if (flags.predictableStruct) {
    const tailMatch = /[\d!@#$%^&*]+$/.exec(password);
    if (tailMatch) {
      mark(tailMatch.index, len, 1, 'yellow', 'Trailing digits/symbols');
    }
  }

  // Merge adjacent segments with same color + reason
  const tokens = [];
  for (let i = 0; i < len; i++) {
    const cur = marks[i];
    const last = tokens[tokens.length - 1];
    if (last && last.color === cur.color && last.reason === cur.reason) {
      last.text += password[i];
    } else {
      tokens.push({ text: password[i], color: cur.color, reason: cur.reason });
    }
  }
  return tokens;
}

export function analyzePassword(password, commonSet = createBaseCommonSet()) {
  if (!password) {
    return {
      password: '',
      length: 0,
      poolSize: 0,
      poolEntropy: 0,
      shannonPerChar: 0,
      shannonTotal: 0,
      effectiveEntropy: 0,
      varietyRatio: 0,
      baseScore: 0,
      penaltyTotal: 0,
      score: 0,
      penalties: [],
      wordlistStatus: 'Clean',
      tokens: [],
      crackTimes: estimateCrackTimes(0),
    };
  }

  const length = password.length;
  const { poolSize, bits: poolEntropy } = calcPoolEntropy(password);
  const { perChar: shannonPerChar, total: shannonTotal } = calcShannonEntropy(password);
  const uniqueChars = new Set(password).size;
  const varietyRatio = uniqueChars / length;

  // Use the lower of pool and shannon*1.25 capped at pool to stay realistic
  const effectiveEntropy = Math.max(0, Math.min(poolEntropy, Math.max(shannonTotal, poolEntropy * 0.7)));
  const baseScore = Math.min(60, (effectiveEntropy / 80) * 60);

  const penalties = [];
  const lower = password.toLowerCase();
  const normalized = normalizeL33t(password);

  const exactCommon = commonSet.has(lower);
  const l33tCommon = !exactCommon && normalized.length > 0 && commonSet.has(normalized);
  const walkFound = KEYBOARD_WALKS.find((w) => lower.includes(w));
  const sequences = findAsciiSequences(password);
  const hasRepeat = /(.)\1{2,}/.test(password) || /(.{2,})\1+/.test(password);
  const predictableStruct = /^[A-Z][a-z]+[\d!@#$%^&*]+$/.test(password);
  const hasDateOrDigits = /(19[5-9]\d|20[0-2]\d|\d{4,})/.test(password);
  const lowVariety = varietyRatio < 0.5;

  if (exactCommon) {
    penalties.push({
      id: 'exact_common',
      title: 'Common Password Match',
      gain: 25,
      penalty: -25,
      description: 'Found directly in common breached password lists. Replace immediately.',
      impact: 'Removes your password from automated leaked-list attacks. Eliminates instant GPU cracks.',
    });
  } else if (l33tCommon) {
    penalties.push({
      id: 'l33t_common',
      title: 'L33t / Stripped Common Word',
      gain: 20,
      penalty: -20,
      description: `Normalizes to "${normalized}", which is in common wordlists.`,
      impact: 'Removes your password from automated leaked-list attacks. Eliminates instant GPU cracks.',
    });
  }

  if (walkFound) {
    penalties.push({
      id: 'keyboard_walk',
      title: 'Keyboard Walk Pattern',
      gain: 15,
      penalty: -15,
      description: `Contains predictable keyboard sequence "${walkFound}".`,
      impact: 'Stops spatial cracking bots from guessing sequences in milliseconds, multiplying combinations exponentially.',
    });
  }

  if (sequences.length > 0) {
    penalties.push({
      id: 'ascii_sequence',
      title: 'Sequential Characters',
      gain: 10,
      penalty: -10,
      description: `Contains ASCII run "${sequences[0].text}".`,
      impact: 'Stops spatial cracking bots from guessing sequences in milliseconds, multiplying combinations exponentially.',
    });
  }

  if (hasRepeat) {
    penalties.push({
      id: 'repeating_chars',
      title: 'Repeating Characters / Chunks',
      gain: 10,
      penalty: -10,
      description: 'Repeated characters or substrings reduce real-world unpredictability.',
      impact: 'Removes repeating patterns that shrink the real search space even on long passwords.',
    });
  }

  if (predictableStruct) {
    penalties.push({
      id: 'predictable_structure',
      title: 'Predictable Word+Digits Structure',
      gain: 10,
      penalty: -10,
      description: 'Matches CapitalizedWord + trailing numbers/symbols pattern attackers try first.',
      impact: 'Eliminates predictable [Word][Year][Symbol] masks. Swapping a year for a random word adds ~10–15 bits of real entropy.',
    });
  }

  if (hasDateOrDigits) {
    penalties.push({
      id: 'date_digits',
      title: 'Year / Date or Long Digit Run',
      gain: 10,
      penalty: -10,
      description: 'Years (1950–2029) and 4+ consecutive digits are easily guessed.',
      impact: 'Eliminates predictable [Word][Year][Symbol] masks. Swapping a year for a random word adds ~10–15 bits of real entropy.',
    });
  }

  if (lowVariety) {
    penalties.push({
      id: 'low_variety',
      title: 'Low Character Variety',
      gain: 10,
      penalty: -10,
      description: `Unique character ratio is ${(varietyRatio * 100).toFixed(0)}% (recommended ≥ 50%).`,
      impact: 'Removes repeating patterns that shrink the real search space even on long passwords.',
    });
  }

  const penaltyTotal = penalties.reduce((sum, p) => sum + p.penalty, 0);
  const score = Math.round(Math.max(0, Math.min(60, baseScore + penaltyTotal)));

  // Advisory fix for short passwords (< 16 chars) without double-penalizing the score math
  if (length > 0 && length < 16) {
    penalties.push({
      id: 'short_password',
      title: 'Short Password (< 16 characters)',
      gain: Math.max(5, Math.min(15, 16 - length)),
      penalty: 0,
      description: `Currently ${length} chars. Aim for 16+ characters (or a 4-word passphrase).`,
      impact: 'Length beats complexity (NIST standard). Jumping from 8 to 16 random chars multiplies crack difficulty by trillions.',
    });
  }

  // Crack time uses effective entropy reduced proportionally by penalties
  const adjustedEntropy = Math.max(0, effectiveEntropy + penaltyTotal * 0.8);
  const crackTimes = estimateCrackTimes(adjustedEntropy);

  const tokens = buildTokens(password, {
    exactCommon,
    l33tCommon,
    sequences,
    predictableStruct,
  });

  return {
    password,
    length,
    poolSize,
    poolEntropy,
    shannonPerChar,
    shannonTotal,
    effectiveEntropy,
    varietyRatio,
    baseScore: Math.round(baseScore),
    penaltyTotal,
    score,
    penalties,
    wordlistStatus: exactCommon || l33tCommon ? 'Flagged' : 'Clean',
    tokens,
    crackTimes,
  };
}

export function analyzeSecurity(password, hygieneAnswers = {}, commonSet = createBaseCommonSet()) {
  const analysis = analyzePassword(password, commonSet);
  let hygieneScore = 0;
  const hygieneFixes = [];
  for (const q of HYGIENE_QUESTIONS) {
    if (hygieneAnswers[q.id] === q.goodAnswer) {
      hygieneScore += q.points;
    } else {
      hygieneFixes.push({
        id: `hygiene_${q.id}`,
        title: q.fixTitle,
        gain: q.points,
        description: q.fixDesc,
        impact: q.impact,
      });
    }
  }
  const fixes = [...analysis.penalties, ...hygieneFixes].sort((a, b) => b.gain - a.gain);
  return {
    analysis,
    hygieneScore,
    totalScore: analysis.score + hygieneScore,
    fixes,
  };
}

export function calcHygieneScore(checkedMap) {
  let score = 0;
  const fixes = [];
  for (const item of HYGIENE_ITEMS) {
    if (checkedMap[item.id]) {
      score += item.points;
    } else {
      fixes.push({
        id: `hygiene_${item.id}`,
        title: item.label,
        gain: item.points,
        description: item.description,
      });
    }
  }
  return { score, fixes };
}

export function getStatusMeta(totalScore) {
  if (totalScore >= 75) return { label: 'Fortress', color: '#22c55e', key: 'green' };
  if (totalScore >= 40) return { label: 'Decent', color: '#f59e0b', key: 'amber' };
  return { label: 'Vulnerable', color: '#ef4444', key: 'red' };
}

export function generatePassphrase(wordCount = 4) {
  const count = Math.max(3, Math.min(6, Number(wordCount) || 4));
  const buf = new Uint32Array(count + 2);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 1e9);
  }
  const words = [];
  for (let i = 0; i < count; i++) {
    words.push(DICEWARE_WORDS[buf[i] % DICEWARE_WORDS.length]);
  }
  const num = 10 + (buf[count] % 90);
  const sym = SYMBOLS[buf[count + 1] % SYMBOLS.length];
  return `${words.join('-')}-${num}${sym}`;
}

export function generateSimilarStrongPassword(password = '') {
  const seps = ['-', '_', '!', '#', '@', '*'];
  const randInts = (n) => {
    const arr = new Uint32Array(n);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < n; i++) arr[i] = Math.floor(Math.random() * 1e9);
    }
    return arr;
  };
  const r = randInts(12);

  // Strip weak trailing years (1950–2026) and common ASCII sequences / digits
  const cleaned = String(password || '')
    .replace(/(19[5-9]\d|20[0-2]\d)+$/g, '')
    .replace(/(012|123|234|345|456|567|678|789|890|987|876|765|654|543|432|321|abc|bcd|cde|xyz|zyx|qwerty|asdf|zxcv)+$/gi, '');

  // Extract main alphabetic base word(s)
  const alphaParts = cleaned.match(/[a-zA-Z]{2,}/g) || [];
  let base = alphaParts.length > 0
    ? alphaParts[0].toLowerCase().slice(0, 10)
    : DICEWARE_WORDS[r[0] % DICEWARE_WORDS.length];

  // Unpredictably mix casing (avoid simple Capital+word)
  if (base.length >= 3) {
    const upperIdx = 1 + (r[1] % (base.length - 1));
    base = base
      .split('')
      .map((ch, idx) => (idx === upperIdx ? ch.toUpperCase() : ch.toLowerCase()))
      .join('');
    // Optionally flip one more non-first letter for longer words
    if (base.length >= 6 && r[2] % 2 === 0) {
      const secondIdx = 1 + (r[3] % (base.length - 1));
      base = base.slice(0, secondIdx) + base[secondIdx].toUpperCase() + base.slice(secondIdx + 1);
    }
  } else {
    base = base.toLowerCase() + (base.length > 1 ? base[1].toUpperCase() : '');
  }

  // Pick 2 distinct unrelated diceware words
  const w1Idx = r[4] % DICEWARE_WORDS.length;
  let w2Idx = r[5] % DICEWARE_WORDS.length;
  if (w2Idx === w1Idx) w2Idx = (w2Idx + 1) % DICEWARE_WORDS.length;
  const w1 = DICEWARE_WORDS[w1Idx];
  const w2Raw = DICEWARE_WORDS[w2Idx];
  // Capitalize first letter of second word for variety (e.g., anVit#49-orbit_Cedar!82)
  const w2 = w2Raw[0].toUpperCase() + w2Raw.slice(1);

  // Pick 3 random separators & 2 non-sequential 2-digit numbers
  const s1 = seps[r[6] % seps.length];
  const s2 = seps[(r[7] % (seps.length - 1)) === (r[6] % seps.length) ? (r[7] + 1) % seps.length : r[7] % seps.length];
  const s3 = seps[r[8] % seps.length];
  const s4 = seps[r[9] % seps.length];

  const safeTwoDigit = (seed) => {
    const a = 2 + (seed % 7); // 2..8
    let b = (seed >>> 4) % 10;
    if (Math.abs(b - a) <= 1) b = (a + 3) % 10;
    return `${a}${b}`;
  };
  const n1 = safeTwoDigit(r[10]);
  const n2 = safeTwoDigit(r[11]);

  // Format: base + s1 + n1 + s2 + w1 + s3 + w2 + s4 + n2 (e.g., anVit#49-orbit_Cedar!82)
  return `${base}${s1}${n1}${s2}${w1}${s3}${w2}${s4}${n2}`;
}

export async function checkHIBP(password) {
  if (!password) return { count: 0, pwned: false };
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-1', data);
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

  const prefix = hashHex.slice(0, 5);
  const suffix = hashHex.slice(5);

  const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
  if (!res.ok) {
    throw new Error(`HIBP API returned HTTP ${res.status}`);
  }
  const text = await res.text();
  const lines = text.split('\n');
  for (const line of lines) {
    const [hashSuffix, countStr] = line.trim().split(':');
    if (hashSuffix === suffix) {
      const count = parseInt(countStr, 10) || 0;
      return { count, pwned: count > 0, prefix };
    }
  }
  return { count: 0, pwned: false, prefix };
}

