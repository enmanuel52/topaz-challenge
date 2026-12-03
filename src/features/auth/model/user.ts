import { z } from 'zod';

export const userSchema = z.object({ id: z.number(), name: z.string(), email: z.string() });

export type User = z.infer<typeof userSchema>;

export function firstName({ name }: User): string {
  return name.trim().split(/\s+/)[0] ?? '';
}
