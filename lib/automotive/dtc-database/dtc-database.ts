import initSqlJs, { type Database as SqlJsDatabase, type Statement, type BindParams } from 'sql.js';
import * as fs from 'fs';
import * as path from 'path';
import { DTC, DTCType, DTCStatistics, DatabaseOptions } from './types';

/** Database row structure returned by sql.js getAsObject() */
interface DTCRow {
  code: string;
  description: string;
  type: string;
  manufacturer: string;
  is_generic?: number;
  count?: number;
}

/**
 * DTC Database - OBD-II Diagnostic Trouble Code Database (sql.js / WASM SQLite)
 *
 * Provides access to diagnostic code definitions including:
 * - Generic SAE J2012 codes
 * - Manufacturer-specific definitions
 *
 * Features:
 * - Fast lookups with optional caching
 * - Full-text search
 * - Manufacturer-specific lookups
 * - Type-based filtering (P/B/C/U)
 * - Batch operations
 *
 * Uses sql.js (WASM-compiled SQLite) so no native bindings are required.
 */
export class DTCDatabase {
  private db: SqlJsDatabase;
  private cache: Map<string, string>;
  private readonly cacheSize: number;
  private readonly TYPE_NAMES: Record<string, string> = {
    P: 'Powertrain',
    B: 'Body',
    C: 'Chassis',
    U: 'Network',
  };

  /** Private constructor -- use DTCDatabase.initialize() instead. */
  private constructor(db: SqlJsDatabase, cacheSize: number) {
    this.db = db;
    this.cacheSize = cacheSize;
    this.cache = new Map();
  }

  /**
   * Create a new DTCDatabase instance (async factory).
   *
   * Because sql.js must load its WASM binary asynchronously this replaces the
   * synchronous constructor from the better-sqlite3 version.
   */
  static async initialize(options: DatabaseOptions = {}): Promise<DTCDatabase> {
    const {
      dbPath = path.join(process.cwd(), 'data', 'dtc_codes.db'),
      cacheSize = 100,
    } = options;

    const SQL = await initSqlJs({
      locateFile: (file: string) =>
        path.join(
          process.cwd(),
          'node_modules',
          'sql.js',
          'dist',
          file,
        ),
    });

    let fileBuffer: Buffer;
    try {
      fileBuffer = fs.readFileSync(dbPath);
    } catch (error) {
      throw new Error(`Failed to read database file at ${dbPath}: ${error}`);
    }

    const db = new SQL.Database(new Uint8Array(fileBuffer));

    return new DTCDatabase(db, cacheSize);
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /**
   * Run a query that returns a single row, using bind-parameter style.
   * Returns the row as a plain object or null when nothing matched.
   */
  private queryRow(sql: string, params: BindParams): DTCRow | null {
    let stmt: Statement | undefined;
    try {
      stmt = this.db.prepare(sql);
      stmt.bind(params);
      if (stmt.step()) {
        return stmt.getAsObject() as unknown as DTCRow;
      }
      return null;
    } finally {
      stmt?.free();
    }
  }

  /**
   * Run a query that returns multiple rows.
   */
  private queryAll(sql: string, params: BindParams): DTCRow[] {
    let stmt: Statement | undefined;
    try {
      stmt = this.db.prepare(sql);
      stmt.bind(params);
      const rows: DTCRow[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject() as unknown as DTCRow);
      }
      return rows;
    } finally {
      stmt?.free();
    }
  }

