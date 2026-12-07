import React from 'react';
import { getProcessColor } from './GanttChart.jsx';

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Running':
      return 'badge badge-running';
    case 'Ready':
      return 'badge badge-ready';
    case 'Completed':
      return 'badge badge-completed';
    default:
      return 'badge badge-waiting';
  }
}

export default function TaskManagerTable({
  processes = [],
  hasPriority = false,
}) {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Simulated Process Table</h3>
          <p className="card-subtitle">
            Live state, remaining burst time, and scheduling metrics for each simulated process
          </p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>PID</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Arrival</th>
              <th style={{ textAlign: 'right' }}>Burst</th>
              {hasPriority && <th style={{ textAlign: 'right' }}>Priority</th>}
              <th style={{ textAlign: 'right' }}>Executed</th>
              <th style={{ textAlign: 'right' }}>Remaining</th>
              <th style={{ minWidth: '140px' }}>Progress</th>
              <th style={{ textAlign: 'right' }}>Completion</th>
              <th style={{ textAlign: 'right' }}>Waiting</th>
              <th style={{ textAlign: 'right' }}>Turnaround</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((proc) => {
              const color = getProcessColor(proc.id);
              const pct =
                proc.burstTime > 0
                  ? Math.round((proc.executedTime / proc.burstTime) * 100)
                  : 0;

              return (
                <tr key={proc.id}>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: 650,
                      }}
                    >
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '3px',
                          background: color,
                          flexShrink: 0,
                        }}
                      />
                      <span className="mono">{proc.id}</span>
                    </span>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(proc.status)}>
                      {proc.status}
                    </span>
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.arrivalTime}
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.burstTime}
                  </td>
                  {hasPriority && (
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {proc.priority}
                    </td>
                  )}
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.executedTime}
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.remainingTime}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                      <span
                        className="mono"
                        style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', minWidth: '34px' }}
                      >
                        {pct}%
                      </span>
                    </div>
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.status === 'Completed' ? proc.completionTime : '—'}
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.status === 'Completed' ? proc.waitingTime : '—'}
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {proc.status === 'Completed' ? proc.turnaroundTime : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
