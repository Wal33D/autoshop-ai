import { tool } from 'ai';
import { z } from 'zod';
import { RecallLookup } from '../automotive/vin-decoder';

export const recallByVin = tool({
  description:
    'Look up NHTSA recall notices for a specific vehicle by its 17-character VIN. Returns recalls with campaign numbers, summaries, consequences, and remedies.',
  inputSchema: z.object({
    vin: z.string().length(17).describe('The 17-character VIN to check for recalls'),
  }),
  execute: async ({ vin }) => {
    const lookup = new RecallLookup();
    const recalls = await lookup.getRecallsByVIN(vin);

    if (recalls.length === 0) {
      return { recalls: [], message: `No recalls found for VIN ${vin}.` };
    }

    const critical = RecallLookup.countCriticalRecalls(recalls);

    return {
      recalls: RecallLookup.sortByDate(recalls),
      count: recalls.length,
      criticalCount: critical,
    };
  },
});
