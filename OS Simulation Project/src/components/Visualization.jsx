import React from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { getProcessColor } from './GanttChart.jsx';

function MemoryVisualization({ data }) {
  return (
    <div className="sim-stack">
      <div className="memory-blocks-grid">
        {data.blocks.map((block) => {
          const usedPct =
            block.initialSize > 0 ? (block.usedSize / block.initialSize) * 100 : 0;
          const freePct = 100 - usedPct;

          return (
            <div key={block.id} className="memory-block-card">
              <div className="memory-block-head">
                <span className="mono">{block.id}</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  {block.usedSize} / {block.initialSize} KB
                </span>
              </div>

              <div className="memory-bar" aria-label={`Memory block ${block.id}`}>
                {block.allocations.map((alloc) => {
                  const segPct = (alloc.size / block.initialSize) * 100;
                  return (
                    <div
                      key={alloc.processId}
                      className="memory-seg-used"
                      style={{
                        width: `${segPct}%`,
                        background: getProcessColor(alloc.processId),
                      }}
                      title={`${alloc.processId}: ${alloc.size} KB`}
                    >
                      {segPct >= 18 ? `${alloc.processId}` : ''}
                    </div>
                  );
                })}
                {freePct > 0 && (
                  <div
                    className="memory-seg-free"
                    style={{ width: `${freePct}%` }}
                    title={`Free: ${block.remainingSize} KB`}
                  >
                    {freePct >= 22 ? `${block.remainingSize} KB` : ''}
                  </div>
                )}
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {block.allocations.length > 0 ? (
                  <>
                    Allocated:{' '}
                    <span className="mono" style={{ color: 'var(--text-primary)' }}>
                      {block.allocations
                        .map((a) => `${a.processId} (${a.size})`)
                        .join(', ')}
                    </span>
                  </>
                ) : (
                  <span>Unallocated (Free)</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {data.steps?.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Allocation Trace
          </h4>
          {data.steps.map((step, idx) => (
            <div
              key={`${step.processId}-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.84rem',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {step.allocated ? (
                <CheckCircle2 size={16} color="var(--status-success)" />
              ) : (
                <XCircle size={16} color="var(--status-danger)" />
              )}
              <span>{step.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PageReplacementVisualization({ data }) {
  const frameIndices = Array.from({ length: data.frameCount }, (_, i) => i);

  return (
    <div className="frame-matrix-wrap">
      <table className="frame-matrix">
        <thead>
          <tr>
            <th style={{ textAlign: 'left' }}>Reference</th>
            {data.steps.map((s) => (
              <th key={s.step}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  #{s.step}
                </div>
                <div>{s.page}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {frameIndices.map((frameIdx) => (
            <tr key={frameIdx}>
              <th style={{ textAlign: 'left', background: 'var(--bg-elevated)' }}>
                Frame {frameIdx + 1}
              </th>
              {data.steps.map((s) => {
                const value = s.frames[frameIdx];
                const isActive = s.activeFrameIndex === frameIdx;
                return (
                  <td
                    key={`${frameIdx}-${s.step}`}
                    className={isActive ? 'frame-cell-highlight' : ''}
                  >
                    {value === null ? '—' : value}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr>
            <th style={{ textAlign: 'left', background: 'var(--bg-elevated)' }}>
              Status
            </th>
            {data.steps.map((s) => (
              <td
                key={`status-${s.step}`}
                className={
                  s.status === 'Fault' ? 'frame-cell-fault' : 'frame-cell-hit'
                }
                title={
                  s.replacedPage !== null
                    ? `Replaced page ${s.replacedPage}`
                    : s.status
                }
              >
                {s.status === 'Fault' ? 'F' : 'H'}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function DiskSchedulingVisualization({ data }) {
  const width = 760;
  const padX = 36;
  const padTop = 34;
  const rowHeight = 32;
  const points = data.sequence;
  const height = padTop + Math.max(points.length, 2) * rowHeight + 24;
  const plotWidth = width - padX * 2;
  const scaleX = (cyl) => padX + (cyl / data.maxCylinder) * plotWidth;

  const ticks = [
    0,
    Math.round(data.maxCylinder * 0.25),
    Math.round(data.maxCylinder * 0.5),
    Math.round(data.maxCylinder * 0.75),
    data.maxCylinder,
  ];

  return (
    <div className="sim-stack">
      <div className="disk-svg-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: '540px', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Disk Head Movement Track Plot"
        >
          {ticks.map((tick) => {
            const x = scaleX(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={padTop - 8}
                  x2={x}
                  y2={height - 16}
                  stroke="rgba(148, 163, 184, 0.18)"
                  strokeDasharray="4 4"
                />
                <text
                  x={x}
                  y={18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {data.steps.map((step, idx) => {
            const x1 = scaleX(step.from);
            const y1 = padTop + idx * rowHeight;
            const x2 = scaleX(step.to);
            const y2 = padTop + (idx + 1) * rowHeight;

            return (
              <line
                key={`seg-${step.step}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={step.isWrapJump ? '#fb7185' : '#a78bfa'}
                strokeWidth={step.isWrapJump ? 2 : 2.5}
                strokeDasharray={step.isWrapJump ? '6 4' : undefined}
              />
            );
          })}

          {points.map((cyl, idx) => {
            const cx = scaleX(cyl);
            const cy = padTop + idx * rowHeight;
            const isInitial = idx === 0;
            const stepInfo = idx > 0 ? data.steps[idx - 1] : null;
            const fill = isInitial
              ? '#38bdf8'
              : stepInfo?.isBoundaryStop
                ? '#fbbf24'
                : '#a78bfa';

            return (
              <g key={`pt-${idx}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isInitial ? 6 : 5}
                  fill={fill}
                  stroke="#090d16"
                  strokeWidth="2"
                />
                <text
                  x={cx + (cx > width - 85 ? -10 : 10)}
                  y={cy + 4}
                  textAnchor={cx > width - 85 ? 'end' : 'start'}
                  fill="#f1f5f9"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  {cyl}
                  {isInitial ? ' (Start)' : ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div>
        <div
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            marginBottom: '8px',
          }}
        >
          Head Movement Sequence:
        </div>
        <div className="disk-sequence-chips">
          {points.map((cyl, idx) => (
            <React.Fragment key={`chip-${idx}`}>
              <span
                className="disk-chip"
                style={{
                  borderColor:
                    idx === 0 ? 'var(--accent-primary)' : 'var(--border-default)',
                }}
              >
                {cyl}
              </span>
              {idx < points.length - 1 && (
                <ArrowRight size={14} color="var(--text-muted)" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

function BankersVisualization({ data }) {
  return (
    <div className="sim-stack">
      <div className="safe-sequence-bar">
        <span
          className={`badge ${data.isSafe ? 'badge-safe' : 'badge-unsafe'}`}
          style={{ fontSize: '0.84rem', padding: '5px 12px' }}
        >
          {data.isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
        </span>

        {data.isSafe ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Safe Sequence:
            </span>
            {data.safeSequence.map((pid, idx) => (
              <React.Fragment key={pid}>
                <span className="disk-chip" style={{ borderColor: 'var(--status-success)' }}>
                  {pid}
                </span>
                {idx < data.safeSequence.length - 1 && (
                  <ArrowRight size={14} color="var(--text-muted)" />
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <span style={{ fontSize: '0.88rem', color: '#fecaca' }}>
            No valid safe sequence exists. Unfinished:{' '}
            <strong className="mono">{data.unfinishedProcesses.join(', ')}</strong>
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h4 style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Safety Check Execution Steps
        </h4>
        {data.steps.map((step) => (
          <div
            key={step.step}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-elevated)',
              border: `1px solid ${
                step.granted
                  ? 'rgba(52, 211, 153, 0.25)'
                  : 'rgba(248, 113, 113, 0.35)'
              }`,
              fontSize: '0.85rem',
            }}
          >
            {step.granted ? (
              <CheckCircle2 size={17} color="var(--status-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : (
              <XCircle size={17} color="var(--status-danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
            )}
            <div>
              <strong className="mono">Step {step.step}:</strong> {step.message}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Visualization({ type, data, title, subtitle }) {
  if (!data) return null;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title || 'Simulation Visualization'}</h3>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      </div>

      {type === 'memory' && <MemoryVisualization data={data} />}
      {type === 'page' && <PageReplacementVisualization data={data} />}
      {type === 'disk' && <DiskSchedulingVisualization data={data} />}
      {type === 'bankers' && <BankersVisualization data={data} />}
    </section>
  );
}
