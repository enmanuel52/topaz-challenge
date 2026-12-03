import type { Clock } from '@/shared/dates';

import type { CryptoProvider } from './crypto';
import type { Database } from './db/database';

export type ServerContext = { db: Database; clock: Clock; crypto: CryptoProvider };
