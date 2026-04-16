import React from 'react';
import { getComplexity } from '../utils/shiftLogic';

const TABLE_CONFIGS = [
  { p: 16, qs: [3, 5, 7] },
  { p: 64, qs: [3, 5, 7] },
];

export default function ComplexityPanel({ p, q }) {
  const c = getComplexity(p, q);

  return (
    <div style={styles.panel}>
      <div style={styles.heading}>
        <span style={styles.badge}>ANALYSIS</span>
        <h2 style={styles.title}>Complexity Panel</h2>
      </div>

      {/* Live metrics */}
      <div style={styles.metricsGrid}>
        <Metric label="Row Shift" value={c.rowShiftAmt} sub={`q mod √p = ${q} mod ${Math.sqrt(p)}`} color="#58a6ff" />
        <Metric label="Col Shift" value={c.colShiftAmt} sub={`⌊q/√p⌋ = ⌊${q}/${Math.sqrt(p)}⌋`} color="#e3b341" />
        <Metric label="Mesh Steps" value={c.meshSteps} sub="row + col shifts" color="#3fb950" />
        <Metric label="Ring Steps" value={c.ringSteps} sub={`min(${q}, ${p - q})`} color="#f78166" />
      </div>

      {/* Bar chart comparison */}
      <div style={styles.chartSection}>
        <div style={styles.chartTitle}>Step Count Comparison</div>
        <BarChart meshSteps={c.meshSteps} ringSteps={c.ringSteps} />
        <div style={styles.savingsRow}>
          <span style={styles.savingsLabel}>Mesh saves</span>
          <span style={styles.savingsVal}>
            {c.improvement} step{c.improvement !== 1 ? 's' : ''}{' '}
            <span style={{ color: '#3fb950' }}>({c.improvementPct}% fewer)</span>
          </span>
        </div>
      </div>

      {/* Formula box */}
      <div style={styles.formulaSection}>
        <div style={styles.formulaTitle}>Formulae</div>
        <div style={styles.formulaGrid}>
          <div style={styles.formulaCard}>
            <div style={styles.fcTitle}>Mesh</div>
            <div style={styles.fcFormula}>(q mod √p) + ⌊q/√p⌋</div>
            <div style={styles.fcResult}>{c.meshSteps} steps</div>
          </div>
          <div style={{ ...styles.formulaCard, borderColor: '#f7816633' }}>
            <div style={{ ...styles.fcTitle, color: '#f78166' }}>Ring</div>
            <div style={styles.fcFormula}>min(q, p − q)</div>
            <div style={{ ...styles.fcResult, color: '#f78166' }}>{c.ringSteps} steps</div>
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <div style={styles.tableSection}>
        <div style={styles.formulaTitle}>Reference Table</div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>p</th>
              <th style={styles.th}>q</th>
              <th style={styles.th}>Row</th>
              <th style={styles.th}>Col</th>
              <th style={{ ...styles.th, color: '#3fb950' }}>Mesh</th>
              <th style={{ ...styles.th, color: '#f78166' }}>Ring</th>
              <th style={styles.th}>Saved</th>
            </tr>
          </thead>
          <tbody>
            {TABLE_CONFIGS.flatMap(({ p: tp, qs }) =>
              qs.map((tq, i) => {
                const tc = getComplexity(tp, tq);
                const isActive = tp === p && tq === q;
                return (
                  <tr key={`${tp}-${tq}`} style={{ background: isActive ? 'rgba(88,166,255,0.07)' : 'transparent' }}>
                    {i === 0 && <td rowSpan={qs.length} style={{ ...styles.td, color: '#6e7681', borderRight: '1px solid #21262d', fontWeight: 600 }}>{tp}</td>}
                    <td style={styles.td}>{tq}</td>
                    <td style={styles.td}>{tc.rowShiftAmt}</td>
                    <td style={styles.td}>{tc.colShiftAmt}</td>
                    <td style={{ ...styles.td, color: '#3fb950', fontWeight: 700 }}>{tc.meshSteps}</td>
                    <td style={{ ...styles.td, color: '#f78166', fontWeight: 700 }}>{tc.ringSteps}</td>
                    <td style={{ ...styles.td, color: '#3fb950' }}>{tc.improvement}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Metric({ label, value, sub, color }) {
  return (
    <div style={{ ...styles.metric, borderColor: `${color}33` }}>
      <div style={{ ...styles.metricVal, color }}>{value}</div>
      <div style={styles.metricLabel}>{label}</div>
      <div style={styles.metricSub}>{sub}</div>
    </div>
  );
}

function BarChart({ meshSteps, ringSteps }) {
  const max = Math.max(meshSteps, ringSteps, 1);
  return (
    <div style={styles.chart}>
      <Bar label="Mesh" value={meshSteps} max={max} color="#3fb950" />
      <Bar label="Ring" value={ringSteps} max={max} color="#f78166" />
    </div>
  );
}

function Bar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={styles.barRow}>
      <span style={{ ...styles.barLabel, color }}>{label}</span>
      <div style={styles.barTrack}>
        <div style={{ ...styles.barFill, width: `${pct}%`, background: color }} />
      </div>
      <span style={{ ...styles.barNum, color }}>{value}</span>
    </div>
  );
}

const styles = {
  panel: {
    background: '#0d1117', border: '1px solid #21262d',
    borderRadius: 16, padding: '24px 20px',
    display: 'flex', flexDirection: 'column', gap: 20,
  },
  heading: { display: 'flex', flexDirection: 'column', gap: 6 },
  badge: {
    fontSize: 10, fontWeight: 700, letterSpacing: '0.15em',
    color: '#3fb950', background: 'rgba(63,185,80,0.1)',
    padding: '3px 8px', borderRadius: 4, width: 'fit-content',
  },
  title: { margin: 0, fontSize: 18, fontWeight: 600, color: '#e6edf3', fontFamily: "'JetBrains Mono', monospace" },
  metricsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  metric: {
    background: '#161b22', border: '1px solid',
    borderRadius: 10, padding: '12px 14px',
    display: 'flex', flexDirection: 'column', gap: 3,
  },
  metricVal: { fontSize: 28, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 },
  metricLabel: { fontSize: 12, fontWeight: 600, color: '#c9d1d9', fontFamily: "'JetBrains Mono', monospace" },
  metricSub: { fontSize: 10, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace" },
  chartSection: { display: 'flex', flexDirection: 'column', gap: 10 },
  chartTitle: { fontSize: 12, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.1em' },
  chart: { display: 'flex', flexDirection: 'column', gap: 8 },
  barRow: { display: 'flex', alignItems: 'center', gap: 10 },
  barLabel: { fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", width: 36 },
  barTrack: { flex: 1, background: '#161b22', borderRadius: 4, height: 20, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4, transition: 'width 0.5s ease' },
  barNum: { fontSize: 13, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", width: 24, textAlign: 'right' },
  savingsRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#161b22', borderRadius: 8 },
  savingsLabel: { fontSize: 12, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace" },
  savingsVal: { fontSize: 13, color: '#c9d1d9', fontFamily: "'JetBrains Mono', monospace" },
  formulaSection: { display: 'flex', flexDirection: 'column', gap: 10 },
  formulaTitle: { fontSize: 12, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.1em' },
  formulaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  formulaCard: {
    background: '#161b22', border: '1px solid #1e4620',
    borderRadius: 10, padding: '12px 14px',
    display: 'flex', flexDirection: 'column', gap: 6,
  },
  fcTitle: { fontSize: 11, fontWeight: 700, color: '#3fb950', fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.1em' },
  fcFormula: { fontSize: 11, color: '#8b949e', fontFamily: "'JetBrains Mono', monospace" },
  fcResult: { fontSize: 18, fontWeight: 700, color: '#3fb950', fontFamily: "'JetBrains Mono', monospace" },
  tableSection: { display: 'flex', flexDirection: 'column', gap: 10 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: "'JetBrains Mono', monospace" },
  th: { padding: '8px 6px', textAlign: 'center', color: '#6e7681', borderBottom: '1px solid #21262d', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' },
  td: { padding: '7px 6px', textAlign: 'center', color: '#c9d1d9', borderBottom: '1px solid #161b22' },
};
