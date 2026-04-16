import React, { useState } from 'react';
import { isPerfectSquare } from '../utils/shiftLogic';

const PERFECT_SQUARES = [4, 9, 16, 25, 36, 49, 64];

export default function ControlPanel({ p, q, onParamsChange, onRun, animating }) {
  const [localP, setLocalP] = useState(p);
  const [localQ, setLocalQ] = useState(q);
  const [errors, setErrors] = useState({});

  const validate = (newP, newQ) => {
    const errs = {};
    if (!isPerfectSquare(Number(newP))) errs.p = 'Must be a perfect square between 4 and 64';
    const qn = Number(newQ);
    if (!Number.isInteger(qn) || qn < 1 || qn >= Number(newP))
      errs.q = `Must be an integer between 1 and ${Number(newP) - 1}`;
    return errs;
  };

  const handlePChange = (val) => {
    setLocalP(val);
    const errs = validate(val, localQ);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onParamsChange(Number(val), Number(localQ));
  };

  const handleQChange = (val) => {
    setLocalQ(val);
    const errs = validate(localP, val);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onParamsChange(Number(localP), Number(val));
  };

  const handleRun = () => {
    const errs = validate(localP, localQ);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    onRun();
  };

  return (
    <div style={styles.panel}>
      <div style={styles.heading}>
        <span style={styles.badge}>CONFIGURE</span>
        <h2 style={styles.title}>Shift Parameters</h2>
      </div>

      <div style={styles.field}>
        <label style={styles.label}>
          <span style={styles.labelText}>p — Total Nodes</span>
          <span style={styles.labelHint}>Perfect square, 4–64</span>
        </label>
        <div style={styles.selectWrapper}>
          <select
            style={{ ...styles.select, ...(errors.p ? styles.inputError : {}) }}
            value={localP}
            onChange={e => handlePChange(e.target.value)}
            disabled={animating}
          >
            {PERFECT_SQUARES.map(v => (
              <option key={v} value={v}>{v} ({Math.sqrt(v)}×{Math.sqrt(v)} mesh)</option>
            ))}
          </select>
          <span style={styles.selectArrow}>▾</span>
        </div>
        {errors.p && <span style={styles.error}>{errors.p}</span>}
      </div>

      <div style={styles.field}>
        <label style={styles.label}>
          <span style={styles.labelText}>q — Shift Amount</span>
          <span style={styles.labelHint}>1 to {Number(localP) - 1}</span>
        </label>
        <div style={styles.inputRow}>
          <input
            type="range"
            min={1}
            max={Number(localP) - 1}
            value={localQ}
            onChange={e => handleQChange(e.target.value)}
            disabled={animating}
            style={styles.slider}
          />
          <input
            type="number"
            min={1}
            max={Number(localP) - 1}
            value={localQ}
            onChange={e => handleQChange(e.target.value)}
            disabled={animating}
            style={{ ...styles.numInput, ...(errors.q ? styles.inputError : {}) }}
          />
        </div>
        {errors.q && <span style={styles.error}>{errors.q}</span>}
      </div>

      <div style={styles.formulaBox}>
        <div style={styles.formulaRow}>
          <span style={styles.formulaLabel}>Row shift</span>
          <span style={styles.formulaVal}>q mod √p = <strong>{Number(localQ) % Math.sqrt(Number(localP))}</strong></span>
        </div>
        <div style={styles.formulaRow}>
          <span style={styles.formulaLabel}>Col shift</span>
          <span style={styles.formulaVal}>⌊q / √p⌋ = <strong>{Math.floor(Number(localQ) / Math.sqrt(Number(localP)))}</strong></span>
        </div>
        <div style={styles.formulaRow}>
          <span style={styles.formulaLabel}>Target node</span>
          <span style={styles.formulaVal}>i → (i + q) mod p</span>
        </div>
      </div>

      <button
        style={{ ...styles.btn, ...(animating ? styles.btnDisabled : {}) }}
        onClick={handleRun}
        disabled={animating}
      >
        {animating ? (
          <span style={styles.btnContent}><span style={styles.spinner}></span> Animating…</span>
        ) : (
          <span style={styles.btnContent}>▶ Run Simulation</span>
        )}
      </button>
    </div>
  );
}

const styles = {
  panel: {
    background: '#0d1117',
    border: '1px solid #21262d',
    borderRadius: 16,
    padding: '28px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  heading: { display: 'flex', flexDirection: 'column', gap: 6 },
  badge: {
    fontSize: 10, fontWeight: 700, letterSpacing: '0.15em',
    color: '#58a6ff', background: 'rgba(88,166,255,0.1)',
    padding: '3px 8px', borderRadius: 4, width: 'fit-content',
  },
  title: { margin: 0, fontSize: 18, fontWeight: 600, color: '#e6edf3', fontFamily: "'JetBrains Mono', monospace" },
  field: { display: 'flex', flexDirection: 'column', gap: 8 },
  label: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
  labelText: { fontSize: 13, fontWeight: 600, color: '#c9d1d9', fontFamily: "'JetBrains Mono', monospace" },
  labelHint: { fontSize: 11, color: '#6e7681' },
  selectWrapper: { position: 'relative' },
  select: {
    width: '100%', appearance: 'none', background: '#161b22',
    border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3',
    padding: '10px 36px 10px 12px', fontSize: 14, cursor: 'pointer',
    fontFamily: "'JetBrains Mono', monospace",
    outline: 'none',
  },
  selectArrow: {
    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
    pointerEvents: 'none', color: '#6e7681', fontSize: 14,
  },
  inputRow: { display: 'flex', gap: 10, alignItems: 'center' },
  slider: { flex: 1, accentColor: '#58a6ff', cursor: 'pointer' },
  numInput: {
    width: 64, background: '#161b22', border: '1px solid #30363d',
    borderRadius: 8, color: '#e6edf3', padding: '10px 10px',
    fontSize: 14, textAlign: 'center',
    fontFamily: "'JetBrains Mono', monospace", outline: 'none',
  },
  inputError: { borderColor: '#f85149' },
  error: { fontSize: 11, color: '#f85149' },
  formulaBox: {
    background: '#161b22', border: '1px solid #21262d',
    borderRadius: 10, padding: '14px 16px',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  formulaRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  formulaLabel: { fontSize: 12, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace" },
  formulaVal: { fontSize: 13, color: '#c9d1d9', fontFamily: "'JetBrains Mono', monospace" },
  btn: {
    marginTop: 4, padding: '13px 0', borderRadius: 10,
    background: 'linear-gradient(135deg, #238636, #2ea043)',
    border: 'none', color: '#fff', fontSize: 15, fontWeight: 700,
    cursor: 'pointer', letterSpacing: '0.04em',
    fontFamily: "'JetBrains Mono', monospace",
    transition: 'opacity 0.2s',
  },
  btnDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  btnContent: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
  spinner: {
    width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
  },
};
