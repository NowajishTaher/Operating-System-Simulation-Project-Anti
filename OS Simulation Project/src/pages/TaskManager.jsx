import React, { useEffect, useMemo, useState } from 'react';
import {
  FastForward,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import GanttChart from '../components/GanttChart.jsx';
import InputForm from '../components/InputForm.jsx';
import TaskManagerTable from '../components/TaskManagerTable.jsx';
import {
  CPU_ALGORITHMS,
  SAMPLE_CPU_PROCESSES,
  executeCpuAlgorithm,
} from './CPUScheduling.jsx';

function computeProcessSnapshot(output, currentTime) {
  if (!output) return { rows: [], runningId: 'IDLE', readyCount: 0, completedCount: 0 };

  const activeSeg = output.gantt.find(
    (seg) => currentTime >= seg.start && currentTime < seg.end
  );
  const runningId = activeSeg && !activeSeg.isIdle ? activeSeg.id : 'IDLE';

  const rows = output.results.map((proc) => {
    let executedTime = 0;
    for (const seg of output.gantt) {
      if (seg.id !== proc.id || seg.isIdle) continue;
      if (currentTime > seg.start) {
        executedTime += Math.min(currentTime, seg.end) - seg.start;
      }
    }

    const remainingTime = Math.max(0, proc.burstTime - executedTime);
    let status = 'Waiting';
    if (currentTime >= proc.completionTime) {
      status = 'Completed';
    } else if (runningId === proc.id) {
      status = 'Running';
    } else if (currentTime >= proc.arrivalTime) {
      status = 'Ready';
    }

    return {
      ...proc,
      executedTime,
      remainingTime,
      status,
    };
  });

  const readyCount = rows.filter((r) => r.status === 'Ready').length;
  const completedCount = rows.filter((r) => r.status === 'Completed').length;

  return { rows, runningId, readyCount, completedCount };
}

export default function TaskManager() {
  const [selectedAlgo, setSelectedAlgo] = useState('rr');
  const [processes, setProcesses] = useState(SAMPLE_CPU_PROCESSES);
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [lowerNumberIsHigher, setLowerNumberIsHigher] = useState(true);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);

  const isPriority = selectedAlgo === 'priority-np' || selectedAlgo === 'priority-p';
  const isRR = selectedAlgo === 'rr';
  const totalTime = output?.averages.totalTime ?? 0;

  const prepareSimulation = (
    algo = selectedAlgo,
    procList = processes,
    quantum = timeQuantum,
    lowerIsHigher = lowerNumberIsHigher,
    autoPlay = false
  ) => {
    try {
      setError('');
      const res = executeCpuAlgorithm(algo, procList, {
        timeQuantum: quantum,
        lowerNumberIsHigher: lowerIsHigher,
      });
      setOutput(res);
      setCurrentTime(0);
      setIsPlaying(autoPlay);
    } catch (err) {
      setError(err.message);
      setOutput(null);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    prepareSimulation('rr', SAMPLE_CPU_PROCESSES, 2, true, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isPlaying || !output) return undefined;
    if (currentTime >= totalTime) {
      setIsPlaying(false);
      return undefined;
    }

    const timer = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= totalTime) {
          setIsPlaying(false);
          return totalTime;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => clearInterval(timer);
  }, [isPlaying, currentTime, totalTime, speedMs, output]);

  const snapshot = useMemo(
    () => computeProcessSnapshot(output, currentTime),
    [output, currentTime]
  );

  const handleProcessChange = (idx, field, value) => {
    setProcesses((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const handleAddProcess = () => {
    const nextNum = processes.length + 1;
    setProcesses((prev) => [
      ...prev,
      { id: `P${nextNum}`, arrivalTime: 0, burstTime: 4, priority: nextNum },
    ]);
  };

  const handleRemoveProcess = (idx) => {
    if (processes.length <= 1) return;
    setProcesses((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleResetSample = () => {
    setProcesses(SAMPLE_CPU_PROCESSES);
    setTimeQuantum(2);
    setLowerNumberIsHigher(true);
    prepareSimulation(selectedAlgo, SAMPLE_CPU_PROCESSES, 2, true, false);
  };

  return (
    <div className="sim-stack" style={{ '--page-accent': 'var(--accent-task)' }}>
      <header className="page-header">
        <div>
          <span className="page-badge">Interactive Feature • Task Manager Simulation</span>
          <h2 className="page-title">Simulated Task Manager</h2>
          <p className="page-subtitle">
            Demonstrate simulated process states (Waiting, Ready, Running, Completed)
            driven directly by the required CPU Scheduling algorithms.
          </p>
        </div>
      </header>

      <InputForm
        title="Simulated Process Queue & Scheduler"
        subtitle="Configure simulated processes, select any CPU scheduling algorithm, then play or step through execution."
        error={error}
        submitLabel="Load & Start"
        onSubmit={() => prepareSimulation(selectedAlgo, processes, timeQuantum, lowerNumberIsHigher, true)}
        onReset={handleResetSample}
        extraActions={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleAddProcess}
          >
            <Plus size={15} />
            <span>Add Process</span>
          </button>
        }
      >
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="tm-algo">
              CPU Scheduling Algorithm
            </label>
            <select
              id="tm-algo"
              className="select"
              value={selectedAlgo}
              onChange={(e) => {
                const nextAlgo = e.target.value;
                setSelectedAlgo(nextAlgo);
                prepareSimulation(nextAlgo, processes, timeQuantum, lowerNumberIsHigher, false);
              }}
            >
              {CPU_ALGORITHMS.map((algo) => (
                <option key={algo.id} value={algo.id}>
                  {algo.label}
                </option>
              ))}
            </select>
          </div>

          {isRR && (
            <div className="form-group">
              <label className="form-label" htmlFor="tm-quantum">
                Time Quantum
              </label>
              <input
                id="tm-quantum"
                type="number"
                min="1"
                className="input"
                value={timeQuantum}
                onChange={(e) => setTimeQuantum(e.target.value)}
              />
            </div>
          )}

          {isPriority && (
            <div className="form-group">
              <span className="form-label">Priority Order</span>
              <div className="toggle-group">
                <button
                  type="button"
                  className={`toggle-btn ${lowerNumberIsHigher ? 'active' : ''}`}
                  onClick={() => setLowerNumberIsHigher(true)}
                >
                  Lower = Higher
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${!lowerNumberIsHigher ? 'active' : ''}`}
                  onClick={() => setLowerNumberIsHigher(false)}
                >
                  Higher = Higher
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Process ID</th>
                <th>Arrival Time</th>
                <th>Burst Time</th>
                {isPriority && <th>Priority</th>}
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((proc, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="input input-sm mono"
                      value={proc.id}
                      onChange={(e) => handleProcessChange(idx, 'id', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      className="input input-sm mono"
                      value={proc.arrivalTime}
                      onChange={(e) =>
                        handleProcessChange(idx, 'arrivalTime', e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      className="input input-sm mono"
                      value={proc.burstTime}
                      onChange={(e) =>
                        handleProcessChange(idx, 'burstTime', e.target.value)
                      }
                    />
                  </td>
                  {isPriority && (
                    <td>
                      <input
                        type="number"
                        min="0"
                        className="input input-sm mono"
                        value={proc.priority}
                        onChange={(e) =>
                          handleProcessChange(idx, 'priority', e.target.value)
                        }
                      />
                    </td>
                  )}
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={processes.length <= 1}
                      onClick={() => handleRemoveProcess(idx)}
                      aria-label={`Remove process row ${idx + 1}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InputForm>

      {output && (
        <>
          <section className="card sim-stack">
            <div className="playback-bar">
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (currentTime >= totalTime) {
                      setCurrentTime(0);
                    }
                    setIsPlaying((prev) => !prev);
                  }}
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={currentTime <= 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTime((t) => Math.max(0, t - 1));
                  }}
                >
                  <SkipBack size={15} />
                  <span>Step -1</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={currentTime >= totalTime}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTime((t) => Math.min(totalTime, t + 1));
                  }}
                >
                  <SkipForward size={15} />
                  <span>Step +1</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTime(totalTime);
                  }}
                >
                  <FastForward size={15} />
                  <span>Complete All</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTime(0);
                  }}
                >
                  <RotateCcw size={15} />
                  <span>Reset</span>
                </button>
              </div>

              <div className="btn-row">
                <label className="form-label" htmlFor="tm-speed">
                  Speed
                </label>
                <select
                  id="tm-speed"
                  className="select input-sm"
                  style={{ width: 'auto' }}
                  value={speedMs}
                  onChange={(e) => setSpeedMs(Number(e.target.value))}
                >
                  <option value={1200}>0.5x</option>
                  <option value={700}>1x</option>
                  <option value={350}>2x</option>
                  <option value={160}>4x</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span className="mono" style={{ fontSize: '0.84rem', minWidth: '88px' }}>
                Tick: {currentTime} / {totalTime}
              </span>
              <input
                type="range"
                min={0}
                max={totalTime}
                value={currentTime}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTime(Number(e.target.value));
                }}
                style={{ flex: 1, accentColor: 'var(--accent-task)' }}
                aria-label="Simulation timeline scrubber"
              />
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-label">Active Process</div>
                <div className="metric-value">
                  {currentTime >= totalTime ? 'Done' : snapshot.runningId}
                </div>
                <div className="metric-sub">{output.algorithm}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Ready Queue</div>
                <div className="metric-value">{snapshot.readyCount}</div>
                <div className="metric-sub">processes waiting for CPU</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Completed</div>
                <div className="metric-value">
                  {snapshot.completedCount} / {snapshot.rows.length}
                </div>
                <div className="metric-sub">
                  Avg WT: {output.averages.avgWaitingTime.toFixed(2)}u
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">CPU Utilization</div>
                <div className="metric-value">
                  {output.averages.cpuUtilization.toFixed(1)}%
                </div>
                <div className="metric-sub">
                  Avg TAT: {output.averages.avgTurnaroundTime.toFixed(2)}u
                </div>
              </div>
            </div>
          </section>

          <TaskManagerTable processes={snapshot.rows} hasPriority={isPriority} />

          <GanttChart
            gantt={output.gantt}
            currentTime={currentTime}
            title="Live Execution Timeline"
          />
        </>
      )}
    </div>
  );
}
