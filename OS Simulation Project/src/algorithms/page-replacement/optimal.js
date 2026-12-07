import { buildPageResult, normalizePageInputs } from './fifo.js';

/**
 * Optimal Page Replacement (Belady's Algorithm)
 * Evicts the page that will not be used for the longest duration in the future.
 * Ties (such as multiple pages never used again) are broken by earliest load order.
 */
export function runOptimal(referenceString, frameCount) {
  const { referenceString: refs, frameCount: count } = normalizePageInputs(
    referenceString,
    frameCount
  );

  const frames = Array(count).fill(null);
  const loadedAt = new Map();
  const steps = [];

  refs.forEach((page, idx) => {
    const hitIndex = frames.indexOf(page);

    if (hitIndex !== -1) {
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
      let victimIndex = 0;
      let farthestUse = -1;
      let earliestLoad = Infinity;

      for (let f = 0; f < frames.length; f += 1) {
        const candidatePage = frames[f];
        const nextPos = refs.indexOf(candidatePage, idx + 1);
        const distance = nextPos === -1 ? Infinity : nextPos;
        const loadOrder = loadedAt.get(candidatePage) ?? 0;

        if (
          distance > farthestUse ||
          (distance === farthestUse && loadOrder < earliestLoad)
        ) {
          farthestUse = distance;
          earliestLoad = loadOrder;
          victimIndex = f;
        }
      }

      targetIndex = victimIndex;
      replacedPage = frames[targetIndex];
      loadedAt.delete(replacedPage);
    }

    frames[targetIndex] = page;
    loadedAt.set(page, idx);

    steps.push({
      step: idx + 1,
      page,
      frames: [...frames],
      status: 'Fault',
      activeFrameIndex: targetIndex,
      replacedPage,
    });
  });

  return buildPageResult('Optimal Page Replacement', count, refs, steps);
}
