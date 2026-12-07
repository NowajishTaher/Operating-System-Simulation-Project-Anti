import { buildDiskResult, normalizeDiskInputs } from './fcfs.js';

/**
 * LOOK Disk Scheduling
 * Like SCAN, but reverses immediately at the farthest request without traveling
 * to the physical disk boundary.
 */
export function runLOOK(requests, initialHead, options = {}) {
  const config = normalizeDiskInputs(requests, initialHead, options);
  const { initialHead: head, direction } = config;

  const left = config.requests.filter((r) => r < head).sort((a, b) => b - a);
  const right = config.requests.filter((r) => r > head).sort((a, b) => a - b);
  const equal = config.requests.filter((r) => r === head);

  const stops = equal.map((cylinder) => ({ cylinder }));

  if (direction === 'right') {
    right.forEach((cylinder) => stops.push({ cylinder }));
    left.forEach((cylinder) => stops.push({ cylinder }));
  } else {
    left.forEach((cylinder) => stops.push({ cylinder }));
    right.forEach((cylinder) => stops.push({ cylinder }));
  }

  return buildDiskResult('LOOK', config, stops);
}
