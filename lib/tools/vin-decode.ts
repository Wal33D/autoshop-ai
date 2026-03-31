import { tool } from 'ai';
import { z } from 'zod';
import { VINDecoder } from '../automotive/vin-decoder';

export const vinDecode = tool({
  description:
    'Decode a 17-character Vehicle Identification Number (VIN) to retrieve detailed vehicle information including make, model, year, engine, drivetrain, and more.',
  inputSchema: z.object({
    vin: z.string().length(17).describe('The 17-character VIN to decode'),
  }),
  execute: async ({ vin }) => {
    const decoder = new VINDecoder();

    const validation = decoder.validate(vin);
    if (!validation.valid) {
      return { error: `Invalid VIN: ${validation.errors.join(', ')}` };
    }

    const vehicle = await decoder.decode(vin);
    return vehicle;
  },
});
