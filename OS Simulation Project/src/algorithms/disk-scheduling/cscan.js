import { buildDiskResult, normalizeDiskInputs } from './fcfs.js';

/**
 * C-SCAN (Circular SCAN) Disk Scheduling
 * Moves to the end of the disk in one direction, jumps back to the opposite
 * end (included in total seek distance), and continues in the same direction.
 */
export function runCSCAN(requests, initialHead, options = {}) {
  const config = normalizeDiskInputs(requests, initialHead, options);
  const { initialHead: head, maxCylinder, direction } = config;

  const equal = config.requests.filter((r) => r === head);
  const stops = equal.map((cylinder) => ({ cylinder }));

  if (direction === 'right') {
    const right = config.requests.filter((r) => r > head).sort((a, b) => a - b);
    const left = config.requests.filter((r) => r < head).sort((a, b) => a - b);

    right.forEach((cylinder) => stops.push({ cylinder }));
    if (left.length > 0) {
      const lastPos = stops.length > 0 ? stops[stops.length - 1].cylinder : head;
      if (lastPos !== maxCylinder) {
        stops.push({ cylinder: maxCylinder, isBoundaryStop: true });
      }
      stops.push({ cylinder: 0, isBoundaryStop: true, isWrapJump: true });
      left.forEach((cylinder) => stops.push({ cylinder }));
    }
  } else {
    const left = config.requests.filter((r) => r < head).sort((a, b) => b - a);
    const right = config.requests.filter((r) => r > head).sort((a, b) => b - a);

    left.forEach((cylinder) => stops.push({ cylinder }));
    if (right.length > 0) {
      const lastPos = stops.length > 0 ? stops[stops.length - 1].cylinder : head;
      if (lastPos !== 0) {
        stops.push({ cylinder: 0, isBoundaryStop: true });
      }
      stops.push({ cylinder: maxCylinder, isBoundaryStop: true, isWrapJump: true });
      right.forEach((cylinder) => stops.push({ cylinder }));
    }
  }

  return buildDiskResult('C-SCAN (Circular SCAN)', config, stops);
}
