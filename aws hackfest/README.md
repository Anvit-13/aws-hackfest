# Password & Digital Hygiene Strength Auditor

A 100% client-side **Password & Digital Hygiene Strength Auditor (PS-12)** paired with an interactive **Cyber Escape Room**, built with **Vite + React** and zero extra dependencies.

> **Privacy First:** Passwords and hygiene answers never leave your browser and are never saved to `localStorage`, cookies, or any backend database.

---

## Features

### 1. Guided 3-Step Security Wizard
- **Step 1 — Password Input:** Glassmorphic input with show/hide toggle and live entropy & pattern micro-feedback while typing.
- **Step 2 — 8-Point Digital Hygiene Audit:** One-at-a-time Yes/No habit Q&A (40 pts total) covering password reuse, 2FA/MFA, password managers, public Wi-Fi, plaintext storage, phishing links, security updates, and shared computers.
- **Step 3 — Live-Editable Security Report:** KPI dashboard with an inline SVG score ring, brute-force crack-time estimates, live HIBP breach status, and instant updates whenever you edit the password or toggle any habit.

### 2. Cryptographic & Pattern Analysis (`src/utils/analyzer.js`)
- **Pool Entropy & Shannon Entropy** (total bits & bits/character) mapped to `0–60 pts`.
- **L33t Normalization** (`@→a, 0→o, 3→e, $→s, 1→i, !→i`) with trailing digit/symbol stripping.
- **Wordlist Check:** Built-in common password `Set` merged automatically with `public/wordlists/10k-most-common.txt` (SecLists 10k).
- **8 Pattern-Weakness Penalties:** Common match, l33t/stripped match, keyboard walks, ASCII sequences, repeating chars/chunks, predictable `Word+Digits` structure, year/date/4+ digit runs, and low character variety (`< 50%`).
- **Hacker POV Highlighter:** Color-coded token breakdown (`red` = dict/l33t, `orange` = walk/date/seq, `yellow` = repeat/tail, `green` = strong).
- **3-Tier Crack-Time Estimator:** Online (`10/s`), Standard Laptop (`1M/s`), and GPU Cluster (`10B/s`).

### 3. Upgrades, Comparison & Breach Check
- **Auto-Run HIBP Breach Check (k-Anonymity):** Debounced (`500ms`) lookup that hashes locally with `SHA-1` via `crypto.subtle.digest` and sends **only the first 5 hex characters** to `https://api.pwnedpasswords.com/range/{prefix}`.
- **Dual Upgrade Options:**
  - **Smart Upgrade (`generateSimilarStrongPassword`):** Keeps your base word, mixes casing unpredictably, strips weak years/sequences, and strengthens with `crypto.getRandomValues()`.
  - **Random Passphrase (`generatePassphrase`):** Cryptographically random diceware passphrase (3–6 words + number + symbol).
- **6-Row Comparison Table:** Side-by-side comparison of Score, Pool Entropy, Shannon Entropy, Length & Variety, Penalties, and GPU Crack Time with color-coded deltas.
- **Prioritized Fixes & Copyable Report:** Actionable fix cards with projected score (`X → Y`), `+pts` badges, real-world **Security Impact** explanations, and a one-click **Copy Audit Report** button.

### 4. Interactive Cyber Escape Room (`src/components/EscapeRoom.jsx`)
- **5 Real-World Rooms (1,000 XP Total):**
  1. Password Vault
  2. Phishing Lab
  3. OTP & Social Engineering
  4. Public Wi-Fi Maze
  5. Digital Identity Rescue
- Includes **AI Cyber Mentor** hints, badges, pure-CSS confetti celebrations (with a **Reduce Animations** toggle), and a **Deep-Dive Breakdown** explaining how each attack works in real life with a Golden Rule takeaway.

---

## Privacy & Data Storage

| Data | Where It Lives | Saved Permanently? |
| --- | --- | --- |
| Password input | React memory (`useState`) | **No** (cleared on refresh) |
| 8 Hygiene answers | React memory (`useState`) | **No** (cleared on refresh) |
| HIBP check | Local `SHA-1` hash → only 5-char prefix sent to API | **No** |
| Clipboard | Only when clicking **Copy** / **Copy Audit Report** | User-triggered only |
| Escape Room progress | Browser `localStorage` (`escape_room_state_v1`) | Game state only (cleared on **Play Again**) |

---

## Project Structure

```text
aws hackfest/
├── public/
│   └── wordlists/
│       └── 10k-most-common.txt   # SecLists 10k common passwords
├── src/
│   ├── components/
│   │   ├── Auditor.jsx           # 3-step wizard & live-editable KPI report
│   │   ├── EscapeRoom.jsx        # 5-room interactive Cyber Escape Room
│   │   └── EscapeRoom.css        # Escape Room layout & pure CSS confetti
│   ├── data/
│   │   └── escapeRoomData.js     # Room scenarios, hints & deep-dive guides
│   ├── utils/
│   │   └── analyzer.js           # Entropy, patterns, crack-time, HIBP & generators
│   ├── App.jsx                   # Renders <Auditor />
│   └── index.css                 # Base dark-slate styling
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

```bash
cd "aws hackfest"
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173/`).

### Production Build

```bash
npm run build
npm run preview
```

---

## Tech Stack
- **React 19** + **Vite 8**
- Plain CSS (no external UI or animation libraries)
- Web Crypto API (`crypto.getRandomValues` & `crypto.subtle.digest`)
- Have I Been Pwned Pwned Passwords API (k-anonymity)
