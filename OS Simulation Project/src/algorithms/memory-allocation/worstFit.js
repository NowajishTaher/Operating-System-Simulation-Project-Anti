import { runMemoryAllocation } from './firstFit.js';

/**
 * Worst Fit — allocates the largest available block that fits the process,
 * leaving behind the largest possible remaining hole.
 */
export function runWorstFit(blocks, processes, options = {}) {
  return runMemoryAllocation(
    'Worst Fit',
    blocks,
    processes,
    (blockStates, _procSize, canFit) => {
      let worstIdx = -1;
      let maxRemaining = -1;

      for (let i = 0; i < blockStates.length; i += 1) {
        const block = blockStates[i];
        if (canFit(block) && block.remainingSize > maxRemaining) {
          maxRemaining = block.remainingSize;
          worstIdx = i;
        }
      }

      return worstIdx;
    },
    options
  );
}
