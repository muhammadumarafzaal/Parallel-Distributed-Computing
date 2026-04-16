import React, { useState, useCallback, useRef } from 'react';
import ControlPanel from './components/ControlPanel';
import MeshGrid from './components/MeshGrid';
import ComplexityPanel from './components/ComplexityPanel';
import { circularShift, getRowShiftArrows, getColShiftArrows } from './utils/shiftLogic';

const ANIM_DURATION = 1800; // ms per stage

export default function App() {
  const [p, setP] = useState(16);
  const [q, setQ] = useState(6);
  const [stage, setStage] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [animatingStage, setAnimatingStage] = useState(false);
  const [arrows, setArrows] = useState([]);
  const [shiftData, setShiftData] = useState(() => circularShift(16, 6));
  const timerRef = useRef(null);

  const handleParamsChange = useCallback((newP, newQ) => {
    setP(newP);
    setQ(newQ);
    setStage(0);
    setAnimating(false);
    setAnimatingStage(false);
    setArrows([]);
    setShiftData(circularShift(newP, newQ));
  }, []);

  const handleRun = useCallback(() => {
    if (animating) return;
    setStage(0);
    setAnimating(true);
    setAnimatingStage(false);
    setArrows([]);

    // Stage 0 → 1 (Row shift)
    timerRef.current = setTimeout(() => {
      const rowArrows = getRowShiftArrows(p, q);
      setArrows(rowArrows);
      setAnimatingStage(true);
      setStage(1);

      // Stage 1 → 2 (Col shift)
      timerRef.current = setTimeout(() => {
        setAnimatingStage(false);
        setArrows([]);

        timerRef.current = setTimeout(() => {
          const colArrows = getColShiftArrows(p, q);
          setArrows(colArrows);
          setAnimatingStage(true);
          setStage(2);

          timerRef.current = setTimeout(() => {
            setAnimatingStage(false);
            setArrows([]);
            setAnimating(false);
          }, ANIM_DURATION);
        }, 300);
      }, ANIM_DURATION);
    }, 400);
  }, [animating, p, q]);

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #010409; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes nodePulse { 0% { transform: scale(1); } 40% { transform: scale(1.08); } 100% { transform: scale(1); } }
        @keyframes arrowFade { from { opacity: 0; } to { opacity: 0.75; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0d1117; }
        ::-webkit-scrollbar-thumb { background: #30363d; border-radius: 3px; }
        select:focus, input:focus { box-shadow: 0 0 0 2px rgba(88,166,255,0.3); }
      `}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>⬡</div>
            <div>
              <div style={styles.logoTitle}>MeshShift</div>
              <div style={styles.logoSub}>Circular Shift Visualizer</div>
            </div>
          </div>
          <div style={styles.headerRight}>
            <span style={styles.headerBadge}>p={p}</span>
            <span style={styles.headerBadge}>q={q}</span>
            <span style={styles.headerBadge}>√p={Math.sqrt(p)}</span>
          </div>
        </div>
      </header>

      {/* Stage progress bar */}
      <div style={styles.progressBar}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            ...styles.progressSeg,
            background: stage >= i
              ? i === 0 ? '#58a6ff' : i === 1 ? '#e3b341' : '#3fb950'
              : '#21262d',
            transition: 'background 0.4s',
          }} />
        ))}
      </div>

      {/* Main layout */}
      <main style={styles.main}>
        <aside style={styles.sidebar}>
          <ControlPanel
            p={p} q={q}
            onParamsChange={handleParamsChange}
            onRun={handleRun}
            animating={animating}
          />
          <ComplexityPanel p={p} q={q} />
        </aside>

        <section style={styles.content}>
          {/* Before / After summary bar */}
          <div style={styles.summaryBar}>
            <SummaryCard label="Before" data={shiftData.initial} side={Math.sqrt(p)} color="#58a6ff" active={stage === 0} />
            <div style={styles.arrow}>→</div>
            <SummaryCard label="After Row Shift" data={shiftData.after1} side={Math.sqrt(p)} color="#e3b341" active={stage === 1} />
            <div style={styles.arrow}>→</div>
            <SummaryCard label="Final State" data={shiftData.after2} side={Math.sqrt(p)} color="#3fb950" active={stage === 2} />
          </div>

          <MeshGrid
            p={p} q={q}
            initial={shiftData.initial}
            after1={shiftData.after1}
            after2={shiftData.after2}
            stage={stage}
            animatingStage={animatingStage}
            arrows={arrows}
          />

          {/* Stage navigation */}
          <div style={styles.stageNav}>
            {[0, 1, 2].map(i => {
              const labels = ['Initial', 'Row Shift', 'Final'];
              const colors = ['#58a6ff', '#e3b341', '#3fb950'];
              return (
                <button
                  key={i}
                  onClick={() => !animating && setStage(i)}
                  disabled={animating}
                  style={{
                    ...styles.stageBtn,
                    borderColor: stage === i ? colors[i] : '#30363d',
                    color: stage === i ? colors[i] : '#6e7681',
                    background: stage === i ? `${colors[i]}15` : 'transparent',
                  }}
                >
                  {labels[i]}
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

function SummaryCard({ label, data, side, color, active }) {
  const preview = data.slice(0, Math.min(side * side, 8));
  return (
    <div style={{ ...styles.summaryCard, borderColor: active ? color : '#21262d', background: active ? `${color}0a` : '#0d1117' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, maxWidth: 160 }}>
        {preview.map((v, i) => (
          <span key={i} style={{
            fontSize: 10, padding: '2px 5px', borderRadius: 4,
            background: '#161b22', color: '#8b949e',
            fontFamily: "'JetBrains Mono', monospace",
          }}>{v}</span>
        ))}
        {data.length > 8 && <span style={{ fontSize: 10, color: '#484f58', fontFamily: "'JetBrains Mono', monospace" }}>…</span>}
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: '#010409', color: '#e6edf3', fontFamily: "'JetBrains Mono', monospace" },
  header: { borderBottom: '1px solid #21262d', background: '#0d1117' },
  headerInner: { maxWidth: 1400, margin: '0 auto', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  logo: { display: 'flex', alignItems: 'center', gap: 12 },
  logoIcon: { fontSize: 28, color: '#58a6ff', lineHeight: 1 },
  logoTitle: { fontSize: 18, fontWeight: 700, color: '#e6edf3', letterSpacing: '-0.02em' },
  logoSub: { fontSize: 11, color: '#6e7681' },
  headerRight: { display: 'flex', gap: 8 },
  headerBadge: {
    fontSize: 11, padding: '4px 10px', borderRadius: 6,
    background: '#161b22', border: '1px solid #30363d', color: '#8b949e',
  },
  progressBar: { display: 'flex', height: 3, gap: 2 },
  progressSeg: { flex: 1 },
  main: { maxWidth: 1400, margin: '0 auto', padding: '24px', display: 'flex', gap: 20, alignItems: 'flex-start' },
  sidebar: { width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 24 },
  content: { flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  summaryBar: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  summaryCard: {
    flex: 1, minWidth: 140, padding: '12px 14px',
    border: '1px solid', borderRadius: 10, transition: 'all 0.3s',
  },
  arrow: { fontSize: 18, color: '#484f58', flexShrink: 0 },
  stageNav: { display: 'flex', gap: 10, justifyContent: 'center' },
  stageBtn: {
    padding: '8px 20px', borderRadius: 8, border: '1.5px solid',
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
    fontFamily: "'JetBrains Mono', monospace", transition: 'all 0.2s',
  },
};
