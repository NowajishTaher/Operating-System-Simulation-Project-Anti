/**
 * Shared validation and runner for Page Replacement algorithms,
 * plus the FIFO (First-In, First-Out) implementation.
 */

export function normalizePageInputs(referenceString, frameCount) {
  if (!Array.isArray(referenceString) || referenceString.length === 0) {
    throw new Error('Reference string must contain at least one page number.');
  }

  const normalizedRefs = referenceString.map((val, idx) => {
    const num = Number(val);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error(
        `Invalid page "${val}" at position ${idx + 1}. All pages must be non-negative integers.`
      );
    }
    return num;
  });

  const frames = Number(frameCount);
  if (!Number.isInteger(frames) || frames <= 0) {
    throw new Error('Number of frames must be a positive integer (>= 1).');
  }

  return { referenceString: normalizedRefs, frameCount: frames };
}

export function buildPageResult(algorithm, frameCount, referenceString, steps) {
  const totalReferences = steps.length;
  const pageFaults = steps.filter((s) => s.status === 'Fault').length;
  const pageHits = totalReferences - pageFaults;
  const hitRatio = totalReferences > 0 ? (pageHits / totalReferences) * 100 : 0;
  const faultRatio = totalReferences > 0 ? (pageFaults / totalReferences) * 100 : 0;

  return {
    algorithm,
    frameCount,
    referenceString,
    steps,
    summary: {
      totalReferences,
      pageFaults,
      pageHits,
      hitRatio,
      faultRatio,
    },
  };
}

/**
 * First-In, First-Out (FIFO) Page Replacement
 * Evicts the page that entered memory earliest.
 */
export function runFIFO(referenceString, frameCount) {
  const { referenceString: refs, frameCount: count } = normalizePageInputs(
    referenceString,
    frameCount
  );

  const frames = Array(count).fill(null);
  const loadQueue = [];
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
      const oldestPage = loadQueue.shift();
      targetIndex = frames.indexOf(oldestPage);
      replacedPage = oldestPage;
    }

    frames[targetIndex] = page;
    loadQueue.push(page);

    steps.push({
      step: idx + 1,
      page,
      frames: [...frames],
      status: 'Fault',
      activeFrameIndex: targetIndex,
      replacedPage,
    });
  });

  return buildPageResult('FIFO (First-In, First-Out)', count, refs, steps);
}
