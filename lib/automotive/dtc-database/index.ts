export { DTCDatabase } from './dtc-database';
export type { DTC, DTCType, DTCStatistics, DatabaseOptions } from './types';

import { DTCDatabase } from './dtc-database';
import type { DatabaseOptions } from './types';

/**
 * Singleton DTCDatabase instance.
 *
 * Lazily initialized on first call to getDTCDatabase(). Subsequent calls
 * return the same instance, avoiding repeated WASM init + file I/O.
 */
let _instance: DTCDatabase | null = null;
let _initPromise: Promise<DTCDatabase> | null = null;

/**
 * Get (or create) the singleton DTCDatabase instance.
 *
 * Safe to call concurrently -- only one initialization will run.
 *
 * @param options - Passed through on first call only; ignored after that.
 */
export async function getDTCDatabase(
  options?: DatabaseOptions,
): Promise<DTCDatabase> {
  if (_instance) return _instance;

  if (!_initPromise) {
    _initPromise = DTCDatabase.initialize(options).then((db) => {
      _instance = db;
      return db;
    });
  }

  return _initPromise;
}
