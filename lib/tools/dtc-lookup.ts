import { tool } from 'ai';
import { z } from 'zod';
import { getDTCDatabase } from '../automotive/dtc-database';

export const dtcLookup = tool({
  description:
    'Look up a single OBD-II Diagnostic Trouble Code (DTC) such as P0300, B1234, C0035, or U0100 and return its description, type, and manufacturer association.',
  inputSchema: z.object({
    code: z
      .string()
      .describe('The DTC code to look up, e.g. "P0300"'),
  }),
  execute: async ({ code }) => {
    const db = await getDTCDatabase();
    const result = db.getDTC(code);

    if (!result) {
      return { error: `DTC code "${code.toUpperCase()}" not found in database.` };
    }

    return result;
  },
});
