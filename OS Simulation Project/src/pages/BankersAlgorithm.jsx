import React, { useEffect, useState } from 'react';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';
import { runBankersAlgorithm } from '../algorithms/deadlock-avoidance/bankers.js';

const SAFE_SAMPLE = {
  numProcesses: 5,
  numResources: 3,
  available: [3, 3, 2],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
};

const UNSAFE_SAMPLE = {
  numProcesses: 4,
  numResources: 3,
  available: [0, 1, 1],
  allocation: [
    [1, 0, 1],
    [2, 1, 0],
    [1, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [3, 2, 2],
    [3, 2, 2],
    [2, 2, 3],
    [2, 2, 3],
  ],
};

function getResourceNames(count) {
  return Array.from({ length: count }, (_, idx) =>
    idx < 26 ? String.fromCharCode(65 + idx) : `R${idx + 1}`
  );
}

function getProcessIds(count) {
  return Array.from({ length: count }, (_, idx) => `P${idx}`);
}

export default function BankersAlgorithm() {
  const [numProcesses, setNumProcesses] = useState(SAFE_SAMPLE.numProcesses);
  const [numResources, setNumResources] = useState(SAFE_SAMPLE.numResources);
  const [available, setAvailable] = useState(SAFE_SAMPLE.available);
  const [allocation, setAllocation] = useState(SAFE_SAMPLE.allocation);
  const [max, setMax] = useState(SAFE_SAMPLE.max);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');

  const runSimulation = (
    pCount = numProcesses,
    rCount = numResources,
    avail = available,
    allocMat = allocation,
    maxMat = max
  ) => {
    try {
      setError('');
      const res = runBankersAlgorithm({
        processIds: getProcessIds(pCount),
        resourceNames: getResourceNames(rCount),
        allocation: allocMat,
        max: maxMat,
        available: avail,
      });
      setOutput(res);
    } catch (err) {
      setError(err.message);
      setOutput(null);
    }
  };

  const applySample = (sample) => {
    setNumProcesses(sample.numProcesses);
    setNumResources(sample.numResources);
    setAvailable(sample.available);
    setAllocation(sample.allocation);
    setMax(sample.max);
    runSimulation(
      sample.numProcesses,
      sample.numResources,
      sample.available,
      sample.allocation,
      sample.max
    );
  };

  useEffect(() => {
    applySample(SAFE_SAMPLE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResize = (nextProcs, nextRes) => {
    const pCount = Math.max(1, Math.min(8, Number(nextProcs) || 1));
    const rCount = Math.max(1, Math.min(6, Number(nextRes) || 1));

    const nextAvail = Array.from({ length: rCount }, (_, j) => available[j] ?? 1);
    const resizeMatrix = (mat, fallbackVal) =>
      Array.from({ length: pCount }, (_, i) =>
        Array.from({ length: rCount }, (_, j) => mat[i]?.[j] ?? fallbackVal)
      );

    const nextAlloc = resizeMatrix(allocation, 0);
    const nextMax = resizeMatrix(max, 1);

    setNumProcesses(pCount);
    setNumResources(rCount);
    setAvailable(nextAvail);
    setAllocation(nextAlloc);
    setMax(nextMax);
  };

  const updateMatrixCell = (setter, rowIdx, colIdx, value) => {
    setter((prev) =>
      prev.map((row, r) =>
        r === rowIdx ? row.map((cell, c) => (c === colIdx ? value : cell)) : row
      )
    );
  };

  const resourceNames = getResourceNames(numResources);
  const processIds = getProcessIds(numProcesses);

  const needRows = output
    ? output.processIds.map((pid, idx) => ({
        id: pid,
        allocation: output.allocation[idx],
        max: output.max[idx],
        need: output.need[idx],
      }))
    : [];

  const needColumns = [
    { key: 'id', label: 'Process', render: (r) => <strong className="mono">{r.id}</strong> },
    {
      key: 'allocation',
      label: `Allocation (${output?.resourceNames.join(' ') ?? ''})`,
      render: (r) => <span className="mono">[{r.allocation.join(', ')}]</span>,
    },
    {
      key: 'max',
      label: `Max (${output?.resourceNames.join(' ') ?? ''})`,
      render: (r) => <span className="mono">[{r.max.join(', ')}]</span>,
    },
    {
      key: 'need',
      label: `Need = Max - Allocation`,
      render: (r) => (
        <strong className="mono" style={{ color: 'var(--accent-primary)' }}>
          [{r.need.join(', ')}]
        </strong>
      ),
    },
  ];

  return (
    <div className="sim-stack" style={{ '--page-accent': 'var(--accent-banker)' }}>
      <header className="page-header">
        <div>
          <span className="page-badge">Category 5 • Deadlock Avoidance</span>
          <h2 className="page-title">Banker&apos;s Algorithm Simulator</h2>
          <p className="page-subtitle">
            Enter Allocation, Max, and Available resources to compute the Need matrix,
            run the Safety Check, and detect a valid Safe Sequence.
          </p>
        </div>
      </header>

      <InputForm
        title="Resource Allocation & Max Matrices"
        subtitle="All values must be non-negative integers with Allocation <= Max."
        error={error}
        submitLabel="Run Safety Check"
        resetLabel="Load Safe Sample"
        onSubmit={() => runSimulation()}
        onReset={() => applySample(SAFE_SAMPLE)}
        extraActions={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => applySample(UNSAFE_SAMPLE)}
          >
            Load Unsafe Sample
          </button>
        }
      >
        <div className="form-grid" style={{ maxWidth: '460px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="banker-procs">
              Processes (1–8)
            </label>
            <input
              id="banker-procs"
              type="number"
              min="1"
              max="8"
              className="input mono"
              value={numProcesses}
              onChange={(e) => handleResize(e.target.value, numResources)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="banker-res">
              Resource Types (1–6)
            </label>
            <input
              id="banker-res"
              type="number"
              min="1"
              max="6"
              className="input mono"
              value={numResources}
              onChange={(e) => handleResize(numProcesses, e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <span className="form-label">Available Resources Vector</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {resourceNames.map((resName, j) => (
              <div
                key={resName}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span className="mono" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {resName}:
                </span>
                <input
                  type="number"
                  min="0"
                  className="matrix-input"
                  value={available[j]}
                  aria-label={`Available ${resName}`}
                  onChange={(e) =>
                    setAvailable((prev) =>
                      prev.map((v, idx) => (idx === j ? e.target.value : v))
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div className="form-group">
            <span className="form-label">Allocation Matrix</span>
            <div className="table-wrapper matrix-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Process</th>
                    {resourceNames.map((r) => (
                      <th key={r} style={{ textAlign: 'center' }}>
                        {r}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {processIds.map((pid, i) => (
                    <tr key={pid}>
                      <td className="mono">{pid}</td>
                      {resourceNames.map((r, j) => (
                        <td key={r} style={{ textAlign: 'center' }}>
                          <input
                            type="number"
                            min="0"
                            className="matrix-input"
                            value={allocation[i]?.[j] ?? 0}
                            aria-label={`Allocation ${pid} ${r}`}
                            onChange={(e) =>
                              updateMatrixCell(setAllocation, i, j, e.target.value)
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">Max Demand Matrix</span>
            <div className="table-wrapper matrix-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Process</th>
                    {resourceNames.map((r) => (
                      <th key={r} style={{ textAlign: 'center' }}>
                        {r}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {processIds.map((pid, i) => (
                    <tr key={pid}>
                      <td className="mono">{pid}</td>
                      {resourceNames.map((r, j) => (
                        <td key={r} style={{ textAlign: 'center' }}>
                          <input
                            type="number"
                            min="0"
                            className="matrix-input"
                            value={max[i]?.[j] ?? 0}
                            aria-label={`Max ${pid} ${r}`}
                            onChange={(e) =>
                              updateMatrixCell(setMax, i, j, e.target.value)
                            }
                          />
                        </td>
                      ))}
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
              <div className="metric-label">Safety Status</div>
              <div
                className="metric-value"
                style={{
                  color: output.isSafe
                    ? 'var(--status-success)'
                    : 'var(--status-danger)',
                }}
              >
                {output.isSafe ? 'SAFE' : 'UNSAFE'}
              </div>
              <div className="metric-sub">
                {output.isSafe ? 'Deadlock avoided' : 'Potential deadlock state'}
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Safe Sequence</div>
              <div className="metric-value" style={{ fontSize: '1.05rem' }}>
                {output.isSafe ? output.safeSequence.join(' → ') : 'None'}
              </div>
              <div className="metric-sub">
                {output.safeSequence.length} / {output.processIds.length} completed
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Initial Available</div>
              <div className="metric-value" style={{ fontSize: '1.1rem' }}>
                [{output.available.join(', ')}]
              </div>
              <div className="metric-sub">{output.resourceNames.join(', ')}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Final Work Vector</div>
              <div className="metric-value" style={{ fontSize: '1.1rem' }}>
                [{output.finalWork.join(', ')}]
              </div>
              <div className="metric-sub">after safe allocations</div>
            </div>
          </section>

          <Visualization
            type="bankers"
            data={output}
            title="Safety Check & Safe-Sequence Detection"
          />

          <ResultsTable
            title="Computed Need Matrix"
            subtitle="Need[i][j] = Max[i][j] - Allocation[i][j]"
            columns={needColumns}
            rows={needRows}
          />
        </>
      )}
    </div>
  );
}
