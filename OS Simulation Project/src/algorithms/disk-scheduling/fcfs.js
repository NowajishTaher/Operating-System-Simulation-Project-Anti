/**
 * Shared validation and result builder for Disk Scheduling algorithms,
 * plus the FCFS (First Come, First Served) implementation.
 */

export function normalizeDiskInputs(
  requests,
  initialHead,
  { maxCylinder = 199, direction = 'right' } = {}
) {
  const maxCyl = Number(maxCylinder);
  if (!Number.isInteger(maxCyl) || maxCyl < 1) {
    throw new Error('Max cylinder must be a positive integer (>= 1).');
  }

  const head = Number(initialHead);
  if (!Number.isInteger(head) || head < 0 || head > maxCyl) {
    throw new Error(`Initial head position must be an integer between 0 and ${maxCyl}.`);
  }

  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('Request queue must contain at least one cylinder number.');
  }

  const normalizedRequests = requests.map((val, idx) => {
    const cyl = Number(val);
    if (!Number.isInteger(cyl) || cyl < 0 || cyl > maxCyl) {
      throw new Error(
        `Request "${val}" at position ${idx + 1} must be an integer between 0 and ${maxCyl}.`
      );
    }
    return cyl;
  });

  const normalizedDirection = direction === 'left' ? 'left' : 'right';

  return {
    requests: normalizedRequests,
    initialHead: head,
    maxCylinder: maxCyl,
    direction: normalizedDirection,
  };
}

export function buildDiskResult(algorithm, config, stops) {
  const { initialHead, maxCylinder, direction, requests } = config;
  const sequence = [initialHead];
  const steps = [];

  let current = initialHead;
  let totalSeekDistance = 0;

  stops.forEach((stop, index) => {
    const target = typeof stop === 'object' ? stop.cylinder : stop;
    const isBoundaryStop = typeof stop === 'object' ? Boolean(stop.isBoundaryStop) : false;
    const isWrapJump = typeof stop === 'object' ? Boolean(stop.isWrapJump) : false;

    const distance = Math.abs(target - current);
    totalSeekDistance += distance;

    steps.push({
      step: index + 1,
      from: current,
      to: target,
      distance,
      cumulativeDistance: totalSeekDistance,
      isBoundaryStop,
      isWrapJump,
    });

    sequence.push(target);
    current = target;
  });

  const requestCount = requests.length;
  const averageSeekDistance = requestCount > 0 ? totalSeekDistance / requestCount : 0;

  return {
    algorithm,
    initialHead,
    maxCylinder,
    direction,
    requests,
    sequence,
    steps,
    summary: {
      totalSeekDistance,
      averageSeekDistance,
      requestCount,
      stopCount: steps.length,
    },
  };
}

/**
 * First Come, First Served (FCFS) Disk Scheduling
 * Services disk I/O requests in the exact order they arrive in the queue.
 */
export function runDiskFCFS(requests, initialHead, options = {}) {
  const config = normalizeDiskInputs(requests, initialHead, options);
  const stops = config.requests.map((cylinder) => ({ cylinder }));
  return buildDiskResult('FCFS (First Come, First Served)', config, stops);
}
