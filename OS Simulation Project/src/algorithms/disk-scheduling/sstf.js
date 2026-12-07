import { buildDiskResult, normalizeDiskInputs } from './fcfs.js';

/**
 * Shortest Seek Time First (SSTF) Disk Scheduling
 * Always selects the pending request closest to the current head position.
 */
export function runSSTF(requests, initialHead, options = {}) {
  const config = normalizeDiskInputs(requests, initialHead, options);
  const pending = config.requests.map((cylinder, index) => ({ cylinder, index }));
  const stops = [];

  let current = config.initialHead;

  while (pending.length > 0) {
    let bestIdx = 0;
    let bestDist = Math.abs(pending[0].cylinder - current);

    for (let i = 1; i < pending.length; i += 1) {
      const dist = Math.abs(pending[i].cylinder - current);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      } else if (dist === bestDist) {
        // Tie-break toward the configured initial direction if equidistant.
        const currentInDir =
          config.direction === 'right'
            ? pending[i].cylinder >= current
            : pending[i].cylinder <= current;
        const bestInDir =
          config.direction === 'right'
            ? pending[bestIdx].cylinder >= current
            : pending[bestIdx].cylinder <= current;
        if (currentInDir && !bestInDir) {
          bestIdx = i;
        }
      }
    }

    const [chosen] = pending.splice(bestIdx, 1);
    stops.push({ cylinder: chosen.cylinder });
    current = chosen.cylinder;
  }

  return buildDiskResult('SSTF (Shortest Seek Time First)', config, stops);
}
