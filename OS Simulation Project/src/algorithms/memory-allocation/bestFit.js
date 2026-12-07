import { runMemoryAllocation } from './firstFit.js';

/**
 * Best Fit — allocates the smallest available block that fits the process,
 * minimizing leftover space in the chosen block.
 */
export function runBestFit(blocks, processes, options = {}) {
  return runMemoryAllocation(
    'Best Fit',
    blocks,
    processes,
    (blockStates, _procSize, canFit) => {
      let bestIdx = -1;
      let minRemaining = Infinity;

      for (let i = 0; i < blockStates.length; i += 1) {
        const block = blockStates[i];
        if (canFit(block) && block.remainingSize < minRemaining) {
          minRemaining = block.remainingSize;
          bestIdx = i;
        }
      }

      return bestIdx;
    },
    options
  );
}
