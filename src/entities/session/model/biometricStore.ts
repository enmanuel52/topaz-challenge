import { z } from 'zod';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { keyValueStorage } from '@/shared/storage/keyValueStorage';

type BiometricState = {
  /** The user who turned biometric unlock on. Not secret: it opens nothing by itself. */
  enabledFor: number | null;
  /** The offer after the first login is made once. */
  wasOffered: boolean;
};

const storedSchema = z.object({
  enabledFor: z.number().nullable().catch(null),
  wasOffered: z.boolean().catch(false),
});

export const useBiometricStore = create<BiometricState>()(
  persist((): BiometricState => ({ enabledFor: null, wasOffered: false }), {
    name: 'biometrics',
    storage: createJSONStorage(() => keyValueStorage),
    merge: (stored, current) => {
      const result = storedSchema.safeParse(stored);
      return result.success ? result.data : current;
    },
  }),
);