  /** Map a raw DTCRow to the public DTC interface. */
  private rowToDTC(row: DTCRow): DTC {
    return {
      code: row.code,
      description: row.description,
      type: row.type as DTCType,
      manufacturer: row.manufacturer === 'GENERIC' ? null : row.manufacturer,
      isGeneric: row.manufacturer === 'GENERIC',
    };
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Get a DTC by code.
   *
   * @param code - The diagnostic code (e.g., "P0420")
   * @param manufacturer - Optional manufacturer name for specific lookups
   * @returns DTC object or null if not found
   */
  getDTC(code: string, manufacturer?: string): DTC | null {
    const normalizedCode = code.toUpperCase().trim();

    const row = manufacturer
      ? this.queryRow(
          `SELECT code, description, type, manufacturer
           FROM dtc_definitions
           WHERE code = ? AND manufacturer = ? AND locale = 'en'
           LIMIT 1`,
          [normalizedCode, manufacturer],
        )
      : this.queryRow(
          `SELECT code, description, type, manufacturer
           FROM dtc_definitions
           WHERE code = ? AND locale = 'en'
           ORDER BY is_generic DESC
           LIMIT 1`,
          [normalizedCode],
        );

    return row ? this.rowToDTC(row) : null;
  }

  /**
   * Get description for a DTC code (with LRU-style cache).
   *
   * @param code - The diagnostic code
   * @param manufacturer - Optional manufacturer name
   * @returns Description string or null if not found
   */
  getDescription(code: string, manufacturer?: string): string | null {
    const normalizedCode = code.toUpperCase().trim();
    const cacheKey = manufacturer
      ? `${normalizedCode}:${manufacturer}`
      : normalizedCode;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const dtc = this.getDTC(normalizedCode, manufacturer);
    if (!dtc) return null;

    // LRU eviction
    if (this.cache.size >= this.cacheSize) {
      const firstKey = this.cache.keys().next().value as string;
      this.cache.delete(firstKey);
    }
    this.cache.set(cacheKey, dtc.description);

    return dtc.description;
  }

  /**
   * Search DTCs by keyword.
   *
   * @param query - Search term (matches against code and description)
   * @param limit - Maximum results (default: 50)
   * @returns Array of matching DTCs
   */
  search(query: string, limit: number = 50): DTC[] {
    const searchTerm = `%${query}%`;
    const rows = this.queryAll(
      `SELECT code, description, type, manufacturer
       FROM dtc_definitions
       WHERE (code LIKE ? OR description LIKE ?) AND locale = 'en'
       ORDER BY is_generic DESC, code ASC
       LIMIT ?`,
      [searchTerm, searchTerm, limit],
    );

    return rows.map((r) => this.rowToDTC(r));
  }

  /**
   * Batch lookup of multiple codes.
   *
   * @param codes - Array of diagnostic codes
   * @returns Map of code to description
   */
  batchLookup(codes: string[]): Map<string, string> {
    const results = new Map<string, string>();
    for (const code of codes) {
      const description = this.getDescription(code);
      if (description) {
        results.set(code.toUpperCase(), description);
      }
    }
    return results;
  }

  /**
   * Get codes by type (P/B/C/U).
   *
   * @param type - Code type ('P', 'B', 'C', or 'U')
   * @param limit - Maximum results (default: 100)
   * @returns Array of DTCs of the specified type
   */
  getByType(type: DTCType, limit: number = 100): DTC[] {
    const rows = this.queryAll(
      `SELECT code, description, type, manufacturer
       FROM dtc_definitions
       WHERE type = ? AND locale = 'en'
       ORDER BY is_generic DESC, code ASC
       LIMIT ?`,
      [type.toUpperCase(), limit],
    );

    return rows.map((r) => this.rowToDTC(r));
  }

  /**
   * Get manufacturer-specific codes.
   *
   * @param manufacturer - Manufacturer name (e.g., "FORD", "BMW")
   * @param limit - Maximum results (default: 200)
   * @returns Array of manufacturer-specific DTCs
   */
  getManufacturerCodes(manufacturer: string, limit: number = 200): DTC[] {
    const rows = this.queryAll(
      `SELECT code, description, type, manufacturer
       FROM dtc_definitions
       WHERE manufacturer = ? AND locale = 'en'
       ORDER BY code ASC
       LIMIT ?`,
      [manufacturer.toUpperCase(), limit],
    );

    return rows.map((r) => ({
      ...this.rowToDTC(r),
      manufacturer: r.manufacturer,
      isGeneric: false,
    }));
  }

  /**
   * Get database statistics.
   *
   * @returns Statistics object with counts
   */
  getStatistics(): DTCStatistics {
    const totalRow = this.queryRow(
      `SELECT COUNT(*) as count FROM dtc_definitions WHERE locale = 'en'`,
      [],
    );
    const genericRow = this.queryRow(
      `SELECT COUNT(*) as count FROM dtc_definitions WHERE is_generic = 1 AND locale = 'en'`,
      [],
    );
    const typeCounts = this.queryAll(
      `SELECT type, COUNT(*) as count
       FROM dtc_definitions
       WHERE locale = 'en'
       GROUP BY type`,
      [],
    );
    const mfrCounts = this.queryAll(
      `SELECT manufacturer, COUNT(*) as count
       FROM dtc_definitions
       WHERE manufacturer != 'GENERIC' AND locale = 'en'
       GROUP BY manufacturer`,
      [],
    );

    const total = totalRow?.count ?? 0;
    const generic = genericRow?.count ?? 0;

    const stats: DTCStatistics = {
      totalCodes: total,
      genericCodes: generic,
      manufacturerCodes: total - generic,
      pCodes: 0,
      bCodes: 0,
      cCodes: 0,
      uCodes: 0,
      manufacturers: {},
    };

    for (const row of typeCounts) {
      switch (row.type) {
        case 'P':
          stats.pCodes = row.count!;
          break;
        case 'B':
          stats.bCodes = row.count!;
          break;
        case 'C':
          stats.cCodes = row.count!;
          break;
        case 'U':
          stats.uCodes = row.count!;
          break;
      }
    }

    for (const row of mfrCounts) {
      stats.manufacturers[row.manufacturer] = row.count!;
    }

    return stats;
  }

  /**
   * Get type name from code.
   *
   * @param type - Type character ('P', 'B', 'C', 'U')
   * @returns Full type name
   */
  getTypeName(type: DTCType): string {
    return this.TYPE_NAMES[type] || 'Unknown';
  }

  /** Clear the description cache. */
  clearCache(): void {
    this.cache.clear();
  }

  /** Close the database (frees WASM memory). */
  close(): void {
    this.db.close();
  }
}
