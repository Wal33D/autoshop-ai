import { tool } from 'ai';
import { z } from 'zod';
import { getDTCDatabase } from '../automotive/dtc-database';

export const dtcSearch = tool({
  description:
    'Search the DTC database by keyword to find diagnostic trouble codes related to a symptom or component, e.g. "misfire", "oxygen sensor", "transmission".',
  inputSchema: z.object({
    keyword: z
      .string()
      .describe('Keyword to search DTC descriptions for'),
    limit: z
      .number()
      .optional()
      .default(15)
      .describe('Maximum number of results to return (default 15)'),
  }),
  execute: async ({ keyword, limit }) => {
    const db = await getDTCDatabase();
    const results = db.search(keyword, limit);

    if (results.length === 0) {
      return { results: [], message: `No DTC codes found matching "${keyword}".` };
    }

    return { results, count: results.length };
  },
});
