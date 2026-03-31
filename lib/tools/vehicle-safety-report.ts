import { tool } from 'ai';
import { z } from 'zod';
import { VehicleSafetyService } from '../automotive/vin-decoder';

export const vehicleSafetyReport = tool({
  description:
    'Generate a comprehensive vehicle safety report for a VIN. Combines VIN decoding with NHTSA recall data to produce a full report including vehicle details, recall history, critical recall flags, and any errors encountered.',
  inputSchema: z.object({
    vin: z.string().length(17).describe('The 17-character VIN to generate a safety report for'),
    modelYear: z
      .string()
      .optional()
      .describe('Optional model year to refine decoding accuracy'),
  }),
  execute: async ({ vin, modelYear }) => {
    const service = new VehicleSafetyService();
    const report = await service.getVehicleSafetyReport(vin, modelYear);

    return {
      vehicle: report.vehicle,
      recalls: report.recalls,
      recallCount: report.recalls.length,
      hasCriticalRecalls: report.recalls.some(
        (r) => r.parkIt === true || r.parkOutside === true
      ),
      errors: report.errors.length > 0 ? report.errors : undefined,
    };
  },
});
