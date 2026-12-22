import { useEffect, useMemo, useState } from 'react';
import {
  HYGIENE_QUESTIONS,
  analyzePassword,
  analyzeSecurity,
  checkHIBP,
  createBaseCommonSet,
  generatePassphrase,
  generateSimilarStrongPassword,
  getStatusMeta,
} from '../utils/analyzer';

import EscapeRoom from './EscapeRoom';

const DEMOS = [
  { label: 'Weak', value: 'P@ssw0rd2024!' },
  { label: 'Medium', value: 'Coffee_Time99' },
  { label: 'Strong', value: 'trapezoid-cedar-velvet-8!' },
];

const INITIAL_HYGIENE = {
  reuse: true,
  mfa: false,
  manager: false,
  wifi: true,
  plaintext: true,
  phishing: false,
  updates: false,
  shared: false,
};

export default function Auditor() {
  const [step, setStep] = useState('landing'); // 'landing' | 'hygiene' | 'analyzing' | 'report'
  const [questionIndex, setQuestionIndex] = useState(0);

  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [commonSet, setCommonSet] = useState(() => createBaseCommonSet());
  const [wordlistLoaded, setWordlistLoaded] = useState(false);

  const [hygieneAnswers, setHygieneAnswers] = useState(INITIAL_HYGIENE);

  const [hibpState, setHibpState] = useState({ loading: false, result: null, error: null });
  const [upgraded, setUpgraded] = useState('');
  const [similarUpgrade, setSimilarUpgrade] = useState('');
  const [copiedMsg, setCopiedMsg] = useState('');

  const [activeTab, setActiveTab] = useState('generator');
  const [wordCount, setWordCount] = useState(4);
  const [genValue, setGenValue] = useState(() => generatePassphrase(4));
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('copper-mango-orbit-74!');
  const [oldPwdEdited, setOldPwdEdited] = useState(false);

  // Load optional extended 10k wordlist without crashing if missing
  useEffect(() => {
    let cancelled = false;
    fetch('/wordlists/10k-most-common.txt')
      .then((res) => (res.ok ? res.text() : null))
      .then((text) => {
        if (!text || cancelled) return;
        const next = createBaseCommonSet();
        for (const line of text.split(/\r?\n/)) {
          const w = line.trim().toLowerCase();
          if (w) next.add(w);
        }
        setCommonSet(next);
        setWordlistLoaded(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Analyzing spinner delay (600ms)
  useEffect(() => {
    if (step !== 'analyzing') return;
    const t = setTimeout(() => setStep('report'), 600);
    return () => clearTimeout(t);
  }, [step]);

  // Auto-run HIBP k-anonymity check (debounced 500ms) whenever report is visible & password changes
  useEffect(() => {
    if (step !== 'report' || !password) {
      setHibpState({ loading: false, result: null, error: null });
      return;
    }
    let isCancelled = false;
    setHibpState({ loading: true, result: null, error: null });
    const timer = setTimeout(() => {
      checkHIBP(password)
        .then((result) => {
          if (!isCancelled) setHibpState({ loading: false, result, error: null });
        })
        .catch((err) => {
          if (!isCancelled) setHibpState({ loading: false, result: null, error: err?.message || 'Offline' });
        });
    }, 500);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [step, password]);

  // Keep Compare tab oldPwd synced to current tested password unless manually edited
  useEffect(() => {
    if (!oldPwdEdited || activeTab === 'compare') {
      if (!oldPwdEdited) setOldPwd(password);
    }
  }, [password, activeTab, oldPwdEdited]);

  // Keep Compare tab newPwd synced to generated upgrade when available
  useEffect(() => {
    if (upgraded) setNewPwd(upgraded);
  }, [upgraded]);

  // Regenerate Option 1 (Smart Upgrade) automatically whenever password changes
  useEffect(() => {
    setSimilarUpgrade(generateSimilarStrongPassword(password));
  }, [password]);

  const security = useMemo(
    () => analyzeSecurity(password, hygieneAnswers, commonSet),
    [password, hygieneAnswers, commonSet],
  );
  const { analysis, hygieneScore, totalScore, fixes } = security;
  const status = getStatusMeta(totalScore);

  const compareOld = useMemo(() => analyzePassword(oldPwd, commonSet), [oldPwd, commonSet]);
  const compareNew = useMemo(() => analyzePassword(newPwd, commonSet), [newPwd, commonSet]);

  const flashCopy = (text, label) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(''), 1800);
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    setOldPwdEdited(false);
    setHibpState({ loading: false, result: null, error: null });
  };

  const handleAnswerWizard = (answeredYes) => {
    const q = HYGIENE_QUESTIONS[questionIndex];
    setHygieneAnswers((prev) => ({ ...prev, [q.id]: answeredYes }));
    if (questionIndex < HYGIENE_QUESTIONS.length - 1) {
      setQuestionIndex((i) => i + 1);
    } else {
      setStep('analyzing');
    }
  };

  const handleBack = () => {
    if (questionIndex > 0) {
      setQuestionIndex((i) => i - 1);
    } else {
      setStep('landing');
    }
  };

  const handleHibpCheck = async () => {
    if (!password) return;
    setHibpState({ loading: true, result: null, error: null });
    try {
      const result = await checkHIBP(password);
      setHibpState({ loading: false, result, error: null });
    } catch (err) {
      setHibpState({ loading: false, result: null, error: err.message || 'Request failed' });
    }
  };

  const handleCopyReport = () => {
    const lines = [
      'PS-12 Password & Digital Hygiene Audit Report',
      '---------------------------------------------',
      `Total Score: ${totalScore}/100 (${status.label})`,
      `Password Score: ${analysis.score}/60 | Hygiene Score: ${hygieneScore}/40`,
      `Length: ${analysis.length} | Pool Entropy: ${analysis.poolEntropy.toFixed(1)} bits | Shannon: ${analysis.shannonTotal.toFixed(1)} bits (${analysis.shannonPerChar.toFixed(2)}/char)`,
      `Wordlist (${wordlistLoaded ? 'SecLists 10k' : 'Built-in'}): ${analysis.wordlistStatus}`,
      `Crack Time — Online: ${analysis.crackTimes.online} | Laptop: ${analysis.crackTimes.laptop} | GPU Cluster: ${analysis.crackTimes.gpu}`,
      '',
      'Prioritized Fixes:',
      ...(fixes.length
        ? fixes.map((f) => `- [+${f.gain} pts] ${f.title}: ${f.description}`)
        : ['- No critical issues found.']),
    ];
    flashCopy(lines.join('\n'), 'Audit report copied!');
  };

  const currentQ = HYGIENE_QUESTIONS[questionIndex];

  const deltaColor = (val) => (val > 0 ? '#4ade80' : val < 0 ? '#f87171' : '#94a3b8');
  const fmtDelta = (val, suffix = '', digits = 0) => {
    const fixed = digits > 0 ? val.toFixed(digits) : String(val);
    return `${val > 0 ? '+' : ''}${fixed}${suffix}`;
  };
  const oldPenaltyCount = compareOld.penalties.filter((p) => p.penalty < 0).length;
  const newPenaltyCount = compareNew.penalties.filter((p) => p.penalty < 0).length;
  const penaltyCountDelta = newPenaltyCount - oldPenaltyCount;
  const scoreDelta = compareNew.score - compareOld.score;
  const poolDelta = compareNew.poolEntropy - compareOld.poolEntropy;
  const shannonDelta = compareNew.shannonTotal - compareOld.shannonTotal;
  const lenDelta = compareNew.length - compareOld.length;
  const gpuImproved =
    compareNew.crackTimes.guesses > compareOld.crackTimes.guesses
      ? 'Stronger'
      : compareNew.crackTimes.guesses < compareOld.crackTimes.guesses
      ? 'Weaker'
      : 'Same';

  return (
    <div className="auditor-shell">
      <style>{`
        .wiz-shell { position: relative; min-height: calc(100vh - 2.5rem); display: flex; flex-direction: column; gap: 1.5rem; }
        .wiz-bg-glow { position: fixed; inset: 0; pointer-events: none; z-index: 0; background:
          radial-gradient(600px circle at 20% 10%, rgba(34,211,238,0.10), transparent 55%),
          radial-gradient(650px circle at 80% 85%, rgba(52,211,153,0.09), transparent 55%),
          linear-gradient(rgba(56,189,248,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(56,189,248,0.03) 1px, transparent 1px),
          #0b1120; background-size: auto, auto, 44px 44px, 44px 44px, auto; }
        .wiz-layer { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 1.5rem; flex: 1; }
        .wiz-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.65rem; padding: 0.5rem 0; border-bottom: 1px solid rgba(56,189,248,0.12); }
        .wiz-brand-tag { font-size: 0.76rem; color: #94a3b8; font-weight: 600; letter-spacing: 0.03em; }
        .wiz-center { max-width: 720px; width: 100%; margin: 1.25rem auto 0; text-align: center; display: flex; flex-direction: column; gap: 1.35rem; }
        .wiz-title { font-size: clamp(1.75rem, 4vw, 2.55rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.15; margin: 0; color: #f8fafc; }
        .wiz-title-grad { background: linear-gradient(90deg, #22d3ee, #34d399); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .wiz-sub { color: #94a3b8; font-size: 0.98rem; margin: 0 auto; max-width: 560px; }
        .wiz-glass { background: linear-gradient(180deg, rgba(19,28,49,0.92), rgba(15,23,42,0.96)); border: 1px solid rgba(56,189,248,0.22); border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.15rem; box-shadow: 0 0 0 1px rgba(52,211,153,0.06), 0 20px 50px rgba(2,6,23,0.55); }
        .wiz-stepper { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.65rem 1.1rem; font-size: 0.76rem; color: #64748b; padding-bottom: 0.85rem; border-bottom: 1px solid rgba(51,65,85,0.65); }
        .wiz-step-active { color: #22d3ee; font-weight: 700; }
        .wiz-step-done { color: #34d399; font-weight: 600; }
        .wiz-input-wrap { position: relative; display: flex; align-items: center; }
        .wiz-input-lg { width: 100%; background: #0b1120 !important; border: 1px solid rgba(56,189,248,0.28) !important; border-radius: 10px !important; color: #f8fafc !important; padding: 0.9rem 4.6rem 0.9rem 1rem !important; font-size: 1.05rem !important; }
        .wiz-input-lg:focus { outline: none !important; border-color: #22d3ee !important; box-shadow: 0 0 0 3px rgba(34,211,238,0.16); }
        .wiz-eye-btn { position: absolute; right: 0.6rem; background: rgba(30,41,59,0.9); color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 0.32rem 0.65rem; font-size: 0.76rem; font-weight: 600; cursor: pointer; }
        .wiz-eye-btn:hover { border-color: #22d3ee; color: #f8fafc; }
        .wiz-preview { text-align: left; font-size: 0.78rem; min-height: 1.2rem; display: flex; align-items: center; gap: 0.45rem; }
        .wiz-cta-grad { align-self: center; min-width: 240px; padding: 0.85rem 1.75rem; font-size: 0.95rem; font-weight: 700; color: #052e2b; border: none; border-radius: 10px; background: linear-gradient(90deg, #22d3ee, #34d399); cursor: pointer; transition: transform .15s ease, box-shadow .15s ease, opacity .15s ease; }
        .wiz-cta-grad:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 10px 26px rgba(34,211,238,0.25); }
        .wiz-cta-grad:disabled { opacity: 0.45; cursor: not-allowed; }
        .how-section { max-width: 960px; width: 100%; margin: 1.25rem auto 0; text-align: left; }
        .how-heading { text-align: center; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin: 0 0 0.85rem; }
        .how-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.9rem; }
        @media (max-width: 780px) { .how-grid { grid-template-columns: 1fr; } }
        .how-card { background: rgba(15,23,42,0.88); border: 1px solid rgba(56,189,248,0.16); border-radius: 12px; padding: 1.1rem 1.15rem; display: flex; flex-direction: column; gap: 0.4rem; }
        .how-card h3 { margin: 0; font-size: 0.92rem; color: #f8fafc; }
        .how-card p { margin: 0; font-size: 0.82rem; color: #94a3b8; line-height: 1.5; }
        .qa-grad-fill { height: 100%; background: linear-gradient(90deg, #22d3ee, #34d399); transition: width 0.25s ease; }
        .qa-choices { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
        .qa-btn { padding: 1.1rem; font-size: 1.05rem; font-weight: 700; border-radius: 12px; border: 1px solid rgba(56,189,248,0.22); background: #0b1120; color: #f8fafc; cursor: pointer; transition: border-color .15s ease, background .15s ease, transform .1s ease, box-shadow .15s ease; }
        .qa-btn:active { transform: scale(0.97); }
        .qa-btn-yes:hover { border-color: #34d399; background: rgba(52,211,153,0.12); box-shadow: 0 0 20px rgba(52,211,153,0.15); }
        .qa-btn-no:hover { border-color: #22d3ee; background: rgba(34,211,238,0.12); box-shadow: 0 0 20px rgba(34,211,238,0.15); }
        .wiz-back-row { text-align: left; }
        .wiz-back-link { background: transparent; border: none; color: #94a3b8; font-size: 0.85rem; font-weight: 600; cursor: pointer; padding: 0.25rem 0; }
        .wiz-back-link:hover { color: #22d3ee; }
        .escape-banner { max-width: 960px; width: 100%; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.15rem 1.35rem; border-radius: 14px; background: linear-gradient(135deg, rgba(19,28,49,0.92), rgba(30,27,75,0.68)); border: 1px solid rgba(168,85,247,0.35); box-shadow: 0 0 0 1px rgba(34,211,238,0.12), 0 12px 32px rgba(2,6,23,0.45); }
        .escape-left { display: flex; flex-direction: column; gap: 0.35rem; text-align: left; flex: 1; min-width: 240px; }
        .escape-pill { width: fit-content; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; padding: 0.2rem 0.55rem; border-radius: 999px; color: #e9d5ff; background: rgba(168,85,247,0.2); border: 1px solid rgba(168,85,247,0.45); box-shadow: 0 0 12px rgba(168,85,247,0.3); }
        .escape-title { margin: 0; font-size: 1.15rem; font-weight: 800; color: #f8fafc; }
        .escape-tagline { margin: 0; font-size: 0.84rem; color: #cbd5e1; font-style: italic; }
        .escape-cta { padding: 0.72rem 1.35rem; border-radius: 10px; border: none; font-size: 0.9rem; font-weight: 700; color: #f8fafc; cursor: pointer; white-space: nowrap; background: linear-gradient(90deg, #9333ea, #06b6d4); transition: transform .15s ease, box-shadow .15s ease; }
        .escape-cta:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(168,85,247,0.28); }
        .spinner { width: 42px; height: 42px; border: 4px solid #334155; border-top-color: #38bdf8; border-radius: 50%; margin: 0 auto; animation: wiz-spin 0.8s linear infinite; }
        @keyframes wiz-spin { to { transform: rotate(360deg); } }
        .mono { font-family: ui-monospace, Consolas, monospace; }
        .report-topbar { display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center; justify-content: space-between; background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 0.75rem 1rem; }
        .report-pwd-wrap { display: flex; flex: 1; min-width: 240px; gap: 0.4rem; align-items: center; }
        .hyg-row { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; background: #0b1220; border: 1px solid #334155; border-radius: 8px; padding: 0.5rem 0.65rem; }
        .hyg-row-ok { border-color: rgba(34,197,94,0.4); }
        .hyg-q { font-size: 0.82rem; color: #e2e8f0; flex: 1; }
        .hyg-controls { display: flex; align-items: center; gap: 0.35rem; flex-shrink: 0; }
        .yn-pill { padding: 0.22rem 0.55rem; font-size: 0.72rem; font-weight: 700; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #94a3b8; cursor: pointer; }
        .yn-active-ok { background: rgba(34,197,94,0.2); border-color: #22c55e; color: #4ade80; }
        .yn-active-bad { background: rgba(239,68,68,0.2); border-color: #ef4444; color: #f87171; }
        .hyg-pts { font-size: 0.7rem; min-width: 52px; text-align: right; font-weight: 700; }
        /* KPI Report Dashboard */
        .kpi-stepper-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 0.7rem 1rem; }
        .stepper { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; font-size: 0.8rem; color: #94a3b8; }
        .step-chip { padding: 0.22rem 0.6rem; border-radius: 999px; border: 1px solid #334155; background: #0b1220; }
        .step-chip-active { border-color: #38bdf8; color: #e0f2fe; background: rgba(56,189,248,0.14); font-weight: 700; }
        .step-arrow { color: #475569; }
        .kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.85rem; }
        @media (max-width: 1024px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 560px) { .kpi-grid { grid-template-columns: 1fr; } }
        .kpi-card { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 0.95rem 1rem; display: flex; flex-direction: column; justify-content: space-between; gap: 0.45rem; }
        .kpi-ring-wrap { display: flex; align-items: center; gap: 0.85rem; }
        .kpi-big { font-size: 1.55rem; font-weight: 800; line-height: 1.1; color: #f8fafc; }
        .kpi-sub { font-size: 0.75rem; color: #94a3b8; }
        .ws-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: start; }
        @media (max-width: 960px) { .ws-grid { grid-template-columns: 1fr; } }
        .hyg-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
        @media (max-width: 560px) { .hyg-grid-2 { grid-template-columns: 1fr; } }
        .hyg-card { background: #0b1220; border: 1px solid #334155; border-radius: 8px; padding: 0.55rem 0.65rem; display: flex; flex-direction: column; gap: 0.4rem; }
        .hyg-card-ok { border-color: rgba(34,197,94,0.45); }
        .hyg-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.4rem; font-size: 0.78rem; line-height: 1.3; color: #e2e8f0; }
        .fix-scroll { max-height: 430px; overflow-y: auto; padding-right: 0.25rem; }
      `}</style>

      {/* STEP 1: LANDING */}
      {step === 'landing' && (
        <div className="wiz-shell">
          <div className="wiz-bg-glow" aria-hidden="true" />
          <div className="wiz-layer">
            <header className="wiz-topbar">
              <span className="badge badge-green">100% Local Analysis • Zero Data Leaves Your Device</span>
              <span className="wiz-brand-tag">AWS VibeCode • PRMITR</span>
            </header>

            <section className="wiz-center">
              <div>
                <h1 className="wiz-title">
                  Password &amp; Digital Hygiene{' '}
                  <span className="wiz-title-grad">Strength Auditor</span>
                </h1>
                <p className="wiz-sub" style={{ marginTop: '0.6rem' }}>
                  Measure real cryptographic entropy, catch weak patterns against 10,000+ leaked passwords, and audit your daily security habits in seconds.
                </p>
              </div>

              <div className="wiz-glass">
                <div className="wiz-stepper">
                  <span className="wiz-step-active">● Step 1: Enter Password</span>
                  <span>○ Step 2: 8-Point Habit Audit</span>
                  <span>○ Step 3: Live Interactive Report</span>
                </div>

                <div>
                  <div className="wiz-input-wrap">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      className="wiz-input-lg mono"
                      value={password}
                      onChange={(e) => handlePasswordChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && password.trim()) {
                          setQuestionIndex(0);
                          setStep('hygiene');
                        }
                      }}
                      placeholder="Enter a password to audit..."
                      autoComplete="off"
                      spellCheck="false"
                      autoFocus
                    />
                    <button
                      type="button"
                      className="wiz-eye-btn"
                      onClick={() => setShowPwd((s) => !s)}
                    >
                      {showPwd ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  <div className="wiz-preview mono" style={{ marginTop: '0.45rem' }}>
                    {password ? (
                      <>
                        <span style={{ color: '#22d3ee' }}>
                          Entropy: {analysis.poolEntropy.toFixed(1)} bits
                        </span>
                        <span style={{ color: '#475569' }}>•</span>
                        {analysis.penalties.some((p) => p.penalty < 0) ? (
                          <span style={{ color: '#f59e0b' }}>
                            Pattern warning: {analysis.penalties.find((p) => p.penalty < 0).title}
                          </span>
                        ) : (
                          <span style={{ color: '#34d399' }}>
                            No obvious weak patterns detected
                          </span>
                        )}
                      </>
                    ) : (
                      <span style={{ color: '#64748b' }}>Type above for instant entropy &amp; pattern preview</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="wiz-cta-grad"
                  disabled={!password}
                  onClick={() => {
                    setQuestionIndex(0);
                    setStep('hygiene');
                  }}
                >
                  Check Your Score →
                </button>
              </div>
            </section>

            <section className="how-section">
              <h2 className="how-heading">How It Works</h2>
              <div className="how-grid">
                <div className="how-card">
                  <h3>1. Cryptographic Entropy &amp; Patterns</h3>
                  <p>
                    Calculates Shannon &amp; pool entropy bits, checks against 10,000+ common passwords via SecLists, and catches l33t-speak or keyboard walks.
                  </p>
                </div>
                <div className="how-card">
                  <h3>2. 8-Point Digital Hygiene Audit</h3>
                  <p>
                    Evaluate 8 critical daily habits from 2FA &amp; password reuse to public Wi-Fi &amp; shared device security in seconds.
                  </p>
                </div>
                <div className="how-card">
                  <h3>3. Actionable Security Intelligence</h3>
                  <p>
                    Instantly see crack-time estimates, view a color-coded Hacker POV breakdown, test what-if scenarios, and auto-generate uncrackable passphrases.
                  </p>
                </div>
              </div>
            </section>

            {/* Cyber Escape Room Promo Banner */}
            <section className="escape-banner">
              <div className="escape-left">
                <span className="escape-pill">INTERACTIVE GAME</span>
                <h2 className="escape-title">Cyber Escape Room</h2>
                <p className="escape-tagline">
                  Think Smart. Detect Threats. Escape the Digital Trap. — 5 rooms • 1000 XP • 5–10 mins
                </p>
              </div>
              <button
                type="button"
                className="escape-cta"
                onClick={() => setStep('escape')}
              >
                Enter Escape Room →
              </button>
            </section>
          </div>
        </div>
      )}

      {/* CYBER ESCAPE ROOM */}
      {step === 'escape' && <EscapeRoom onExit={() => setStep('landing')} />}

      {/* STEP 2: HYGIENE Q&A (8 QUESTIONS) */}
      {step === 'hygiene' && (
        <div className="wiz-shell">
          <div className="wiz-bg-glow" aria-hidden="true" />
          <div className="wiz-layer">
            <header className="wiz-topbar">
              <span className="badge badge-green">100% Local Analysis • Zero Data Leaves Your Device</span>
              <span className="wiz-brand-tag">AWS VibeCode • PRMITR</span>
            </header>

            <section className="wiz-center" style={{ marginTop: '2.25rem' }}>
              <div className="wiz-glass" style={{ padding: '1.75rem' }}>
                <div className="wiz-stepper">
                  <span className="wiz-step-done">✓ Step 1: Password</span>
                  <span className="wiz-step-active">● Step 2: 8-Point Habit Audit</span>
                  <span>○ Step 3: Report</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#94a3b8' }}>
                    <span>Question {questionIndex + 1} of {HYGIENE_QUESTIONS.length}</span>
                    <span className="badge badge-green mono">+{currentQ.points} pts</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="qa-grad-fill"
                      style={{ width: `${((questionIndex + 1) / HYGIENE_QUESTIONS.length) * 100}%` }}
                    />
                  </div>
                </div>

                <div style={{ padding: '0.85rem 0' }}>
                  <h2 style={{ fontSize: '1.35rem', margin: 0, color: '#f8fafc', lineHeight: 1.35 }}>
                    {currentQ.question}
                  </h2>
                  <p className="muted" style={{ maxWidth: '500px', margin: '0.6rem auto 0', fontSize: '0.88rem' }}>
                    {currentQ.why}
                  </p>
                </div>

                <div className="qa-choices">
                  <button type="button" className="qa-btn qa-btn-yes" onClick={() => handleAnswerWizard(true)}>
                    YES
                  </button>
                  <button type="button" className="qa-btn qa-btn-no" onClick={() => handleAnswerWizard(false)}>
                    NO
                  </button>
                </div>

                <div className="wiz-back-row">
                  <button type="button" className="wiz-back-link" onClick={handleBack}>
                    ← Back
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TRANSITION: ANALYZING */}
      {step === 'analyzing' && (
        <section className="wiz-center" style={{ marginTop: '5rem' }}>
          <div className="spinner" />
          <h2 style={{ margin: 0 }}>Analyzing password &amp; habits...</h2>
          <p className="muted">Computing entropy, checking {wordlistLoaded ? 'SecLists 10k' : 'common'} wordlist, and scoring all 8 habits locally.</p>
        </section>
      )}

      {/* STEP 3: KPI-DRIVEN LIVE-EDITABLE REPORT */}
      {step === 'report' && (() => {
        const ringSize = 68;
        const stroke = 6;
        const r = (ringSize - stroke) / 2;
        const circ = 2 * Math.PI * r;
        const dashOffset = circ - (Math.min(100, Math.max(0, totalScore)) / 100) * circ;
        const upgradeRemaining = Math.max(0, 100 - totalScore);
        return (
        <>
          {/* 1. Top Stepper & Action Bar */}
          <header className="kpi-stepper-bar">
            <div className="stepper">
              <span className="step-chip">1. Password</span>
              <span className="step-arrow">→</span>
              <span className="step-chip">2. Digital Hygiene (8/8)</span>
              <span className="step-arrow">→</span>
              <span className="step-chip step-chip-active">3. Security Report [Active]</span>
            </div>
            <div className="btn-group">
              <button type="button" className="btn btn-secondary" onClick={handleCopyReport}>
                {copiedMsg === 'Audit report copied!' ? 'Copied!' : 'Copy Audit Report'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setHibpState({ loading: false, result: null, error: null });
                  setUpgraded('');
                  setStep('landing');
                }}
              >
                Start Over
              </button>
            </div>
          </header>

          {/* 2. 4-Card KPI Row */}
          <section className="kpi-grid">
            {/* Card 1: Overall Security Score */}
            <div className="kpi-card">
              <span className="label">Overall Security Score</span>
              <div className="kpi-ring-wrap">
                <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`} aria-hidden="true">
                  <circle cx={ringSize / 2} cy={ringSize / 2} r={r} fill="none" stroke="#0b1220" strokeWidth={stroke} />
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={r}
                    fill="none"
                    stroke={status.color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={dashOffset}
                    transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
                    style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease' }}
                  />
                  <text
                    x="50%"
                    y="50%"
                    dominantBaseline="central"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="15"
                    fontWeight="800"
                    className="mono"
                  >
                    {totalScore}
                  </text>
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span
                    className="status-pill"
                    style={{
                      backgroundColor: `${status.color}22`,
                      color: status.color,
                      borderColor: `${status.color}55`,
                      width: 'fit-content',
                    }}
                  >
                    {status.label.toUpperCase()}
                  </span>
                  <span className="kpi-sub mono">{totalScore} / 100</span>
                </div>
              </div>
              <div className="kpi-sub mono">
                Password <strong style={{ color: '#e2e8f0' }}>{analysis.score}/60</strong> | Hygiene <strong style={{ color: '#e2e8f0' }}>{hygieneScore}/40</strong>
              </div>
            </div>

            {/* Card 2: Brute-Force Crack Time */}
            <div className="kpi-card">
              <span className="label">Brute-Force Crack Time</span>
              <div>
                <div className="kpi-big mono">{analysis.crackTimes.gpu}</div>
                <div className="kpi-sub">GPU Cluster (10B guesses/s)</div>
              </div>
              <div className="kpi-sub mono" style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                <span>Laptop: <strong style={{ color: '#e2e8f0' }}>{analysis.crackTimes.laptop}</strong></span>
                <span>Online: <strong style={{ color: '#e2e8f0' }}>{analysis.crackTimes.online}</strong></span>
              </div>
            </div>

            {/* Card 3: HIBP Breach Status */}
            <div className="kpi-card">
              <span className="label">HIBP Breach Status</span>
              <div>
                {hibpState.loading ? (
                  <div className="kpi-big" style={{ color: '#94a3b8', fontSize: '1.25rem' }}>Checking...</div>
                ) : hibpState.error ? (
                  <div className="kpi-big" style={{ color: '#94a3b8', fontSize: '1.15rem' }}>Check Unavailable</div>
                ) : hibpState.result ? (
                  hibpState.result.pwned ? (
                    <div className="kpi-big mono" style={{ color: '#ef4444', fontSize: '1.3rem' }}>
                      {hibpState.result.count.toLocaleString()} Breaches Found
                    </div>
                  ) : (
                    <div className="kpi-big" style={{ color: '#22c55e', fontSize: '1.25rem' }}>
                      0 Breaches Found
                    </div>
                  )
                ) : (
                  <div className="kpi-big" style={{ color: '#94a3b8', fontSize: '1.25rem' }}>—</div>
                )}
              </div>
              <div className="kpi-sub">Verified via k-Anonymity API</div>
            </div>

            {/* Card 4: Potential Max Score */}
            <div className="kpi-card">
              <span className="label">Potential Max Score</span>
              <div className="kpi-big mono">100 / 100</div>
              <div className="kpi-sub mono" style={{ color: upgradeRemaining > 0 ? '#4ade80' : '#94a3b8', fontWeight: 700 }}>
                {upgradeRemaining > 0 ? `+${upgradeRemaining} pts upgrade available` : 'Maximum score reached'}
              </div>
            </div>
          </section>

          {/* 3. Main 2-Column Workspace (50/50) */}
          <main className="ws-grid">
            {/* Left Column: Password Analysis & Intelligence */}
            <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <h2 style={{ margin: 0 }}>Password Analysis &amp; Intelligence</h2>

              {/* Inline Editable Password Input */}
              <div className="input-row">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="mono"
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  placeholder="Edit password live..."
                  autoComplete="off"
                  spellCheck="false"
                />
                <button type="button" className="btn btn-secondary" onClick={() => setShowPwd((s) => !s)}>
                  {showPwd ? 'Hide' : 'Show'}
                </button>
              </div>

              {/* Hacker POV Breakdown */}
              <div className="sub-box" style={{ marginTop: 0 }}>
                <div className="sub-box-head">
                  <span className="label">Hacker POV Breakdown</span>
                  <div className="legend">
                    <span className="dot red">Dict/L33t</span>
                    <span className="dot orange">Walk/Date/Seq</span>
                    <span className="dot yellow">Repeat/Tail</span>
                    <span className="dot green">Strong</span>
                  </div>
                </div>
                <div className="token-strip mono" style={{ gap: '0.3rem' }}>
                  {analysis.tokens.length === 0 ? (
                    <span className="muted">Type a password above to see token risk highlights.</span>
                  ) : (
                    analysis.tokens.map((tok, i) => (
                      <span
                        key={i}
                        className={`tok tok-${tok.color}`}
                        title={tok.reason}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', borderRadius: '6px', padding: '0.15rem 0.45rem' }}
                      >
                        <strong>{showPwd ? tok.text : '•'.repeat(tok.text.length)}</strong>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Metrics & Cryptographic Entropy Strip */}
              <div className="metrics-grid" style={{ marginTop: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                <div className="metric">
                  <span className="label">Pool Entropy</span>
                  <strong className="mono">{analysis.poolEntropy.toFixed(1)} bits</strong>
                </div>
                <div className="metric">
                  <span className="label">Shannon Entropy</span>
                  <strong className="mono">
                    {analysis.shannonTotal.toFixed(1)} b{' '}
                    <small className="muted">({analysis.shannonPerChar.toFixed(2)} b/ch)</small>
                  </strong>
                </div>
                <div className="metric">
                  <span className="label">Variety Ratio</span>
                  <strong className="mono">{(analysis.varietyRatio * 100).toFixed(0)}%</strong>
                </div>
                <div className="metric">
                  <span className="label">Wordlist ({wordlistLoaded ? 'SecLists 10K' : 'Core'})</span>
                  <strong style={{ color: analysis.wordlistStatus === 'Flagged' ? '#ef4444' : '#22c55e' }}>
                    {analysis.wordlistStatus}
                  </strong>
                </div>
              </div>

              {/* Dual Upgrade Options Card */}
              <div className="sub-box" style={{ marginTop: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <span className="label">Secure Passphrase Upgrade</span>

                {/* Option 1 — Smart Upgrade (Similar to Yours) */}
                <div className="upgrade-box" style={{ marginTop: 0, background: '#0f172a' }}>
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <span className="label" style={{ color: '#22d3ee' }}>Option 1 — Smart Upgrade (Similar to Yours)</span>
                    <code className="big-code">{similarUpgrade}</code>
                    <span className="kpi-sub" style={{ fontStyle: 'italic' }}>
                      Keeps your base word, removes weak patterns • ~{Math.round(analyzePassword(similarUpgrade, commonSet).poolEntropy)} bits
                    </span>
                  </div>
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSimilarUpgrade(generateSimilarStrongPassword(password))}
                    >
                      Refresh
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => flashCopy(similarUpgrade, 'Smart upgrade copied!')}
                    >
                      {copiedMsg === 'Smart upgrade copied!' ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handlePasswordChange(similarUpgrade)}
                    >
                      Apply to Report
                    </button>
                  </div>
                </div>

                {/* Option 2 — Random Passphrase (Maximum Security) */}
                <div className="upgrade-box" style={{ marginTop: 0, background: '#0f172a' }}>
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <span className="label" style={{ color: '#34d399' }}>Option 2 — Random Passphrase (Maximum Security)</span>
                    <code className="big-code">{upgraded || genValue}</code>
                    <span className="kpi-sub">
                      ~{Math.round(analyzePassword(upgraded || genValue, commonSet).poolEntropy)} bits entropy (4-word diceware)
                    </span>
                  </div>
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setUpgraded(generatePassphrase(4))}
                    >
                      Refresh
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => flashCopy(upgraded || genValue, 'Passphrase copied!')}
                    >
                      {copiedMsg === 'Passphrase copied!' ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handlePasswordChange(upgraded || genValue)}
                    >
                      Apply to Report
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Tabs: Comparison Table | Generator */}
              <div>
                <div className="tabs" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className={`tab ${activeTab === 'compare' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('compare')}
                  >
                    Comparison Table
                  </button>
                  <button
                    type="button"
                    className={`tab ${activeTab === 'generator' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('generator')}
                  >
                    Generator
                  </button>
                </div>

                {activeTab === 'generator' ? (
                  <div className="tab-body">
                    <div className="slider-row">
                      <label htmlFor="wc-slider">
                        Word count: <strong className="mono">{wordCount}</strong>
                      </label>
                      <input
                        id="wc-slider"
                        type="range"
                        min={3}
                        max={6}
                        value={wordCount}
                        onChange={(e) => {
                          const wc = Number(e.target.value);
                          setWordCount(wc);
                          setGenValue(generatePassphrase(wc));
                        }}
                      />
                    </div>
                    <div className="upgrade-box">
                      <code className="big-code">{genValue}</code>
                      <div className="btn-group">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setGenValue(generatePassphrase(wordCount))}
                        >
                          Generate
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => flashCopy(genValue, 'Passphrase copied!')}
                        >
                          {copiedMsg === 'Passphrase copied!' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="tab-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="compare-grid">
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                          <label className="label" htmlFor="old-pwd">Old Password</label>
                          {oldPwdEdited && (
                            <button
                              type="button"
                              className="chip"
                              style={{ padding: '0.12rem 0.45rem', fontSize: '0.68rem' }}
                              onClick={() => {
                                setOldPwd(password);
                                setOldPwdEdited(false);
                              }}
                            >
                              Reset to Current
                            </button>
                          )}
                        </div>
                        <input
                          id="old-pwd"
                          type="text"
                          className="mono"
                          value={oldPwd}
                          onChange={(e) => {
                            setOldPwd(e.target.value);
                            setOldPwdEdited(true);
                          }}
                        />
                      </div>
                      <div>
                        <label className="label" htmlFor="new-pwd" style={{ display: 'block', marginBottom: '0.25rem' }}>New Password</label>
                        <input
                          id="new-pwd"
                          type="text"
                          className="mono"
                          value={newPwd}
                          onChange={(e) => setNewPwd(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
                            <th style={{ padding: '0.4rem 0.45rem' }}>Metric</th>
                            <th style={{ padding: '0.4rem 0.45rem' }}>Old</th>
                            <th style={{ padding: '0.4rem 0.45rem' }}>New</th>
                            <th style={{ padding: '0.4rem 0.45rem' }}>Change</th>
                          </tr>
                        </thead>
                        <tbody className="mono">
                          <tr style={{ borderBottom: '1px solid #1e293b' }}>
                            <td style={{ padding: '0.4rem 0.45rem', fontFamily: 'inherit', color: '#e2e8f0' }}>Score</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareOld.score}/60</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareNew.score}/60</td>
                            <td style={{ padding: '0.4rem 0.45rem', color: deltaColor(scoreDelta), fontWeight: 700 }}>
                              {fmtDelta(scoreDelta, ' pts')}
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #1e293b' }}>
                            <td style={{ padding: '0.4rem 0.45rem', fontFamily: 'inherit', color: '#e2e8f0' }}>Pool Entropy</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareOld.poolEntropy.toFixed(1)} b</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareNew.poolEntropy.toFixed(1)} b</td>
                            <td style={{ padding: '0.4rem 0.45rem', color: deltaColor(poolDelta), fontWeight: 700 }}>
                              {fmtDelta(poolDelta, ' b', 1)}
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #1e293b' }}>
                            <td style={{ padding: '0.4rem 0.45rem', fontFamily: 'inherit', color: '#e2e8f0' }}>Shannon Entropy</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareOld.shannonTotal.toFixed(1)} b</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareNew.shannonTotal.toFixed(1)} b</td>
                            <td style={{ padding: '0.4rem 0.45rem', color: deltaColor(shannonDelta), fontWeight: 700 }}>
                              {fmtDelta(shannonDelta, ' b', 1)}
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #1e293b' }}>
                            <td style={{ padding: '0.4rem 0.45rem', fontFamily: 'inherit', color: '#e2e8f0' }}>Variety</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareOld.length}ch ({(compareOld.varietyRatio * 100).toFixed(0)}%)</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareNew.length}ch ({(compareNew.varietyRatio * 100).toFixed(0)}%)</td>
                            <td style={{ padding: '0.4rem 0.45rem', color: deltaColor(lenDelta), fontWeight: 700 }}>
                              {fmtDelta(lenDelta, ' ch')}
                            </td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #1e293b' }}>
                            <td style={{ padding: '0.4rem 0.45rem', fontFamily: 'inherit', color: '#e2e8f0' }}>Penalties</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{oldPenaltyCount} / {compareOld.penaltyTotal}</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{newPenaltyCount} / {compareNew.penaltyTotal}</td>
                            <td style={{ padding: '0.4rem 0.45rem', color: deltaColor(-penaltyCountDelta), fontWeight: 700 }}>
                              {fmtDelta(penaltyCountDelta)}
                            </td>
                          </tr>
                          <tr>
                            <td style={{ padding: '0.4rem 0.45rem', fontFamily: 'inherit', color: '#e2e8f0' }}>Crack Time</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareOld.crackTimes.gpu}</td>
                            <td style={{ padding: '0.4rem 0.45rem' }}>{compareNew.crackTimes.gpu}</td>
                            <td
                              style={{
                                padding: '0.4rem 0.45rem',
                                color: gpuImproved === 'Stronger' ? '#4ade80' : gpuImproved === 'Weaker' ? '#f87171' : '#94a3b8',
                                fontWeight: 700,
                              }}
                            >
                              {gpuImproved}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Right Column: Digital Hygiene & Actionable Fixes */}
            <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h2 style={{ marginBottom: '0.6rem' }}>Digital Hygiene Checklist ({hygieneScore}/40)</h2>
                <div className="hyg-grid-2">
                  {HYGIENE_QUESTIONS.map((q) => {
                    const val = !!hygieneAnswers[q.id];
                    const isGood = val === q.goodAnswer;
                    return (
                      <div key={q.id} className={`hyg-card ${isGood ? 'hyg-card-ok' : ''}`}>
                        <div className="hyg-card-top">
                          <span>{q.fixTitle}</span>
                          <span className="mono" style={{ fontSize: '0.68rem', color: isGood ? '#4ade80' : '#94a3b8', fontWeight: 700, whiteSpace: 'nowrap' }}>
                            +{q.points} pts
                          </span>
                        </div>
                        <div className="hyg-controls">
                          <button
                            type="button"
                            className={`yn-pill ${val ? (isGood ? 'yn-active-ok' : 'yn-active-bad') : ''}`}
                            onClick={() => setHygieneAnswers((prev) => ({ ...prev, [q.id]: true }))}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            className={`yn-pill ${!val ? (isGood ? 'yn-active-ok' : 'yn-active-bad') : ''}`}
                            onClick={() => setHygieneAnswers((prev) => ({ ...prev, [q.id]: false }))}
                          >
                            No
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 style={{ marginBottom: '0.6rem' }}>Prioritized Fixes &amp; Action Plan ({fixes.length})</h2>
                {fixes.length === 0 ? (
                  <div className="alert alert-ok">No penalties or failed hygiene habits found!</div>
                ) : (
                  <ul className="fix-list fix-scroll">
                    {fixes.map((fix) => {
                      const projected = Math.min(100, totalScore + fix.gain);
                      return (
                        <li key={fix.id} className="fix-item">
                          <div className="fix-head">
                            <strong>{fix.title}</strong>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                              <span className="badge badge-slate mono" style={{ fontSize: '0.65rem' }}>
                                {totalScore} → {projected}
                              </span>
                              <span className="gain-pill" style={{ background: 'rgba(34,197,94,0.16)', color: '#4ade80' }}>
                                +{fix.gain} pts
                              </span>
                            </div>
                          </div>
                          <p className="muted">{fix.description}</p>
                          {fix.impact && (
                            <p
                              style={{
                                margin: '0.4rem 0 0',
                                paddingTop: '0.35rem',
                                borderTop: '1px solid #1e293b',
                                fontSize: '0.76rem',
                                color: '#cbd5e1',
                              }}
                            >
                              <strong style={{ color: '#38bdf8' }}>Security Impact:</strong> {fix.impact}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </main>
        </>
        );
      })()}
    </div>
  );
}
