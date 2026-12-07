/**
 * Shared validation and allocation runner for Contiguous Memory Allocation,
 * plus the First Fit algorithm implementation.
 */

export function normalizeMemoryInputs(blocks, processes) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    throw new Error('Please provide at least one memory block.');
  }
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new Error('Please provide at least one process.');
  }

  const normalizedBlocks = blocks.map((b, index) => {
    const isObj = typeof b === 'object' && b !== null;
    const id = isObj && b.id ? String(b.id).trim() : `B${index + 1}`;
    const size = Number(isObj ? b.size : b);
    if (!Number.isInteger(size) || size <= 0) {
      throw new Error(`Memory block "${id}" must have a positive integer size.`);
    }
    return { id, size, index };
  });

  const seenProcIds = new Set();
  const normalizedProcesses = processes.map((p, index) => {
    const isObj = typeof p === 'object' && p !== null;
    const id = isObj && p.id ? String(p.id).trim() : `P${index + 1}`;
    if (seenProcIds.has(id.toLowerCase())) {
      throw new Error(`Duplicate Process ID "${id}". Each process must be unique.`);
    }
    seenProcIds.add(id.toLowerCase());

    const size = Number(isObj ? p.size : p);
    if (!Number.isInteger(size) || size <= 0) {
      throw new Error(`Process "${id}" must have a positive integer memory size.`);
    }
    return { id, size, index };
  });

  return { normalizedBlocks, normalizedProcesses };
}

export function runMemoryAllocation(
  algorithmName,
  blocks,
  processes,
  selectBlockIndex,
  { allowSplitting = false } = {}
) {
  const { normalizedBlocks, normalizedProcesses } = normalizeMemoryInputs(blocks, processes);

  const blockStates = normalizedBlocks.map((b) => ({
    id: b.id,
    initialSize: b.size,
    remainingSize: b.size,
    usedSize: 0,
    allocations: [],
    isOccupied: false,
  }));

  const processResults = [];
  const steps = [];

  for (const proc of normalizedProcesses) {
    const canFit = (block) =>
      (allowSplitting || !block.isOccupied) && block.remainingSize >= proc.size;

    const chosenIdx = selectBlockIndex(blockStates, proc.size, canFit);

    if (chosenIdx === -1) {
      processResults.push({
        processId: proc.id,
        processSize: proc.size,
        allocated: false,
        blockId: null,
        blockSize: null,
        fragmentation: null,
      });
      steps.push({
        processId: proc.id,
        processSize: proc.size,
        blockId: null,
        allocated: false,
        message: `No available block can fit ${proc.id} (${proc.size} KB).`,
      });
    } else {
      const target = blockStates[chosenIdx];
      target.allocations.push({ processId: proc.id, size: proc.size });
      target.usedSize += proc.size;
      target.remainingSize -= proc.size;
      target.isOccupied = true;

      processResults.push({
        processId: proc.id,
        processSize: proc.size,
        allocated: true,
        blockId: target.id,
        blockSize: target.initialSize,
        fragmentation: target.remainingSize,
      });
      steps.push({
        processId: proc.id,
        processSize: proc.size,
        blockId: target.id,
        allocated: true,
        message: `Allocated ${proc.id} (${proc.size} KB) to ${target.id} (${target.initialSize} KB) — ${target.remainingSize} KB remaining.`,
      });
    }
  }

  const totalMemory = blockStates.reduce((sum, b) => sum + b.initialSize, 0);
  const totalUsedMemory = blockStates.reduce((sum, b) => sum + b.usedSize, 0);
  const totalFreeMemory = totalMemory - totalUsedMemory;
  const allocatedCount = processResults.filter((r) => r.allocated).length;
  const unallocatedCount = processResults.length - allocatedCount;

  const internalFragmentation = allowSplitting
    ? 0
    : blockStates.reduce(
        (sum, b) => (b.isOccupied ? sum + b.remainingSize : sum),
        0
      );

  const externalFragmentation =
    unallocatedCount > 0
      ? blockStates.reduce(
          (sum, b) => (allowSplitting || !b.isOccupied ? sum + b.remainingSize : sum),
          0
        )
      : 0;

  return {
    algorithm: algorithmName,
    allowSplitting,
    blocks: blockStates,
    results: processResults,
    steps,
    summary: {
      totalMemory,
      totalUsedMemory,
      totalFreeMemory,
      utilizationPercent: totalMemory > 0 ? (totalUsedMemory / totalMemory) * 100 : 0,
      allocatedCount,
      unallocatedCount,
      internalFragmentation,
      externalFragmentation,
    },
  };
}

/**
 * First Fit — allocates the first available block large enough for the process.
 */
export function runFirstFit(blocks, processes, options = {}) {
  return runMemoryAllocation(
    'First Fit',
    blocks,
    processes,
    (blockStates, _procSize, canFit) => blockStates.findIndex((b) => canFit(b)),
    options
  );
}
