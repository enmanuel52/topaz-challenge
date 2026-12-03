/** Also when the clock went back, or changing it would keep the app open. */
export function mustLock(leftAt: number, now: number, minutes: number): boolean {
  const elapsed = now - leftAt;
  return elapsed < 0 || elapsed >= minutes * 60_000;
}
