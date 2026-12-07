import React from 'react';

const VIZ_COLORS = [
  'var(--viz-1)',
  'var(--viz-2)',
  'var(--viz-3)',
  'var(--viz-4)',
  'var(--viz-5)',
  'var(--viz-6)',
  'var(--viz-7)',
  'var(--viz-8)',
];

export function getProcessColor(processId, indexHint = 0) {
  if (!processId || processId === 'IDLE') return 'var(--status-idle)';
  const str = String(processId);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  const idx = str.match(/\d+/)
    ? (parseInt(str.match(/\d+/)[0], 10) - 1 + VIZ_COLORS.length) % VIZ_COLORS.length
    : (hash + indexHint) % VIZ_COLORS.length;
  return VIZ_COLORS[Math.abs(idx) % VIZ_COLORS.length];
}

export default function GanttChart({
  gantt = [],
  currentTime = null,
  title = 'Gantt Chart Timeline',
}) {
  if (!gantt || gantt.length === 0) {
    return null;
  }

  const totalTime = gantt[gantt.length - 1].end;
  const uniqueProcesses = Array.from(
    new Set(gantt.filter((seg) => !seg.isIdle).map((seg) => seg.id))
  );

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">
            Total execution span: <span className="mono">{totalTime}</span> units
            {currentTime !== null && (
              <>
                {' • '}Current tick: <span className="mono">{currentTime}</span>
              </>
            )}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {uniqueProcesses.map((pid) => (
            <span
              key={pid}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '3px',
                  background: getProcessColor(pid),
                }}
              />
              <span className="mono">{pid}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="gantt-container">
        <div className="gantt-inner">
          <div className="gantt-track" role="img" aria-label="CPU Execution Gantt Chart">
            {gantt.map((seg, idx) => {
              const widthPct = totalTime > 0 ? (seg.duration / totalTime) * 100 : 0;
              const isFuture = currentTime !== null && seg.start >= currentTime;
              const isActive =
                currentTime !== null &&
                currentTime >= seg.start &&
                currentTime < seg.end;

              return (
                <div
                  key={`${seg.id}-${seg.start}-${idx}`}
                  className={`gantt-block ${seg.isIdle ? 'idle' : ''}`}
                  style={{
                    width: `${widthPct}%`,
                    background: seg.isIdle ? undefined : getProcessColor(seg.id, idx),
                    opacity: isFuture ? 0.28 : 1,
                    boxShadow: isActive ? 'inset 0 0 0 2px #ffffff' : undefined,
                  }}
                  title={`${seg.id}: ${seg.start} → ${seg.end} (duration ${seg.duration})`}
                >
                  <span>{seg.id}</span>
                  <span className="gantt-block-dur">{seg.duration}u</span>
                </div>
              );
            })}
          </div>

          <div className="gantt-ruler">
            {gantt.map((seg, idx) => {
              const widthPct = totalTime > 0 ? (seg.duration / totalTime) * 100 : 0;
              const isLast = idx === gantt.length - 1;
              return (
                <div
                  key={`ruler-${seg.start}-${idx}`}
                  className="gantt-ruler-cell"
                  style={{ width: `${widthPct}%` }}
                >
                  <span className="gantt-ruler-start">{seg.start}</span>
                  {isLast && <span className="gantt-ruler-end">{seg.end}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
