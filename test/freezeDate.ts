/**
 * The app reads the same day as the test server, whose clock starts on 3 December 2026. Timers
 * stay real.
 */
export function freezeDate(now = new Date(2026, 11, 3, 15, 30)) {
  jest.useFakeTimers({
    now,
    doNotFake: [
      'setTimeout',
      'setInterval',
      'setImmediate',
      'clearTimeout',
      'clearInterval',
      'clearImmediate',
      'queueMicrotask',
      'nextTick',
      'performance',
    ],
  });
}
