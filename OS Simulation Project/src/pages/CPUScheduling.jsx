import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import GanttChart from '../components/GanttChart.jsx';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import { runFCFS } from '../algorithms/cpu-scheduling/fcfs.js';
import { runSJF } from '../algorithms/cpu-scheduling/sjf.js';
import { runSRTF } from '../algorithms/cpu-scheduling/srtf.js';
import { runPriorityScheduling } from '../algorithms/cpu-scheduling/priority.js';
import { runRoundRobin } from '../algorithms/cpu-scheduling/roundRobin.js';

export const CPU_ALGORITHMS = [
  { id: 'fcfs', label: 'FCFS' },
  { id: 'sjf', label: 'SJF (Non-Preemptive)' },
  { id: 'srtf', label: 'SRTF (Preemptive)' },
  { id: 'priority-np', label: 'Priority (Non-Preemptive)' },
  { id: 'priority-p', label: 'Priority (Preemptive)' },
  { id: 'rr', label: 'Round Robin' },
];

export const SAMPLE_CPU_PROCESSES = [
  { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
  { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
  { id: 'P3', arrivalTime: 2, burstTime: 8, priority: 4 },
  { id: 'P4', arrivalTime: 3, burstTime: 6, priority: 3 },
];

export function executeCpuAlgorithm(
  algoId,
  processes,
  { timeQuantum = 2, lowerNumberIsHigher = true } = {}
) {
  switch (algoId) {
    case 'fcfs':
      return runFCFS(processes);
    case 'sjf':
      return runSJF(processes);
    case 'srtf':
      return runSRTF(processes);
    case 'priority-np':
      return runPriorityScheduling(processes, {
        preemptive: false,
        lowerNumberIsHigher,
      });
    case 'priority-p':
      return runPriorityScheduling(processes, {
        preemptive: true,
        lowerNumberIsHigher,
      });
    case 'rr':
      return runRoundRobin(processes, { timeQuantum });
    default:
      throw new Error(`Unknown CPU scheduling algorithm: ${algoId}`);
  }
}

export default function CPUScheduling() {
  const [selectedAlgo, setSelectedAlgo] = useState('fcfs');
  const [processes, setProcesses] = useState(SAMPLE_CPU_PROCESSES);
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [lowerNumberIsHigher, setLowerNumberIsHigher] = useState(true);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');

  const isPriority = selectedAlgo === 'priority-np' || selectedAlgo === 'priority-p';
  const isRR = selectedAlgo === 'rr';

  const runSimulation = (
    algo = selectedAlgo,
    procList = processes,
    quantum = timeQuantum,
    lowerIsHigher = lowerNumberIsHigher
  ) => {
    try {
      setError('');
      const res = executeCpuAlgorithm(algo, procList, {
        timeQuantum: quantum,
        lowerNumberIsHigher: lowerIsHigher,
      });
      setOutput(res);
    } catch (err) {
      setError(err.message);
      setOutput(null);
    }
  };

  useEffect(() => {
    runSimulation('fcfs', SAMPLE_CPU_PROCESSES, 2, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectAlgo = (algoId) => {
    setSelectedAlgo(algoId);
    runSimulation(algoId, processes, timeQuantum, lowerNumberIsHigher);
  };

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

  const handleReset = () => {
    setProcesses(SAMPLE_CPU_PROCESSES);
    setTimeQuantum(2);
    setLowerNumberIsHigher(true);
    runSimulation(selectedAlgo, SAMPLE_CPU_PROCESSES, 2, true);
  };

  const resultColumns = [
    {
      key: 'id',
      label: 'Process',
      render: (r) => <strong className="mono">{r.id}</strong>,
    },
    { key: 'arrivalTime', label: 'Arrival', align: 'right', render: (r) => <span className="mono">{r.arrivalTime}</span> },
    { key: 'burstTime', label: 'Burst', align: 'right', render: (r) => <span className="mono">{r.burstTime}</span> },
    ...(isPriority
      ? [{ key: 'priority', label: 'Priority', align: 'right', render: (r) => <span className="mono">{r.priority}</span> }]
      : []),
    { key: 'startTime', label: 'Start', align: 'right', render: (r) => <span className="mono">{r.startTime}</span> },
    { key: 'completionTime', label: 'Completion', align: 'right', render: (r) => <span className="mono">{r.completionTime}</span> },
    { key: 'turnaroundTime', label: 'Turnaround', align: 'right', render: (r) => <span className="mono">{r.turnaroundTime}</span> },
    { key: 'waitingTime', label: 'Waiting', align: 'right', render: (r) => <span className="mono">{r.waitingTime}</span> },
    { key: 'responseTime', label: 'Response', align: 'right', render: (r) => <span className="mono">{r.responseTime}</span> },
  ];

  return (
    <div className="sim-stack" style={{ '--page-accent': 'var(--accent-cpu)' }}>
      <header className="page-header">
        <div>
          <span className="page-badge">Category 1 • CPU Scheduling</span>
          <h2 className="page-title">CPU Scheduling Simulator</h2>
          <p className="page-subtitle">
            Compare FCFS, SJF, SRTF, Priority (Preemptive &amp; Non-Preemptive), and
            Round Robin with interactive Gantt charts and scheduling metrics.
          </p>
        </div>
      </header>

      <div className="algo-tabs" role="tablist" aria-label="CPU Scheduling Algorithms">
        {CPU_ALGORITHMS.map((algo) => (
          <button
            key={algo.id}
            type="button"
            role="tab"
            aria-selected={selectedAlgo === algo.id}
            className={`algo-tab ${selectedAlgo === algo.id ? 'active' : ''}`}
            onClick={() => handleSelectAlgo(algo.id)}
          >
            {algo.label}
          </button>
        ))}
      </div>

      <InputForm
        title="Process Input Table"
        subtitle="Enter integer arrival times, burst times (> 0), and priorities where applicable."
        error={error}
        onSubmit={() => runSimulation()}
        onReset={handleReset}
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
        {(isRR || isPriority) && (
          <div className="form-grid">
            {isRR && (
              <div className="form-group">
                <label className="form-label" htmlFor="cpu-quantum">
                  Time Quantum
                </label>
                <input
                  id="cpu-quantum"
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
                <span className="form-label">Priority Convention</span>
                <div className="toggle-group">
                  <button
                    type="button"
                    className={`toggle-btn ${lowerNumberIsHigher ? 'active' : ''}`}
                    onClick={() => {
                      setLowerNumberIsHigher(true);
                      runSimulation(selectedAlgo, processes, timeQuantum, true);
                    }}
                  >
                    Lower Number = Higher
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${!lowerNumberIsHigher ? 'active' : ''}`}
                    onClick={() => {
                      setLowerNumberIsHigher(false);
                      runSimulation(selectedAlgo, processes, timeQuantum, false);
                    }}
                  >
                    Higher Number = Higher
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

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
                      aria-label={`Process ID row ${idx + 1}`}
                      onChange={(e) => handleProcessChange(idx, 'id', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      className="input input-sm mono"
                      value={proc.arrivalTime}
                      aria-label={`Arrival time row ${idx + 1}`}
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
                      aria-label={`Burst time row ${idx + 1}`}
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
                        aria-label={`Priority row ${idx + 1}`}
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
                      aria-label={`Remove row ${idx + 1}`}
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
          <section className="metrics-grid" aria-label="Scheduling Averages">
            <div className="metric-card">
              <div className="metric-label">Avg Waiting Time</div>
              <div className="metric-value">
                {output.averages.avgWaitingTime.toFixed(2)}
              </div>
              <div className="metric-sub">time units</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Avg Turnaround Time</div>
              <div className="metric-value">
                {output.averages.avgTurnaroundTime.toFixed(2)}
              </div>
              <div className="metric-sub">time units</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Avg Response Time</div>
              <div className="metric-value">
                {output.averages.avgResponseTime.toFixed(2)}
              </div>
              <div className="metric-sub">time units</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">CPU Utilization</div>
              <div className="metric-value">
                {output.averages.cpuUtilization.toFixed(1)}%
              </div>
              <div className="metric-sub">
                Idle time: {output.averages.idleTime}u
              </div>
            </div>
          </section>

          <GanttChart gantt={output.gantt} title={`${output.algorithm} — Gantt Chart`} />

          <ResultsTable
            title="Process Execution Metrics"
            subtitle={`Calculated using ${output.algorithm}`}
            columns={resultColumns}
            rows={output.results}
          />
        </>
      )}
    </div>
  );
}
