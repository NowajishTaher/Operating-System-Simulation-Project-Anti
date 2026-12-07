import { buildDiskResult, normalizeDiskInputs } from './fcfs.js';

/**
 * SCAN (Elevator) Disk Scheduling
 * Moves toward one end of the disk servicing requests, reaches the boundary
 * before reversing when requests remain on the opposite side.
 */
export function runSCAN(requests, initialHead, options = {}) {
  const config = normalizeDiskInputs(requests, initialHead, options);
  const { initialHead: head, maxCylinder, direction } = config;

  const left = config.requests.filter((r) => r < head).sort((a, b) => b - a);
  const right = config.requests.filter((r) => r > head).sort((a, b) => a - b);
  const equal = config.requests.filter((r) => r === head);

  const stops = equal.map((cylinder) => ({ cylinder }));

  if (direction === 'right') {
    right.forEach((cylinder) => stops.push({ cylinder }));
    if (left.length > 0) {
      const lastPos = stops.length > 0 ? stops[stops.length - 1].cylinder : head;
      if (lastPos !== maxCylinder) {
        stops.push({ cylinder: maxCylinder, isBoundaryStop: true });
      }
      left.forEach((cylinder) => stops.push({ cylinder }));
    }
  } else {
    left.forEach((cylinder) => stops.push({ cylinder }));
    if (right.length > 0) {
      const lastPos = stops.length > 0 ? stops[stops.length - 1].cylinder : head;
      if (lastPos !== 0) {
        stops.push({ cylinder: 0, isBoundaryStop: true });
      }
      right.forEach((cylinder) => stops.push({ cylinder }));
    }
  }

  return buildDiskResult('SCAN (Elevator)', config, stops);
}
