import React, { useEffect, useState } from 'react';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';
import { runFIFO } from '../algorithms/page-replacement/fifo.js';
import { runLRU } from '../algorithms/page-replacement/lru.js';
import { runOptimal } from '../algorithms/page-replacement/optimal.js';

const PAGE_ALGORITHMS = [
  { id: 'fifo', label: 'FIFO (First-In, First-Out)', fn: runFIFO },
  { id: 'lru', label: 'LRU (Least Recently Used)', fn: runLRU },
  { id: 'optimal', label: 'Optimal Page Replacement', fn: runOptimal },
];

const SAMPLE_REF_STRING = '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1';
const SAMPLE_FRAMES = 3;

function parseNumberList(raw) {
  const tokens = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    throw new Error('Please enter at least one page number.');
  }
  return tokens.map((token) => {
    const num = Number(token);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error(`"${token}" is not a valid non-negative integer page number.`);
    }
    return num;
  });
}

export default function PageReplacement() {
  const [selectedAlgo, setSelectedAlgo] = useState('fifo');
  const [refInput, setRefInput] = useState(SAMPLE_REF_STRING);
  const [frameCount, setFrameCount] = useState(SAMPLE_FRAMES);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');

  const runSimulation = (
    algoId = selectedAlgo,
    rawRefs = refInput,
    frames = frameCount
  ) => {
    try {
      setError('');
      const parsedRefs = parseNumberList(rawRefs);
      const entry = PAGE_ALGORITHMS.find((a) => a.id === algoId);
      const res = entry.fn(parsedRefs, frames);
      setOutput(res);
    } catch (err) {
      setError(err.message);
      setOutput(null);
    }
  };

  useEffect(() => {
    runSimulation('fifo', SAMPLE_REF_STRING, SAMPLE_FRAMES);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    setRefInput(SAMPLE_REF_STRING);
    setFrameCount(SAMPLE_FRAMES);
    runSimulation(selectedAlgo, SAMPLE_REF_STRING, SAMPLE_FRAMES);
  };

  const stepColumns = [
    { key: 'step', label: 'Step', render: (r) => <span className="mono">#{r.step}</span> },
    { key: 'page', label: 'Page', render: (r) => <strong className="mono">{r.page}</strong> },
    {
      key: 'frames',
      label: 'Frames State',
      render: (r) => (
        <span className="mono">
          [{r.frames.map((f) => (f === null ? '—' : f)).join(', ')}]
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Result',
      render: (r) => (
        <span className={`badge ${r.status === 'Hit' ? 'badge-hit' : 'badge-fault'}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: 'replacedPage',
      label: 'Evicted Page',
      render: (r) => (
        <span className="mono">{r.replacedPage !== null ? r.replacedPage : '—'}</span>
      ),
    },
  ];

  return (
    <div className="sim-stack" style={{ '--page-accent': 'var(--accent-page)' }}>
      <header className="page-header">
        <div>
          <span className="page-badge">Category 3 • Page Replacement</span>
          <h2 className="page-title">Page Replacement Simulator</h2>
          <p className="page-subtitle">
            Trace page frames across a reference string using FIFO, LRU, and Optimal
            replacement policies.
          </p>
        </div>
      </header>

      <div className="algo-tabs" role="tablist" aria-label="Page Replacement Algorithms">
        {PAGE_ALGORITHMS.map((algo) => (
          <button
            key={algo.id}
            type="button"
            role="tab"
            aria-selected={selectedAlgo === algo.id}
            className={`algo-tab ${selectedAlgo === algo.id ? 'active' : ''}`}
            onClick={() => {
              setSelectedAlgo(algo.id);
              runSimulation(algo.id, refInput, frameCount);
            }}
          >
            {algo.label}
          </button>
        ))}
      </div>

      <InputForm
        title="Reference String & Frame Count"
        subtitle="Enter comma- or space-separated non-negative page numbers."
        error={error}
        onSubmit={() => runSimulation()}
        onReset={handleReset}
      >
        <div className="form-grid">
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="page-ref-input">
              Page Reference String
            </label>
            <input
              id="page-ref-input"
              type="text"
              className="input mono"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="e.g. 7, 0, 1, 2, 0, 3, 0, 4"
            />
          </div>

          <div className="form-group" style={{ maxWidth: '240px' }}>
            <label className="form-label" htmlFor="page-frames-input">
              Number of Frames
            </label>
            <input
              id="page-frames-input"
              type="number"
              min="1"
              max="12"
              className="input mono"
              value={frameCount}
              onChange={(e) => setFrameCount(e.target.value)}
            />
          </div>
        </div>
      </InputForm>

      {output && (
        <>
          <section className="metrics-grid">
            <div className="metric-card">
              <div className="metric-label">Total References</div>
              <div className="metric-value">{output.summary.totalReferences}</div>
              <div className="metric-sub">{output.frameCount} memory frames</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Page Faults</div>
              <div className="metric-value" style={{ color: 'var(--status-danger)' }}>
                {output.summary.pageFaults}
              </div>
              <div className="metric-sub">
                Fault Ratio: {output.summary.faultRatio.toFixed(1)}%
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Page Hits</div>
              <div className="metric-value" style={{ color: 'var(--status-success)' }}>
                {output.summary.pageHits}
              </div>
              <div className="metric-sub">
                Hit Ratio: {output.summary.hitRatio.toFixed(1)}%
              </div>
            </div>
          </section>

          <Visualization
            type="page"
            data={output}
            title={`${output.algorithm} — Page Frame Matrix`}
            subtitle="Highlighted cell indicates the updated or matched frame; H = Hit, F = Fault."
          />

          <ResultsTable
            title="Step-by-Step Replacement Log"
            columns={stepColumns}
            rows={output.steps}
          />
        </>
      )}
    </div>
  );
}
