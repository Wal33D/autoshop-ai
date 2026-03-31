import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Car,
  Info,
} from "lucide-react";

interface RecallRecord {
  nhtsaCampaignNumber?: string;
  component?: string;
  summary?: string;
  parkIt?: boolean;
  [key: string]: unknown;
}

interface VehicleData {
  vin?: string;
  make?: string;
  model?: string;
  modelYear?: string | number;
  trim?: string;
  bodyClass?: string;
  [key: string]: unknown;
}

interface SafetyReportData {
  vehicle?: VehicleData;
  recalls?: RecallRecord[];
  errors?: string[];
  [key: string]: unknown;
}

interface SafetyReportResultProps {
  data: SafetyReportData;
}

type SafetyLevel = "safe" | "recalls" | "critical";

function getSafetyLevel(recalls: RecallRecord[]): SafetyLevel {
  if (recalls.length === 0) return "safe";
  if (recalls.some((r) => r.parkIt)) return "critical";
  return "recalls";
}

const SAFETY_CONFIG: Record<
  SafetyLevel,
  {
    icon: typeof ShieldCheck;
    bg: string;
    text: string;
    border: string;
    label: string;
  }
> = {
  safe: {
    icon: ShieldCheck,
    bg: "bg-green-500/20",
    text: "text-green-400",
    border: "border-green-500/30",
    label: "No Known Issues",
  },
  recalls: {
    icon: ShieldAlert,
    bg: "bg-amber-500/20",
    text: "text-amber-400",
    border: "border-amber-500/30",
    label: "Open Recalls",
  },
  critical: {
    icon: AlertTriangle,
    bg: "bg-red-500/20",
    text: "text-red-400",
    border: "border-red-500/30",
    label: "Critical Safety Issue",
  },
};

export function SafetyReportResult({ data }: SafetyReportResultProps) {
  const vehicle = data.vehicle ?? {};
  const recalls = data.recalls ?? [];
  const errors = data.errors ?? [];

  const level = getSafetyLevel(recalls);
  const config = SAFETY_CONFIG[level];
  const StatusIcon = config.icon;

  const vehicleTitle = [
    vehicle.modelYear,
    vehicle.make,
    vehicle.model,
    vehicle.trim,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1a]">
      {/* Traffic light badge header */}
      <div
        className={`flex items-center gap-3 border-b px-5 py-4 ${config.border} ${config.bg}`}
      >
        <StatusIcon className={`h-6 w-6 ${config.text}`} />
        <div>
          <p className={`text-sm font-semibold ${config.text}`}>
            {config.label}
          </p>
          <p className="text-xs text-gray-400">Vehicle Safety Report</p>
        </div>
      </div>

      {/* Vehicle info section */}
      {vehicleTitle && (
        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-3">
          <Car className="h-4 w-4 text-gray-500" />
          <div>
            <p className="text-sm font-medium text-white">{vehicleTitle}</p>
            {vehicle.vin && (
              <p className="font-mono text-xs text-gray-500">{vehicle.vin}</p>
            )}
          </div>
        </div>
      )}

      {/* Recall summary section */}
      <div className="px-5 py-4">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Recall Summary
        </h4>

        {recalls.length === 0 ? (
          <p className="text-sm text-gray-400">
            No open recalls found for this vehicle.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-gray-300">
              {recalls.length} recall{recalls.length !== 1 ? "s" : ""} found
              {recalls.some((r) => r.parkIt) && (
                <span className="ml-1 text-red-400">
                  &mdash; includes critical "Park It" notice
                </span>
              )}
            </p>
            <ul className="space-y-1.5">
              {recalls.map((recall, idx) => (
                <li
                  key={recall.nhtsaCampaignNumber ?? idx}
                  className="flex items-start gap-2 text-sm"
                >
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${
                      recall.parkIt ? "bg-red-400" : "bg-amber-400"
                    }`}
                  />
                  <span className="text-gray-300">
                    {recall.component ?? "Unknown component"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Errors (if any) */}
      {errors.length > 0 && (
        <div className="border-t border-white/5 px-5 py-3">
          <div className="flex items-center gap-1.5 text-xs text-amber-400">
            <Info className="h-3.5 w-3.5" />
            <span>
              {errors.length} warning{errors.length !== 1 ? "s" : ""} during
              report generation
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
