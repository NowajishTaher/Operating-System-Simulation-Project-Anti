import { buildCpuResult, normalizeProcesses } from './fcfs.js';

function comparePriority(a, b, lowerNumberIsHigher) {
  if (a.priority !== b.priority) {
    return lowerNumberIsHigher
      ? a.priority - b.priority
      : b.priority - a.priority;
  }
  return a.arrivalTime - b.arrivalTime || a.index - b.index;
}

/**
 * Priority Scheduling — supports both Non-Preemptive and Preemptive modes,
 * as well as lower-number-higher or higher-number-higher priority conventions.
 */
export function runPriorityScheduling(
  processes,
  { preemptive = false, lowerNumberIsHigher = true } = {}
) {
  const list = normalizeProcesses(processes, { requirePriority: true });
  const gantt = [];

  if (!preemptive) {
    const completed = new Set();
    const metrics = new Map();
    let currentTime = 0;

    while (completed.size < list.length) {
      const ready = list.filter(
        (p) => !completed.has(p.index) && p.arrivalTime <= currentTime
      );

      if (ready.length === 0) {
        const nextArrival = Math.min(
          ...list.filter((p) => !completed.has(p.index)).map((p) => p.arrivalTime)
        );
        gantt.push({
          id: 'IDLE',
          start: currentTime,
          end: nextArrival,
          isIdle: true,
        });
        currentTime = nextArrival;
        continue;
      }

      ready.sort((a, b) => comparePriority(a, b, lowerNumberIsHigher));
      const chosen = ready[0];
      const startTime = currentTime;
      const completionTime = currentTime + chosen.burstTime;

      gantt.push({
        id: chosen.id,
        start: startTime,
        end: completionTime,
        isIdle: false,
      });

      metrics.set(chosen.index, { startTime, completionTime });
      completed.add(chosen.index);
      currentTime = completionTime;
    }

    return buildCpuResult('Priority Scheduling (Non-Preemptive)', list, gantt, metrics);
  }

  // Preemptive Priority Scheduling
  const remaining = new Map(list.map((p) => [p.index, p.burstTime]));
  const firstStart = new Map();
  const completion = new Map();
  let completedCount = 0;
  let currentTime = 0;

  while (completedCount < list.length) {
    const ready = list.filter(
      (p) => p.arrivalTime <= currentTime && remaining.get(p.index) > 0
    );

    if (ready.length === 0) {
      const nextArrival = Math.min(
        ...list
          .filter((p) => remaining.get(p.index) > 0)
          .map((p) => p.arrivalTime)
      );
      gantt.push({
        id: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true,
      });
      currentTime = nextArrival;
      continue;
    }

    ready.sort((a, b) => comparePriority(a, b, lowerNumberIsHigher));
    const chosen = ready[0];

    if (!firstStart.has(chosen.index)) {
      firstStart.set(chosen.index, currentTime);
    }

    const futureArrivals = list
      .filter((p) => p.arrivalTime > currentTime && remaining.get(p.index) > 0)
      .map((p) => p.arrivalTime);
    const nextArrival = futureArrivals.length > 0 ? Math.min(...futureArrivals) : Infinity;

    const rem = remaining.get(chosen.index);
    const runDuration = Math.min(rem, nextArrival - currentTime);
    const nextTime = currentTime + runDuration;

    gantt.push({
      id: chosen.id,
      start: currentTime,
      end: nextTime,
      isIdle: false,
    });

    const updatedRem = rem - runDuration;
    remaining.set(chosen.index, updatedRem);
    currentTime = nextTime;

    if (updatedRem === 0) {
      completion.set(chosen.index, currentTime);
      completedCount += 1;
    }
  }

  const metrics = new Map(
    list.map((p) => [
      p.index,
      { startTime: firstStart.get(p.index), completionTime: completion.get(p.index) },
    ])
  );

  return buildCpuResult('Priority Scheduling (Preemptive)', list, gantt, metrics);
}
