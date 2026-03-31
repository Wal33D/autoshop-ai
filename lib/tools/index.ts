export { vinDecode } from './vin-decode';
export { dtcLookup } from './dtc-lookup';
export { dtcSearch } from './dtc-search';
export { recallSearch } from './recall-search';
export { recallByVin } from './recall-by-vin';
export { vehicleSafetyReport } from './vehicle-safety-report';

import { vinDecode } from './vin-decode';
import { dtcLookup } from './dtc-lookup';
import { dtcSearch } from './dtc-search';
import { recallSearch } from './recall-search';
import { recallByVin } from './recall-by-vin';
import { vehicleSafetyReport } from './vehicle-safety-report';

/**
 * All AutoShop AI tools as a single object, ready to pass to streamText().
 */
export const tools = {
  vinDecode,
  dtcLookup,
  dtcSearch,
  recallSearch,
  recallByVin,
  vehicleSafetyReport,
};
