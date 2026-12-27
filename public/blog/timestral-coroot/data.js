// Adapted from Coroot's synthetic s23 series (Apache-2.0, see coroot-LICENSE.txt).
// https://github.com/coroot/anomaly-detection/tree/2084eff9850dfc9587e7680d380db48103d26616/data
// Each value is the rounded maximum p99 (ms) in one minute, starting at [60, 61).
const peaks = [
  262, 237, 223, 213, 249, 235, 238, 278, 455, 291, 274, 290, 283, 276, 673,
  258, 286, 247, 264, 272, 799, 247, 259, 266, 251, 264, 1213, 259, 244, 266,
  249, 253, 1514, 258, 261, 241, 247, 239, 1786, 284, 284, 273, 257, 247, 1928,
  258, 230, 263, 262, 272, 2340, 240, 240, 278, 249, 246, 1998, 254, 280, 254,
  259, 270, 2343, 2240, 246, 270, 264, 259, 2713, 2530, 236, 252, 242, 260, 2953,
  2889, 231, 266, 240, 222, 3070, 3185, 263, 276, 252, 254, 3364, 3429, 262, 267,
];

export function replay(minute) {
  return peaks.slice(0, minute - 60);
}

// Recorded [missed incidents, false pages] after the three-minute hold.
// At most four readings per minute, so the 80% test requires all available readings.
export const runs = [
  { context: 59, all: [13, 0], half: [13, 0] },
  { context: 45, all: [4, 1], half: [2, 2] },
  { context: 30, all: [4, 0], half: [2, 1] },
  { context: 15, all: [5, 0], half: [3, 0] },
];

export function result(run, half) {
  const [missed, falsePages] = half ? run.half : run.all;
  return { correct: 31 - missed - falsePages, missed, falsePages };
}
