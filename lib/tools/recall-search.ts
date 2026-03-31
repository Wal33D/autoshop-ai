import { tool } from 'ai';
import { z } from 'zod';
import { RecallLookup } from '../automotive/vin-decoder';

export const recallSearch = tool({
  description:
    'Search NHTSA recall database by vehicle make, model, and optional model year. Returns a list of recall notices with campaign numbers, summaries, and remedies.',
  inputSchema: z.object({
    make: z.string().describe('Vehicle make, e.g. "Toyota"'),
    model: z.string().describe('Vehicle model, e.g. "Camry"'),
    year: z
      .string()
      .optional()
      .describe('Model year, e.g. "2020"'),
  }),
  execute: async ({ make, model, year }) => {
    const lookup = new RecallLookup();
    const recalls = await lookup.getRecalls(make, model, year);

    if (recalls.length === 0) {
      return {
        recalls: [],
        message: `No recalls found for ${year ? year + ' ' : ''}${make} ${model}.`,
      };
    }

    const critical = RecallLookup.countCriticalRecalls(recalls);

    return {
      recalls: RecallLookup.sortByDate(recalls),
      count: recalls.length,
      criticalCount: critical,
    };
  },
});
