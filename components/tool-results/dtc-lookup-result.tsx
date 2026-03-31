import { AlertTriangle, Info, Search } from "lucide-react";

interface DtcData {
  code?: string;
  description?: string;
  type?: string;
  manufacturer?: string | null;
  isGeneric?: boolean;
  // dtc_search may return an array of results
  results?: DtcData[];
  [key: string]: unknown;
}

interface DtcLookupResultProps {
  data: DtcData | DtcData[];
}

const TYPE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  P: { bg: "bg-red-500/20", text: "text-red-400", label: "Powertrain" },
  B: { bg: "bg-blue-500/20", text: "text-blue-400", label: "Body" },
  C: { bg: "bg-amber-500/20", text: "text-amber-400", label: "Chassis" },
  U: { bg: "bg-purple-500/20", text: "text-purple-400", label: "Network" },
};

function DtcCard({ dtc }: { dtc: DtcData }) {
  const typeChar = dtc.code?.charAt(0)?.toUpperCase() ?? "P";
  const typeInfo = TYPE_COLORS[typeChar] ?? TYPE_COLORS.P;

  return (
    <div className="rounded-xl border border-white/10 bg-[#1a1a1a] px-5 py-4">
      <div className="flex items-start gap-3">
        {/* Type badge */}
        <div
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${typeInfo.bg}`}
        >
          <span className={`text-lg font-bold ${typeInfo.text}`}>
            {typeChar}
          </span>
        </div>

        <div className="flex-1">
          {/* Code */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-lg font-semibold text-white">
              {dtc.code}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeInfo.bg} ${typeInfo.text}`}
            >
              {typeInfo.label}
            </span>
          </div>

          {/* Description */}
          {dtc.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-gray-300">
              {dtc.description}
            </p>
          )}

          {/* Generic vs manufacturer-specific */}
          <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
            {dtc.isGeneric ? (
              <>
                <Info className="h-3.5 w-3.5" />
                <span>Generic (SAE standard)</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>
                  Manufacturer-specific
                  {dtc.manufacturer ? ` (${dtc.manufacturer})` : ""}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DtcLookupResult({ data }: DtcLookupResultProps) {
  // Handle array of results (from dtc_search)
  const items: DtcData[] = Array.isArray(data)
    ? data
    : data.results
      ? data.results
      : [data];

  if (items.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1a1a] px-5 py-4 text-sm text-gray-400">
        <Search className="h-4 w-4" />
        <span>No matching DTC codes found.</span>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2">
      {items.map((dtc, idx) => (
        <DtcCard key={dtc.code ?? idx} dtc={dtc} />
      ))}
    </div>
  );
}
