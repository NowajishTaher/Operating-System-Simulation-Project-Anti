import React, { useEffect, useState } from 'react';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';
import { runDiskFCFS } from '../algorithms/disk-scheduling/fcfs.js';
import { runSSTF } from '../algorithms/disk-scheduling/sstf.js';
import { runSCAN } from '../algorithms/disk-scheduling/scan.js';
import { runCSCAN } from '../algorithms/disk-scheduling/cscan.js';
import { runLOOK } from '../algorithms/disk-scheduling/look.js';
import { runCLOOK } from '../algorithms/disk-scheduling/clook.js';

const DISK_ALGORITHMS = [
  { id: 'fcfs', label: 'FCFS', fn: runDiskFCFS },
  { id: 'sstf', label: 'SSTF', fn: runSSTF },
  { id: 'scan', label: 'SCAN', fn: runSCAN },
  { id: 'cscan', label: 'C-SCAN', fn: runCSCAN },
  { id: 'look', label: 'LOOK', fn: runLOOK },
  { id: 'clook', label: 'C-LOOK', fn: runCLOOK },
];

const SAMPLE_QUEUE = '98, 183, 37, 122, 14, 124, 65, 67';
const SAMPLE_HEAD = 53;
const SAMPLE_MAX_CYLINDER = 199;

function parseQueue(raw) {
  const tokens = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    throw new Error('Please enter at least one cylinder request.');
  }
  return tokens.map((token) => {
    const num = Number(token);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error(`"${token}" is not a valid non-negative integer cylinder.`);
    }
    return num;
  });
}

