import React, { useEffect, useRef, useState } from 'react';

const STAGE_LABELS = ['Initial State', 'After Stage 1 — Row Shift', 'After Stage 2 — Col Shift (Final)'];
const STAGE_COLORS = ['#58a6ff', '#e3b341', '#3fb950'];
const STAGE_DESC = [
  'Node i holds data value i (identity mapping)',
  'Data shifted right within each row by (q mod √p) positions',
  'Data shifted down within each column by ⌊q/√p⌋ positions',
];

export default function MeshGrid({ p, q, initial, after1, after2, stage, animatingStage, arrows }) {
  const side = Math.sqrt(p);
  const datasets = [initial, after1, after2];
  const current = datasets[stage] || initial;
  const prev = datasets[Math.max(0, stage - 1)] || initial;

  // Which nodes changed in this stage?
  const changedNodes = new Set();
  if (stage > 0) {
    for (let i = 0; i < p; i++) {
      if (current[i] !== prev[i]) changedNodes.add(i);
    }
  }

  const nodeSize = side <= 4 ? 64 : side <= 5 ? 52 : side <= 6 ? 44 : 36;
  const gap = side <= 4 ? 14 : side <= 6 ? 10 : 7;
  const fontSize = side <= 4 ? 14 : side <= 6 ? 12 : 10;

  return (
    <div style={styles.wrapper}>
      {/* Stage tabs */}
      <div style={styles.tabs}>
        {STAGE_LABELS.map((lbl, i) => (
          <div
            key={i}
            style={{
              ...styles.tab,
              borderColor: stage === i ? STAGE_COLORS[i] : 'transparent',
              background: stage === i ? `${STAGE_COLORS[i]}18` : 'transparent',
            }}
          >
            <span style={{ ...styles.tabDot, background: STAGE_COLORS[i], opacity: stage >= i ? 1 : 0.3 }} />
            <span style={{ ...styles.tabLabel, color: stage >= i ? STAGE_COLORS[i] : '#484f58' }}>
              {lbl}
            </span>
          </div>
        ))}
      </div>

      <div style={styles.descBar}>
        <span style={{ color: STAGE_COLORS[stage], fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
          ↳ {STAGE_DESC[stage]}
        </span>
      </div>

      {/* Grid area */}
      <div style={styles.gridOuter}>
        <div
          style={{
            ...styles.grid,
            gridTemplateColumns: `repeat(${side}, ${nodeSize}px)`,
            gap,
          }}
        >
          {current.map((val, idx) => {
            const isChanged = changedNodes.has(idx);
            const isAnimArrow = animatingStage && arrows.some(a => a.fromNode === idx || a.toNode === idx);
            return (
              <Node
                key={idx}
                idx={idx}
                val={val}
                size={nodeSize}
                fontSize={fontSize}
                isChanged={isChanged}
                isAnimating={isAnimArrow}
                stageColor={STAGE_COLORS[stage]}
              />
            );
          })}
        </div>

        {/* SVG overlay for arrows */}
        {animatingStage && arrows.length > 0 && (
          <ArrowOverlay
            arrows={arrows}
            side={side}
            nodeSize={nodeSize}
            gap={gap}
            stage={stage}
          />
        )}
      </div>

      {/* Legend */}
      <div style={styles.legend}>
        <span style={styles.legendItem}>
          <span style={{ ...styles.dot, background: '#58a6ff' }} /> Index
        </span>
        <span style={styles.legendItem}>
          <span style={{ ...styles.dot, background: '#3fb950' }} /> Data value
        </span>
        {stage > 0 && (
          <span style={styles.legendItem}>
            <span style={{ ...styles.dot, border: `2px solid ${STAGE_COLORS[stage]}`, background: 'transparent' }} /> Changed node
          </span>
        )}
      </div>
    </div>
  );
}

function Node({ idx, val, size, fontSize, isChanged, isAnimating, stageColor }) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (isChanged) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 800);
      return () => clearTimeout(t);
    }
  }, [isChanged, val]);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: isAnimating ? `${stageColor}22` : '#161b22',
        border: `1.5px solid ${isChanged ? stageColor : isAnimating ? `${stageColor}88` : '#30363d'}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        position: 'relative',
        transition: 'border-color 0.3s, background 0.3s',
        boxShadow: pulse ? `0 0 12px ${stageColor}55` : 'none',
        animation: pulse ? 'nodePulse 0.5s ease' : 'none',
      }}
    >
      <span style={{ fontSize: fontSize - 3, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace" }}>
        [{idx}]
      </span>
      <span style={{
        fontSize: fontSize,
        fontWeight: 700,
        color: isChanged ? stageColor : '#e6edf3',
        fontFamily: "'JetBrains Mono', monospace",
        transition: 'color 0.3s',
      }}>
        {val}
      </span>
    </div>
  );
}

function ArrowOverlay({ arrows, side, nodeSize, gap, stage }) {
  const COLORS = ['#58a6ff', '#e3b341', '#3fb950'];
  const color = COLORS[stage];
  const total = side * nodeSize + (side - 1) * gap;

  const getCenter = (nodeIdx) => {
    const row = Math.floor(nodeIdx / side);
    const col = nodeIdx % side;
    return {
      x: col * (nodeSize + gap) + nodeSize / 2,
      y: row * (nodeSize + gap) + nodeSize / 2,
    };
  };

  return (
    <svg
      style={{
        position: 'absolute', top: 0, left: 0,
        width: total, height: total,
        pointerEvents: 'none', overflow: 'visible',
      }}
      viewBox={`0 0 ${total} ${total}`}
    >
      <defs>
        <marker id="arrowHead" viewBox="0 0 10 10" refX="8" refY="5"
          markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke={color} strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      {arrows.slice(0, 50).map((a, i) => {
        const from = getCenter(a.fromNode);
        const to = getCenter(a.toNode);
        // Offset slightly so arrows don't overlap node centers
        const dx = to.x - from.x, dy = to.y - from.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const pad = nodeSize / 2 + 4;
        const sx = from.x + (dx / len) * pad;
        const sy = from.y + (dy / len) * pad;
        const ex = to.x - (dx / len) * pad;
        const ey = to.y - (dy / len) * pad;
        return (
          <line
            key={i}
            x1={sx} y1={sy} x2={ex} y2={ey}
            stroke={color} strokeWidth="1.5" strokeOpacity="0.7"
            markerEnd="url(#arrowHead)"
            style={{ animation: `arrowFade 1.2s ease forwards ${i * 0.03}s`, opacity: 0 }}
          />
        );
      })}
    </svg>
  );
}

const styles = {
  wrapper: {
    background: '#0d1117',
    border: '1px solid #21262d',
    borderRadius: 16,
    padding: '24px 24px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    flex: 1,
  },
  tabs: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  tab: {
    display: 'flex', alignItems: 'center', gap: 7,
    padding: '6px 14px', borderRadius: 8, border: '1.5px solid',
    transition: 'all 0.3s',
  },
  tabDot: { width: 8, height: 8, borderRadius: '50%', transition: 'opacity 0.3s' },
  tabLabel: { fontSize: 12, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", transition: 'color 0.3s' },
  descBar: { padding: '10px 14px', background: '#161b22', borderRadius: 8, border: '1px solid #21262d' },
  gridOuter: { position: 'relative', overflow: 'auto' },
  grid: { display: 'grid', width: 'fit-content' },
  legend: { display: 'flex', gap: 20, flexWrap: 'wrap' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6e7681', fontFamily: "'JetBrains Mono', monospace" },
  dot: { width: 10, height: 10, borderRadius: '50%', display: 'inline-block' },
};
