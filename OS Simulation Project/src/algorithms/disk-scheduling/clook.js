import { buildDiskResult, normalizeDiskInputs } from './fcfs.js';

/**
 * C-LOOK (Circular LOOK) Disk Scheduling
 * Sweeps to the farthest request in one direction, then jumps directly to the
 * farthest request on the opposite side (jump included in seek distance).
 */
export function runCLOOK(requests, initialHead, options = {}) {
  const config = normalizeDiskInputs(requests, initialHead, options);
  const { initialHead: head, direction } = config;

  const equal = config.requests.filter((r) => r === head);
  const stops = equal.map((cylinder) => ({ cylinder }));

  if (direction === 'right') {
    const right = config.requests.filter((r) => r > head).sort((a, b) => a - b);
    const left = config.requests.filter((r) => r < head).sort((a, b) => a - b);

    right.forEach((cylinder) => stops.push({ cylinder }));
    left.forEach((cylinder, index) =>
      stops.push({ cylinder, isWrapJump: index === 0 })
    );
  } else {
    const left = config.requests.filter((r) => r < head).sort((a, b) => b - a);
    const right = config.requests.filter((r) => r > head).sort((a, b) => b - a);

    left.forEach((cylinder) => stops.push({ cylinder }));
    right.forEach((cylinder, index) =>
      stops.push({ cylinder, isWrapJump: index === 0 })
    );
  }

  return buildDiskResult('C-LOOK (Circular LOOK)', config, stops);
}
