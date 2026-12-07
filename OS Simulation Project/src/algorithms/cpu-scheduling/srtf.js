import { buildCpuResult, normalizeProcesses } from './fcfs.js';

/**
 * Shortest Remaining Time First (SRTF) — Preemptive SJF
 * Always selects the arrived process with the smallest remaining burst time.
 */
export function runSRTF(processes) {
  const list = normalizeProcesses(processes);
  const remaining = new Map(list.map((p) => [p.index, p.burstTime]));
  const firstStart = new Map();
  const completion = new Map();
  const gantt = [];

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

    ready.sort(
      (a, b) =>
        remaining.get(a.index) - remaining.get(b.index) ||
        a.arrivalTime - b.arrivalTime ||
        a.index - b.index
    );

    const chosen = ready[0];
    if (!firstStart.has(chosen.index)) {
      firstStart.set(chosen.index, currentTime);
    }

    // Run until either chosen finishes or a future process arrives to check preemption.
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

  return buildCpuResult('Shortest Remaining Time First (SRTF)', list, gantt, metrics);
}
