/**
 * Banker's Algorithm — Deadlock Avoidance
 * Computes the Need matrix (Max - Allocation) and performs the Safety Check
 * to determine whether the system is in a safe state and find a Safe Sequence.
 */

function validateMatrix(matrix, rows, cols, label) {
  if (!Array.isArray(matrix) || matrix.length !== rows) {
    throw new Error(`${label} matrix must have ${rows} rows.`);
  }
  return matrix.map((row, rIdx) => {
    if (!Array.isArray(row) || row.length !== cols) {
      throw new Error(`${label} row ${rIdx + 1} must have ${cols} columns.`);
    }
    return row.map((val, cIdx) => {
      const num = Number(val);
      if (!Number.isInteger(num) || num < 0) {
        throw new Error(
          `${label}[P${rIdx}][R${cIdx}] must be a non-negative integer.`
        );
      }
      return num;
    });
  });
}

export function runBankersAlgorithm({
  processIds,
  resourceNames,
  allocation,
  max,
  available,
}) {
  if (!Array.isArray(processIds) || processIds.length === 0) {
    throw new Error('At least one process is required.');
  }
  if (!Array.isArray(resourceNames) || resourceNames.length === 0) {
    throw new Error('At least one resource type is required.');
  }

  const n = processIds.length;
  const m = resourceNames.length;

  const allocMatrix = validateMatrix(allocation, n, m, 'Allocation');
  const maxMatrix = validateMatrix(max, n, m, 'Max');

  if (!Array.isArray(available) || available.length !== m) {
    throw new Error(`Available vector must have ${m} entries.`);
  }

  const availVector = available.map((val, j) => {
    const num = Number(val);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error(
        `Available[${resourceNames[j]}] must be a non-negative integer.`
      );
    }
    return num;
  });

  // Compute Need = Max - Allocation and verify Allocation <= Max
  const needMatrix = allocMatrix.map((allocRow, i) =>
    allocRow.map((allocVal, j) => {
      const maxVal = maxMatrix[i][j];
      if (allocVal > maxVal) {
        throw new Error(
          `Allocation (${allocVal}) exceeds Max (${maxVal}) for ${processIds[i]}, ${resourceNames[j]}.`
        );
      }
      return maxVal - allocVal;
    })
  );

  // Safety Check & Safe-Sequence Detection
  const work = [...availVector];
  const finish = Array(n).fill(false);
  const safeSequence = [];
  const steps = [];

  while (safeSequence.length < n) {
    let foundIndex = -1;

    for (let i = 0; i < n; i += 1) {
      if (finish[i]) continue;
      const canSatisfy = needMatrix[i].every((needVal, j) => needVal <= work[j]);
      if (canSatisfy) {
        foundIndex = i;
        break;
      }
    }

    if (foundIndex === -1) {
      break;
    }

    const workBefore = [...work];
    for (let j = 0; j < m; j += 1) {
      work[j] += allocMatrix[foundIndex][j];
    }
    finish[foundIndex] = true;
    safeSequence.push(processIds[foundIndex]);

    steps.push({
      step: steps.length + 1,
      processId: processIds[foundIndex],
      need: [...needMatrix[foundIndex]],
      allocation: [...allocMatrix[foundIndex]],
      workBefore,
      workAfter: [...work],
      granted: true,
      message: `${processIds[foundIndex]} satisfies Need [${needMatrix[foundIndex].join(', ')}] <= Work [${workBefore.join(', ')}]; releases Allocation to make Work = [${work.join(', ')}].`,
    });
  }

  const unfinishedProcesses = processIds.filter((_, idx) => !finish[idx]);
  const isSafe = unfinishedProcesses.length === 0;

  if (!isSafe) {
    steps.push({
      step: steps.length + 1,
      processId: null,
      need: null,
      allocation: null,
      workBefore: [...work],
      workAfter: [...work],
      granted: false,
      message: `No unfinished process (${unfinishedProcesses.join(', ')}) has Need <= Work [${work.join(', ')}]. System is in an UNSAFE state.`,
    });
  }

  return {
    algorithm: "Banker's Algorithm (Safety Check)",
    processIds,
    resourceNames,
    allocation: allocMatrix,
    max: maxMatrix,
    need: needMatrix,
    available: availVector,
    isSafe,
    safeSequence,
    finalWork: work,
    unfinishedProcesses,
    steps,
  };
}
