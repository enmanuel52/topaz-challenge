export type Greeting = 'morning' | 'afternoon' | 'evening';

export function greetingAt(date: Date): Greeting {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 20) return 'afternoon';
  return 'evening';
}
