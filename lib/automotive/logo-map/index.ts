/**
 * Automotive Logo Map
 *
 * TypeScript port of the LOGO_MAP from automotive-logo-library (Python).
 * Maps manufacturer names (uppercase) to logo filenames.
 */

const BASE_URL =
  'https://raw.githubusercontent.com/wal33d/automotive-logo-library/main/assets/logos/';

export const LOGO_MAP: Record<string, string> = {
  'MERCEDES-BENZ': 'logo_mercedes_benz.png',
  'MERCEDES BENZ': 'logo_mercedes_benz.png',
  'MERCEDES': 'logo_mercedes_benz.png',
  'BMW': 'logo_bmw.png',
  'AUDI': 'logo_audi.png',
  'TOYOTA': 'logo_toyota.png',
  'HONDA': 'logo_honda.png',
  'FORD': 'logo_ford.png',
  'CHEVROLET': 'logo_chevrolet.png',
  'CHEVY': 'logo_chevrolet.png',
  'VOLKSWAGEN': 'logo_volkswagen.png',
  'VW': 'logo_volkswagen.png',
  'NISSAN': 'logo_nissan.png',
  'HYUNDAI': 'logo_hyundai.png',
  'MAZDA': 'logo_mazda.png',
  'SUBARU': 'logo_subaru.png',
  'PORSCHE': 'logo_porsche.png',
  'TESLA': 'logo_tesla.png',
  'LEXUS': 'logo_lexus.png',
  'ACURA': 'logo_acura.png',
  'INFINITI': 'logo_infiniti.png',
  'JAGUAR': 'logo_jaguar.png',
  'LAND ROVER': 'logo_land_rover.png',
  'LAND-ROVER': 'logo_land_rover.png',
  'VOLVO': 'logo_volvo.png',
  'MITSUBISHI': 'logo_mitsubishi.png',
  'KIA': 'logo_kia.png',
  'GENESIS': 'logo_genesis.png',
  'GMC': 'logo_gmc.png',
  'JEEP': 'logo_jeep.png',
  'RAM': 'logo_ram.png',
  'DODGE': 'logo_dodge.png',
  'CHRYSLER': 'logo_chrysler.png',
  'BUICK': 'logo_buick.png',
  'CADILLAC': 'logo_cadillac.png',
  'LINCOLN': 'logo_lincoln.png',
  'MINI': 'logo_mini.png',
  'FIAT': 'logo_fiat.png',
  'ALFA ROMEO': 'logo_alfa_romeo.png',
  'MASERATI': 'logo_maserati.png',
  'FERRARI': 'logo_ferrari.png',
  'LAMBORGHINI': 'logo_lamborghini.png',
  'BENTLEY': 'logo_bentley.png',
  'ROLLS ROYCE': 'logo_rolls_royce.png',
  'ROLLS-ROYCE': 'logo_rolls_royce.png',
  'ASTON MARTIN': 'logo_aston_martin.png',
  'PEUGEOT': 'logo_peugeot.png',
  'RENAULT': 'logo_renault.png',
  'CITROEN': 'logo_citroen.png',
  'SEAT': 'logo_seat.png',
  'SKODA': 'logo_skoda.png',
  'OPEL': 'logo_opel.png',
};

/**
 * Get the logo filename for a given make (case-insensitive).
 * Returns the filename string, or null if not found.
 */
export function getLogoForMake(make: string): string | null {
  if (!make) return null;

  const normalized = make.toUpperCase().trim();

  // Direct lookup
  const direct = LOGO_MAP[normalized];
  if (direct) return direct;

  // Fuzzy: strip hyphens/spaces and compare
  const cleaned = normalized.replace(/[-\s]/g, '');
  for (const [key, value] of Object.entries(LOGO_MAP)) {
    const cleanedKey = key.replace(/[-\s]/g, '');
    if (cleaned === cleanedKey || cleaned.includes(cleanedKey) || cleanedKey.includes(cleaned)) {
      return value;
    }
  }

  return null;
}

/**
 * Get the full CDN URL for a make's logo (case-insensitive).
 * Returns null if no logo is mapped.
 */
export function getLogoUrl(make: string): string | null {
  const filename = getLogoForMake(make);
  return filename ? `${BASE_URL}${filename}` : null;
}

/**
 * Check whether a logo exists for the given make (case-insensitive).
 */
export function hasLogo(make: string): boolean {
  return getLogoForMake(make) !== null;
}