export default function DiskScheduling() {
  const [selectedAlgo, setSelectedAlgo] = useState('fcfs');
  const [queueInput, setQueueInput] = useState(SAMPLE_QUEUE);
  const [initialHead, setInitialHead] = useState(SAMPLE_HEAD);
  const [maxCylinder, setMaxCylinder] = useState(SAMPLE_MAX_CYLINDER);
  const [direction, setDirection] = useState('right');
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');

  const runSimulation = (
    algoId = selectedAlgo,
    rawQueue = queueInput,
    head = initialHead,
    maxCyl = maxCylinder,
    dir = direction
  ) => {
    try {
      setError('');
      const parsedQueue = parseQueue(rawQueue);
      const entry = DISK_ALGORITHMS.find((a) => a.id === algoId);
      const res = entry.fn(parsedQueue, head, {
        maxCylinder: maxCyl,
        direction: dir,
      });
      setOutput(res);
    } catch (err) {
      setError(err.message);
      setOutput(null);
    }
  };

  useEffect(() => {
    runSimulation('fcfs', SAMPLE_QUEUE, SAMPLE_HEAD, SAMPLE_MAX_CYLINDER, 'right');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    setQueueInput(SAMPLE_QUEUE);
    setInitialHead(SAMPLE_HEAD);
    setMaxCylinder(SAMPLE_MAX_CYLINDER);
    setDirection('right');
    runSimulation(
      selectedAlgo,
      SAMPLE_QUEUE,
      SAMPLE_HEAD,
      SAMPLE_MAX_CYLINDER,
      'right'
    );
  };

  const stepColumns = [
    { key: 'step', label: 'Step', render: (r) => <span className="mono">#{r.step}</span> },
    { key: 'from', label: 'From Cylinder', align: 'right', render: (r) => <span className="mono">{r.from}</span> },
    { key: 'to', label: 'To Cylinder', align: 'right', render: (r) => <strong className="mono">{r.to}</strong> },
    { key: 'distance', label: 'Seek Distance', align: 'right', render: (r) => <span className="mono">{r.distance}</span> },
    { key: 'cumulativeDistance', label: 'Cumulative', align: 'right', render: (r) => <span className="mono">{r.cumulativeDistance}</span> },
    {
      key: 'note',
      label: 'Type',
      render: (r) => {
        if (r.isWrapJump) {
          return <span className="badge badge-ready">Circular Return Jump</span>;
        }
        if (r.isBoundaryStop) {
          return <span className="badge badge-waiting">Disk Boundary</span>;
        }
        return <span className="badge badge-running">Request Served</span>;
      },
    },
  ];

  return (
    <div className="sim-stack" style={{ '--page-accent': 'var(--accent-disk)' }}>
      <header className="page-header">
        <div>
          <span className="page-badge">Category 4 • Disk Scheduling</span>
          <h2 className="page-title">Disk Scheduling Simulator</h2>
          <p className="page-subtitle">
            Simulate disk arm head movement across FCFS, SSTF, SCAN, C-SCAN, LOOK, and
            C-LOOK with configurable disk bounds and initial direction.
          </p>
        </div>
      </header>

      <div className="algo-tabs" role="tablist" aria-label="Disk Scheduling Algorithms">
        {DISK_ALGORITHMS.map((algo) => (
          <button
            key={algo.id}
            type="button"
            role="tab"
            aria-selected={selectedAlgo === algo.id}
            className={`algo-tab ${selectedAlgo === algo.id ? 'active' : ''}`}
            onClick={() => {
              setSelectedAlgo(algo.id);
              runSimulation(algo.id, queueInput, initialHead, maxCylinder, direction);
            }}
          >
            {algo.label}
          </button>
        ))}
      </div>

      <InputForm
        title="Disk Request Queue & Head Parameters"
        subtitle="C-SCAN and C-LOOK include circular return jumps in total seek distance."
        error={error}
        onSubmit={() => runSimulation()}
        onReset={handleReset}
      >
        <div className="form-grid">
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="disk-queue">
              Cylinder Request Queue
            </label>
            <input
              id="disk-queue"
              type="text"
              className="input mono"
              value={queueInput}
              onChange={(e) => setQueueInput(e.target.value)}
              placeholder="e.g. 98, 183, 37, 122, 14, 124, 65, 67"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="disk-head">
              Initial Head Position
            </label>
            <input
              id="disk-head"
              type="number"
              min="0"
              className="input mono"
              value={initialHead}
              onChange={(e) => setInitialHead(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="disk-max">
              Max Cylinder (0 to Max)
            </label>
            <input
              id="disk-max"
              type="number"
              min="1"
              className="input mono"
              value={maxCylinder}
              onChange={(e) => setMaxCylinder(e.target.value)}
            />
          </div>

          <div className="form-group">
            <span className="form-label">Initial Head Direction</span>
            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-btn ${direction === 'right' ? 'active' : ''}`}
                onClick={() => {
                  setDirection('right');
                  runSimulation(selectedAlgo, queueInput, initialHead, maxCylinder, 'right');
                }}
              >
                Toward Max (Right)
              </button>
              <button
                type="button"
                className={`toggle-btn ${direction === 'left' ? 'active' : ''}`}
                onClick={() => {
                  setDirection('left');
                  runSimulation(selectedAlgo, queueInput, initialHead, maxCylinder, 'left');
                }}
              >
                Toward 0 (Left)
              </button>
            </div>
          </div>
        </div>
      </InputForm>

      {output && (
        <>
          <section className="metrics-grid">
            <div className="metric-card">
              <div className="metric-label">Total Seek Distance</div>
              <div className="metric-value">{output.summary.totalSeekDistance}</div>
              <div className="metric-sub">cylinders traversed</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Average Seek / Request</div>
              <div className="metric-value">
                {output.summary.averageSeekDistance.toFixed(2)}
              </div>
              <div className="metric-sub">cylinders per request</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Requests Served</div>
              <div className="metric-value">{output.summary.requestCount}</div>
              <div className="metric-sub">
                Disk range: 0 – {output.maxCylinder}
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Initial Direction</div>
              <div className="metric-value" style={{ fontSize: '1.1rem' }}>
                {output.direction === 'right' ? 'Toward Max →' : '← Toward 0'}
              </div>
              <div className="metric-sub">Start head: {output.initialHead}</div>
            </div>
          </section>

          <Visualization
            type="disk"
            data={output}
            title={`${output.algorithm} — Head Movement Plot`}
            subtitle="Dashed coral lines indicate circular wrap-around jumps."
          />

          <ResultsTable
            title="Head Movement Breakdown"
            columns={stepColumns}
            rows={output.steps}
          />
        </>
      )}
    </div>
  );
}
