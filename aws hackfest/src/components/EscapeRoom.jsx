import { useEffect, useMemo, useState } from 'react';
import { ESCAPE_ROOMS } from '../data/escapeRoomData';
import './EscapeRoom.css';

const STORAGE_KEY = 'escape_room_state_v1';
const CONFETTI_COLORS = ['#22d3ee', '#34d399', '#a855f7', '#facc15'];

function ConfettiBurst({ count = 22, burstKey = 0, topOffset = '24%' }) {
  const pieces = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = ((i / count) * 360 + (i % 3) * 7) * (Math.PI / 180);
      const dist = 85 + ((i * 37) % 120);
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist - 55);
      const rot = `${140 + ((i * 73) % 240)}deg`;
      const dur = `${0.95 + (i % 4) * 0.12}s`;
      const delay = `${(i % 5) * 0.03}s`;
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      return { i, tx, ty, rot, dur, delay, color };
    });
  }, [count, burstKey]);

  return (
    <div className="er-confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.i}
          className="er-confetti-piece"
          style={{
            top: topOffset,
            backgroundColor: p.color,
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            '--rot': p.rot,
            '--dur': p.dur,
            '--delay': p.delay,
          }}
        />
      ))}
    </div>
  );
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function EscapeRoom({ onExit }) {
  const saved = useMemo(() => loadSaved(), []);

  const [roomIdx, setRoomIdx] = useState(saved?.roomIdx ?? 0);
  const [selected, setSelected] = useState(saved?.selected ?? null);
  const [xp, setXp] = useState(saved?.xp ?? 0);
  const [history, setHistory] = useState(saved?.history ?? {});
  const [done, setDone] = useState(saved?.done ?? false);
  const [showHint, setShowHint] = useState(false);
  const [reviewOnlyMistakes, setReviewOnlyMistakes] = useState(false);
  const [expandedMap, setExpandedMap] = useState(() =>
    Object.fromEntries(ESCAPE_ROOMS.map((r) => [r.id, true])),
  );

  const [reduceMotion, setReduceMotion] = useState(() => {
    if (typeof saved?.reduceMotion === 'boolean') return saved.reduceMotion;
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  const [burstId, setBurstId] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);
  const [resultsBurst, setResultsBurst] = useState(false);

  // Persist progress in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ roomIdx, selected, xp, history, done, reduceMotion }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [roomIdx, selected, xp, history, done, reduceMotion]);

  // Double burst when Final Results appears
  useEffect(() => {
    if (!done || reduceMotion) return;
    setResultsBurst(true);
    const t1 = setTimeout(() => setBurstId((b) => b + 1), 220);
    const t2 = setTimeout(() => setResultsBurst(false), 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [done, reduceMotion]);

  const room = ESCAPE_ROOMS[Math.min(roomIdx, ESCAPE_ROOMS.length - 1)];
  const answered = selected !== null;
  const isCorrect = answered && room.options[selected]?.correct;

  const triggerCelebration = () => {
    if (reduceMotion) return;
    setBurstId((b) => b + 1);
    setShowBurst(true);
    setPulseActive(false);
    requestAnimationFrame(() => setPulseActive(true));
    setTimeout(() => setShowBurst(false), 1350);
    setTimeout(() => setPulseActive(false), 900);
  };

  const handleChoose = (idx) => {
    if (answered) return;
    setSelected(idx);
    const opt = room.options[idx];
    const earned = opt.correct ? room.xp : 0;
    if (opt.correct) {
      setXp((x) => x + room.xp);
      triggerCelebration();
    }
    setHistory((prev) => ({
      ...prev,
      [room.id]: {
        passed: opt.correct,
        xp: earned,
        chosenLabel: opt.label,
        note: opt.note,
      },
    }));
  };

  const handleNext = () => {
    setShowHint(false);
    setShowBurst(false);
    if (roomIdx < ESCAPE_ROOMS.length - 1) {
      setRoomIdx((i) => i + 1);
      setSelected(null);
    } else {
      setDone(true);
    }
  };

  const handlePlayAgain = () => {
    setRoomIdx(0);
    setSelected(null);
    setXp(0);
    setHistory({});
    setDone(false);
    setShowHint(false);
    setReviewOnlyMistakes(false);
    setShowBurst(false);
    setResultsBurst(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const clearedCount = ESCAPE_ROOMS.filter((r) => history[r.id]?.passed).length;
  const mistakeCount = ESCAPE_ROOMS.length - clearedCount;
  const rank =
    xp >= 1000 ? 'Cyber Guardian' : xp >= 600 ? 'Threat Hunter' : 'Security Apprentice';

  const visibleRooms = reviewOnlyMistakes
    ? ESCAPE_ROOMS.filter((r) => !history[r.id]?.passed)
    : ESCAPE_ROOMS;

  return (
    <div className="er-shell">
      <div className="wiz-bg-glow" aria-hidden="true" />
      <div className="wiz-layer">
        <header className="er-topbar">
          <button type="button" className="wiz-back-link" onClick={onExit}>
            ← Back to Main Dashboard
          </button>
          <div className="er-top-right">
            <label className="er-toggle">
              <input
                type="checkbox"
                checked={reduceMotion}
                onChange={(e) => setReduceMotion(e.target.checked)}
              />
              Reduce Animations
            </label>
            <span
              className="badge mono"
              style={{
                background: 'rgba(168,85,247,0.16)',
                color: '#d8b4fe',
                borderColor: 'rgba(168,85,247,0.4)',
              }}
            >
              {xp} / 1000 XP
            </span>
          </div>
        </header>

        {!done ? (
          <section className="wiz-center" style={{ marginTop: '1.25rem' }}>
            <div className={`wiz-glass er-card ${pulseActive ? 'er-card-pulse' : ''}`}>
              {!reduceMotion && showBurst && (
                <>
                  <ConfettiBurst key={burstId} count={22} burstKey={burstId} topOffset="28%" />
                  <span key={`xp-${burstId}`} className="er-xp-float mono">
                    +{room.xp} XP
                  </span>
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  className="badge"
                  style={{
                    background: 'rgba(168,85,247,0.18)',
                    color: '#e9d5ff',
                    borderColor: 'rgba(168,85,247,0.4)',
                  }}
                >
                  ROOM {room.number} OF {ESCAPE_ROOMS.length}
                </span>
                <span className="mono" style={{ fontSize: '0.78rem', color: '#22d3ee', fontWeight: 700 }}>
                  +{room.xp} XP • {room.badge}
                </span>
              </div>

              <div className="progress-track">
                <div
                  style={{
                    height: '100%',
                    width: `${((roomIdx + (answered ? 1 : 0)) / ESCAPE_ROOMS.length) * 100}%`,
                    background: 'linear-gradient(90deg, #a855f7, #22d3ee)',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>

              <div>
                <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.28rem', color: '#f8fafc' }}>
                  {room.title}
                </h2>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.52 }}>
                  {room.scenario}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#22d3ee' }}>
                  {room.question}
                </span>
                <button
                  type="button"
                  className="chip"
                  style={{ fontSize: '0.72rem', borderColor: 'rgba(34,211,238,0.35)', color: '#67e8f9' }}
                  onClick={() => setShowHint((h) => !h)}
                >
                  {showHint ? 'Hide Mentor Hint' : 'AI Cyber Mentor Hint'}
                </button>
              </div>

              {showHint && (
                <div className="er-mentor-box">
                  <strong style={{ color: '#22d3ee' }}>AI Cyber Mentor:</strong> {room.mentorHint}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {room.options.map((opt, i) => {
                  const isPicked = selected === i;
                  let cls = 'er-option';
                  if (answered) {
                    if (opt.correct) cls += ' er-option-correct';
                    else if (isPicked) cls += ' er-option-wrong';
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={answered}
                      className={cls}
                      onClick={() => handleChoose(i)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className={`alert ${isCorrect ? 'alert-ok' : 'alert-danger'}`} style={{ marginTop: 0 }}>
                  <strong>{isCorrect ? `Escaped! +${room.xp} XP — ` : 'Caught in the trap — '}</strong>
                  {room.options[selected].note}
                </div>
              )}

              {answered && (
                <button
                  type="button"
                  className="er-btn-grad"
                  style={{ alignSelf: 'flex-end' }}
                  onClick={handleNext}
                >
                  {roomIdx < ESCAPE_ROOMS.length - 1 ? 'Next Room →' : 'View Final Results →'}
                </button>
              )}
            </div>
          </section>
        ) : (
          <section className="er-results-wrap">
            {/* Results Summary Hero */}
            <div
              className="wiz-glass er-card"
              style={{ textAlign: 'center', padding: '1.85rem 1.5rem' }}
            >
              {!reduceMotion && resultsBurst && (
                <>
                  <ConfettiBurst key={`res-a-${burstId}`} count={24} burstKey={burstId} topOffset="32%" />
                  <ConfettiBurst key={`res-b-${burstId + 1}`} count={20} burstKey={burstId + 1} topOffset="16%" />
                </>
              )}

              <span
                className="badge"
                style={{
                  alignSelf: 'center',
                  background: 'rgba(34,211,238,0.16)',
                  color: '#67e8f9',
                  borderColor: 'rgba(34,211,238,0.4)',
                }}
              >
                ESCAPE SIMULATION COMPLETE
              </span>
              <h2 className="wiz-title" style={{ fontSize: '1.85rem' }}>
                {rank}
              </h2>
              <div className="mono" style={{ fontSize: '2.2rem', fontWeight: 800, color: '#a855f7' }}>
                {xp} / 1000 XP
              </div>
              <p className="muted" style={{ margin: 0 }}>
                Passed <strong style={{ color: '#4ade80' }}>{clearedCount}</strong> of {ESCAPE_ROOMS.length} rooms
                {mistakeCount > 0 && (
                  <> • Mistakes made: <strong style={{ color: '#f87171' }}>{mistakeCount}</strong></>
                )}
              </p>

              <div className="er-actions-row" style={{ marginTop: '0.4rem' }}>
                <button type="button" className="er-btn-grad" onClick={handlePlayAgain}>
                  PLAY AGAIN
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={mistakeCount === 0}
                  onClick={() => setReviewOnlyMistakes((v) => !v)}
                >
                  {reviewOnlyMistakes ? 'SHOW ALL 5 ROOMS' : 'REVIEW MY MISTAKES'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={onExit}>
                  BACK TO MAIN DASHBOARD
                </button>
              </div>
            </div>

            {/* Deep-Dive Breakdown */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.08rem', color: '#f8fafc' }}>
                  Deep-Dive Breakdown: How Each Threat Actually Works
                </h3>
                <span className="muted" style={{ fontSize: '0.78rem' }}>
                  Showing {visibleRooms.length} of {ESCAPE_ROOMS.length} rooms
                </span>
              </div>

              <div className="er-deep-grid">
                {visibleRooms.map((r) => {
                  const res = history[r.id];
                  const passed = !!res?.passed;
                  const isOpen = !!expandedMap[r.id];
                  return (
                    <article key={r.id} className="er-deep-card">
                      <div
                        className="er-deep-card-head"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setExpandedMap((prev) => ({ ...prev, [r.id]: !prev[r.id] }))}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                          <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>{r.title}</strong>
                          <span
                            className="badge mono"
                            style={{
                              background: passed ? 'rgba(34,197,94,0.16)' : 'rgba(239,68,68,0.16)',
                              color: passed ? '#4ade80' : '#fca5a5',
                              borderColor: passed ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)',
                            }}
                          >
                            {passed ? `PASSED • +${r.xp} XP` : 'MISTAKE • 0 XP'}
                          </span>
                          {passed && (
                            <span
                              className="badge"
                              style={{
                                background: 'rgba(168,85,247,0.16)',
                                color: '#d8b4fe',
                                borderColor: 'rgba(168,85,247,0.35)',
                              }}
                            >
                              Badge: {r.badge}
                            </span>
                          )}
                        </div>
                        <span className="muted mono" style={{ fontSize: '0.74rem' }}>
                          {isOpen ? 'Hide ▲' : 'Expand ▼'}
                        </span>
                      </div>

                      {isOpen && (
                        <>
                          <div>
                            <div className="label" style={{ color: '#22d3ee', marginBottom: '0.35rem' }}>
                              How the Attack Works in Real Life
                            </div>
                            <ol className="er-steps">
                              {r.attackSteps.map((s, idx) => (
                                <li key={idx}>{s}</li>
                              ))}
                            </ol>
                          </div>

                          <div className="er-golden">
                            <strong>Golden Rule to Remember:</strong> {r.goldenRule}
                          </div>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
