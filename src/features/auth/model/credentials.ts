import { z } from 'zod';

/** Messages are translation keys. The password's rules are the server's business. */
export const credentialsSchema = z.object({
  email: z.string().trim().min(1, 'emailRequired').pipe(z.email('emailInvalid')),
  password: z.string().min(1, 'passwordRequired'),
});

export type Credentials = z.infer<typeof credentialsSchema>;

export type CredentialsError = 'emailRequired' | 'emailInvalid' | 'passwordRequired';
