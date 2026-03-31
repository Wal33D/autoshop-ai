import Image from "next/image";
import {
  Car,
  Fuel,
  Cog,
  Factory,
  RectangleHorizontal,
  CircleDot,
} from "lucide-react";

interface VinDecodeData {
  vin?: string;
  make?: string;
  manufacturer?: string;
  manufacturerName?: string;
  model?: string;
  modelYear?: string | number;
  trim?: string;
  bodyClass?: string;
  engineCylinders?: string | number;
  displacementL?: string;
  engineHP?: string | number;
  engineConfiguration?: string;
  fuelTypePrimary?: string;
  driveType?: string;
  transmissionStyle?: string;
  transmissionSpeeds?: string | number;
  plantCity?: string;
  plantState?: string;
  plantCountry?: string;
  [key: string]: unknown;
}

interface VinDecodeResultProps {
  data: VinDecodeData;
}

/** Convert manufacturer name to a logo filename slug */
function getLogoFilename(make: string | undefined): string | null {
  if (!make) return null;
  const slug = make
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return `logo_${slug}.png`;
}

function SpecItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | undefined | null;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm text-gray-200">{value}</p>
      </div>
    </div>
  );
}

export function VinDecodeResult({ data }: VinDecodeResultProps) {
  const year = data.modelYear ?? "";
  const make = data.make ?? "";
  const model = data.model ?? "";
  const trim = data.trim ?? "";
  const heroText = [year, make, model, trim].filter(Boolean).join(" ");

  const logoFile = getLogoFilename(make);

  // Build engine description
  const engineParts: string[] = [];
  if (data.displacementL) engineParts.push(`${data.displacementL}L`);
  if (data.engineCylinders)
    engineParts.push(`${data.engineCylinders}-cyl`);
  if (data.engineConfiguration)
    engineParts.push(String(data.engineConfiguration));
  if (data.engineHP) engineParts.push(`${data.engineHP} HP`);
  const engine = engineParts.join(" ") || undefined;

  // Build transmission description
  const transParts: string[] = [];
  if (data.transmissionSpeeds)
    transParts.push(`${data.transmissionSpeeds}-speed`);
  if (data.transmissionStyle) transParts.push(String(data.transmissionStyle));
  const transmission = transParts.join(" ") || undefined;

  // Build plant description
  const plantParts: string[] = [];
  if (data.plantCity) plantParts.push(String(data.plantCity));
  if (data.plantState) plantParts.push(String(data.plantState));
  if (data.plantCountry) plantParts.push(String(data.plantCountry));
  const plant = plantParts.join(", ") || undefined;

  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1a]">
      {/* Hero section */}
      <div className="flex items-center gap-4 border-b border-white/5 px-5 py-4">
        {logoFile && (
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-white/5 p-1.5">
            <Image
              src={`/logos/${logoFile}`}
              alt={`${make} logo`}
              width={40}
              height={40}
              className="object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-white">{heroText}</h3>
          {data.bodyClass && (
            <p className="text-sm text-gray-400">{data.bodyClass}</p>
          )}
        </div>
      </div>

      {/* Specs grid */}
      <div className="grid grid-cols-2 gap-4 px-5 py-4 sm:grid-cols-3">
        <SpecItem icon={Cog} label="Engine" value={engine} />
        <SpecItem icon={CircleDot} label="Drivetrain" value={data.driveType} />
        <SpecItem icon={Fuel} label="Fuel" value={data.fuelTypePrimary} />
        <SpecItem
          icon={RectangleHorizontal}
          label="Body"
          value={data.bodyClass}
        />
        <SpecItem icon={Cog} label="Transmission" value={transmission} />
        <SpecItem icon={Factory} label="Plant" value={plant} />
      </div>

      {/* VIN footer */}
      {data.vin && (
        <div className="border-t border-white/5 px-5 py-3">
          <p className="text-xs text-gray-500">VIN</p>
          <p className="font-mono text-sm tracking-wider text-gray-300">
            {data.vin}
          </p>
        </div>
      )}
    </div>
  );
}
