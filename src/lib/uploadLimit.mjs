const MB = 1024 ** 2;

export function uploadLimit(memoryGB) {
  if (!Number.isFinite(memoryGB) || memoryGB <= 0) return 250 * MB;
  if (memoryGB >= 32) return 2048 * MB;
  if (memoryGB >= 16) return 1024 * MB;
  if (memoryGB >= 8) return 500 * MB;
  if (memoryGB >= 4) return 250 * MB;
  return 100 * MB;
}
