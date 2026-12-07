/**
 * Shared validation, timeline merging, and metric calculation helpers
 * used across the CPU scheduling algorithms, plus the FCFS implementation.
 */

export function normalizeProcesses(processes, { requirePriority = false } = {}) {
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new Error('Please add at least one process to run the simulation.');
  }

  const seenIds = new Set();

  return processes.map((proc, index) => {
    const id = String(proc?.id ?? '').trim();
    if (!id) {
      throw new Error(`Process at row ${index + 1} must have a valid Process ID.`);
    }
    if (seenIds.has(id.toLowerCase())) {
      throw new Error(`Duplicate Process ID "${id}". Each process must have a unique ID.`);
    }
    seenIds.add(id.toLowerCase());

    const arrivalTime = Number(proc.arrivalTime);
    const burstTime = Number(proc.burstTime);
    const priority = proc.priority === '' || proc.priority === undefined ? 0 : Number(proc.priority);

    if (!Number.isInteger(arrivalTime) || arrivalTime < 0) {
      throw new Error(`Process "${id}": Arrival Time must be a non-negative integer.`);
    }
    if (!Number.isInteger(burstTime) || burstTime <= 0) {
      throw new Error(`Process "${id}": Burst Time must be a positive integer (>= 1).`);
    }
    if (requirePriority && (!Number.isInteger(priority) || priority < 0)) {
      throw new Error(`Process "${id}": Priority must be a non-negative integer.`);
    }

    return {
      id,
      arrivalTime,
      burstTime,
      priority: Number.isInteger(priority) && priority >= 0 ? priority : 0,
      index,
    };
  });
}

export function mergeGanttSegments(segments) {
  const merged = [];
  for (const seg of segments) {
    if (seg.end <= seg.start) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.id === seg.id && prev.isIdle === seg.isIdle && prev.end === seg.start) {
      prev.end = seg.end;
      prev.duration = prev.end - prev.start;
    } else {
      merged.push({
        id: seg.id,
        start: seg.start,
        end: seg.end,
        duration: seg.end - seg.start,
        isIdle: Boolean(seg.isIdle),
      });
    }
  }
  return merged;
}

export function buildCpuResult(algorithm, normalizedProcesses, rawGantt, metricsByIndex) {
  const gantt = mergeGanttSegments(rawGantt);
  const totalTime = gantt.length > 0 ? gantt[gantt.length - 1].end : 0;
  const idleTime = gantt.reduce((sum, seg) => (seg.isIdle ? sum + seg.duration : sum), 0);
  const totalBurst = normalizedProcesses.reduce((sum, p) => sum + p.burstTime, 0);

  const results = normalizedProcesses.map((proc) => {
    const m = metricsByIndex.get(proc.index);
    const turnaroundTime = m.completionTime - proc.arrivalTime;
    const waitingTime = turnaroundTime - proc.burstTime;
    const responseTime = m.startTime - proc.arrivalTime;

    return {
      id: proc.id,
      arrivalTime: proc.arrivalTime,
      burstTime: proc.burstTime,
      priority: proc.priority,
      startTime: m.startTime,
      completionTime: m.completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    };
  });

  const n = results.length;
  const avgWaitingTime = results.reduce((sum, r) => sum + r.waitingTime, 0) / n;
  const avgTurnaroundTime = results.reduce((sum, r) => sum + r.turnaroundTime, 0) / n;
  const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / n;
  const cpuUtilization = totalTime > 0 ? (totalBurst / totalTime) * 100 : 0;
  const throughput = totalTime > 0 ? n / totalTime : 0;

  return {
    algorithm,
    gantt,
    results,
    averages: {
      avgWaitingTime,
      avgTurnaroundTime,
      avgResponseTime,
      cpuUtilization,
      throughput,
      totalTime,
      idleTime,
    },
  };
}

/**
 * First Come, First Served (FCFS) — Non-preemptive
 * Processes execute in order of arrival time (ties broken by input order).
 */
export function runFCFS(processes) {
  const list = normalizeProcesses(processes);
  const sorted = [...list].sort(
    (a, b) => a.arrivalTime - b.arrivalTime || a.index - b.index
  );

  const gantt = [];
  const metrics = new Map();
  let currentTime = 0;

  for (const proc of sorted) {
    if (currentTime < proc.arrivalTime) {
      gantt.push({
        id: 'IDLE',
        start: currentTime,
        end: proc.arrivalTime,
        isIdle: true,
      });
      currentTime = proc.arrivalTime;
    }

    const startTime = currentTime;
    const completionTime = currentTime + proc.burstTime;

    gantt.push({
      id: proc.id,
      start: startTime,
      end: completionTime,
      isIdle: false,
    });

    metrics.set(proc.index, { startTime, completionTime });
    currentTime = completionTime;
  }

  return buildCpuResult('First Come, First Served (FCFS)', list, gantt, metrics);
}
