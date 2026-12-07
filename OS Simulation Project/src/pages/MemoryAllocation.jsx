import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';
import { runFirstFit } from '../algorithms/memory-allocation/firstFit.js';
import { runBestFit } from '../algorithms/memory-allocation/bestFit.js';
import { runWorstFit } from '../algorithms/memory-allocation/worstFit.js';

const MEMORY_ALGORITHMS = [
  { id: 'first-fit', label: 'First Fit', fn: runFirstFit },
  { id: 'best-fit', label: 'Best Fit', fn: runBestFit },
  { id: 'worst-fit', label: 'Worst Fit', fn: runWorstFit },
];

const SAMPLE_BLOCKS = [
  { id: 'B1', size: 100 },
  { id: 'B2', size: 500 },
  { id: 'B3', size: 200 },
  { id: 'B4', size: 300 },
  { id: 'B5', size: 600 },
];

const SAMPLE_PROCESSES = [
  { id: 'P1', size: 212 },
  { id: 'P2', size: 417 },
  { id: 'P3', size: 112 },
  { id: 'P4', size: 426 },
];

export default function MemoryAllocation() {
  const [selectedAlgo, setSelectedAlgo] = useState('first-fit');
  const [blocks, setBlocks] = useState(SAMPLE_BLOCKS);
  const [processes, setProcesses] = useState(SAMPLE_PROCESSES);
  const [allowSplitting, setAllowSplitting] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');

  const runSimulation = (
    algoId = selectedAlgo,
    blockList = blocks,
    procList = processes,
    splitting = allowSplitting
  ) => {
    try {
      setError('');
      const entry = MEMORY_ALGORITHMS.find((a) => a.id === algoId);
      const res = entry.fn(blockList, procList, { allowSplitting: splitting });
      setOutput(res);
    } catch (err) {
      setError(err.message);
      setOutput(null);
    }
  };

  useEffect(() => {
    runSimulation('first-fit', SAMPLE_BLOCKS, SAMPLE_PROCESSES, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    setBlocks(SAMPLE_BLOCKS);
    setProcesses(SAMPLE_PROCESSES);
    setAllowSplitting(false);
    runSimulation(selectedAlgo, SAMPLE_BLOCKS, SAMPLE_PROCESSES, false);
  };

  const resultColumns = [
    { key: 'processId', label: 'Process', render: (r) => <strong className="mono">{r.processId}</strong> },
    { key: 'processSize', label: 'Requested Size', align: 'right', render: (r) => <span className="mono">{r.processSize} KB</span> },
    {
      key: 'allocated',
      label: 'Status',
      render: (r) => (
        <span className={`badge ${r.allocated ? 'badge-safe' : 'badge-unsafe'}`}>
          {r.allocated ? 'Allocated' : 'Not Allocated'}
        </span>
      ),
    },
    { key: 'blockId', label: 'Block ID', render: (r) => <span className="mono">{r.blockId || '—'}</span> },
    { key: 'blockSize', label: 'Block Size', align: 'right', render: (r) => <span className="mono">{r.blockSize ? `${r.blockSize} KB` : '—'}</span> },
    { key: 'fragmentation', label: 'Remaining in Block', align: 'right', render: (r) => <span className="mono">{r.fragmentation !== null ? `${r.fragmentation} KB` : '—'}</span> },
  ];

  return (
    <div className="sim-stack" style={{ '--page-accent': 'var(--accent-memory)' }}>
      <header className="page-header">
        <div>
          <span className="page-badge">Category 2 • Contiguous Memory Allocation</span>
          <h2 className="page-title">Memory Allocation Simulator</h2>
          <p className="page-subtitle">
            Allocate incoming processes to contiguous memory blocks using First Fit,
            Best Fit, or Worst Fit and inspect fragmentation.
          </p>
        </div>
      </header>

      <div className="algo-tabs" role="tablist" aria-label="Memory Allocation Algorithms">
        {MEMORY_ALGORITHMS.map((algo) => (
          <button
            key={algo.id}
            type="button"
            role="tab"
            aria-selected={selectedAlgo === algo.id}
            className={`algo-tab ${selectedAlgo === algo.id ? 'active' : ''}`}
            onClick={() => {
              setSelectedAlgo(algo.id);
              runSimulation(algo.id, blocks, processes, allowSplitting);
            }}
          >
            {algo.label}
          </button>
        ))}
      </div>

      <InputForm
        title="Memory Partitions & Process Requests"
        subtitle="Configure memory block sizes and process sizes in KB."
        error={error}
        onSubmit={() => runSimulation()}
        onReset={handleReset}
      >
        <div className="form-group">
          <span className="form-label">Block Allocation Mode</span>
          <div className="toggle-group" style={{ width: 'fit-content' }}>
            <button
              type="button"
              className={`toggle-btn ${!allowSplitting ? 'active' : ''}`}
              onClick={() => {
                setAllowSplitting(false);
                runSimulation(selectedAlgo, blocks, processes, false);
              }}
            >
              Fixed Partitions (1 Process / Block)
            </button>
            <button
              type="button"
              className={`toggle-btn ${allowSplitting ? 'active' : ''}`}
              onClick={() => {
                setAllowSplitting(true);
                runSimulation(selectedAlgo, blocks, processes, true);
              }}
            >
              Dynamic Hole Splitting
            </button>
          </div>
        </div>

        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <div className="sim-stack" style={{ gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-label">Memory Blocks (KB)</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setBlocks((prev) => [...prev, { id: `B${prev.length + 1}`, size: 250 }])
                }
              >
                <Plus size={14} />
                <span>Add Block</span>
              </button>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Block</th>
                    <th>Size (KB)</th>
                    <th style={{ textAlign: 'right' }}>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map((b, idx) => (
                    <tr key={idx}>
                      <td className="mono">{b.id}</td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          className="input input-sm mono"
                          value={b.size}
                          onChange={(e) =>
                            setBlocks((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, size: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={blocks.length <= 1}
                          onClick={() =>
                            setBlocks((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="sim-stack" style={{ gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-label">Processes (KB)</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setProcesses((prev) => [
                    ...prev,
                    { id: `P${prev.length + 1}`, size: 150 },
                  ])
                }
              >
                <Plus size={14} />
                <span>Add Process</span>
              </button>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Process ID</th>
                    <th>Size (KB)</th>
                    <th style={{ textAlign: 'right' }}>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {processes.map((p, idx) => (
                    <tr key={idx}>
                      <td>
                        <input
                          type="text"
                          className="input input-sm mono"
                          value={p.id}
                          onChange={(e) =>
                            setProcesses((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, id: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          className="input input-sm mono"
                          value={p.size}
                          onChange={(e) =>
                            setProcesses((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, size: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={processes.length <= 1}
                          onClick={() =>
                            setProcesses((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </InputForm>

      {output && (
        <>
          <section className="metrics-grid">
            <div className="metric-card">
              <div className="metric-label">Memory Utilization</div>
              <div className="metric-value">
                {output.summary.utilizationPercent.toFixed(1)}%
              </div>
              <div className="metric-sub">
                {output.summary.totalUsedMemory} / {output.summary.totalMemory} KB
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Allocated Processes</div>
              <div className="metric-value">
                {output.summary.allocatedCount} / {output.results.length}
              </div>
              <div className="metric-sub">
                Unallocated: {output.summary.unallocatedCount}
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Internal Fragmentation</div>
              <div className="metric-value">
                {output.summary.internalFragmentation} KB
              </div>
              <div className="metric-sub">unused inside allocated blocks</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">External Fragmentation</div>
              <div className="metric-value">
                {output.summary.externalFragmentation} KB
              </div>
              <div className="metric-sub">free holes when process blocked</div>
            </div>
          </section>

          <Visualization
            type="memory"
            data={output}
            title={`${output.algorithm} — Memory Blocks Visualization`}
          />

          <ResultsTable
            title="Process Allocation Summary"
            columns={resultColumns}
            rows={output.results}
          />
        </>
      )}
    </div>
  );
}
