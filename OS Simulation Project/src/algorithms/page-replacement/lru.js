import { buildPageResult, normalizePageInputs } from './fifo.js';

/**
 * Least Recently Used (LRU) Page Replacement
 * Evicts the page in memory that has not been referenced for the longest time.
 */
export function runLRU(referenceString, frameCount) {
  const { referenceString: refs, frameCount: count } = normalizePageInputs(
    referenceString,
    frameCount
  );

  const frames = Array(count).fill(null);
  const lastUsed = new Map();
  const steps = [];

  refs.forEach((page, idx) => {
    const hitIndex = frames.indexOf(page);

    if (hitIndex !== -1) {
      lastUsed.set(page, idx);
      steps.push({
        step: idx + 1,
        page,
        frames: [...frames],
        status: 'Hit',
        activeFrameIndex: hitIndex,
        replacedPage: null,
      });
      return;
    }

    const emptyIndex = frames.indexOf(null);
    let targetIndex;
    let replacedPage = null;

    if (emptyIndex !== -1) {
      targetIndex = emptyIndex;
    } else {
      let lruIndex = 0;
      let oldestUse = Infinity;

      for (let f = 0; f < frames.length; f += 1) {
        const candidatePage = frames[f];
        const usedAt = lastUsed.get(candidatePage) ?? -1;
        if (usedAt < oldestUse) {
          oldestUse = usedAt;
          lruIndex = f;
        }
      }

      targetIndex = lruIndex;
      replacedPage = frames[targetIndex];
      lastUsed.delete(replacedPage);
    }

    frames[targetIndex] = page;
    lastUsed.set(page, idx);

    steps.push({
      step: idx + 1,
      page,
      frames: [...frames],
      status: 'Fault',
      activeFrameIndex: targetIndex,
      replacedPage,
    });
  });

  return buildPageResult('LRU (Least Recently Used)', count, refs, steps);
}
