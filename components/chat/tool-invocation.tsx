import { Loader2, Wrench } from "lucide-react";
import { VinDecodeResult } from "../tool-results/vin-decode-result";
import { DtcLookupResult } from "../tool-results/dtc-lookup-result";
import { RecallResult } from "../tool-results/recall-result";
import { SafetyReportResult } from "../tool-results/safety-report-result";

/** Human-readable tool names */
const TOOL_LABELS: Record<string, string> = {
  vin_decode: "Decoding VIN",
  dtc_lookup: "Looking up DTC",
  dtc_search: "Searching DTCs",
  recall_search: "Searching recalls",
  recall_by_vin: "Checking recalls by VIN",
  vehicle_safety_report: "Generating safety report",
};

interface ToolInvocationProps {
  toolName: string;
  toolCallId: string;
  state: string;
  args: unknown;
  result: unknown;
}

export function ToolInvocation({
  toolName,
  toolCallId,
  state,
  args,
  result,
}: ToolInvocationProps) {
  const label = TOOL_LABELS[toolName] ?? toolName;

  // Show loading skeleton while tool is in progress
  if (state !== "output-available") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3">
        <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
        <span className="text-sm text-gray-400">{label}...</span>
      </div>
    );
  }

  // Route to the appropriate result card
  switch (toolName) {
    case "vin_decode":
      return <VinDecodeResult data={result as any} />;

    case "dtc_lookup":
    case "dtc_search":
      return <DtcLookupResult data={result as any} />;

    case "recall_search":
    case "recall_by_vin":
      return <RecallResult data={result as any} />;

    case "vehicle_safety_report":
      return <SafetyReportResult data={result as any} />;

    default:
      return (
        <div className="rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Wrench className="h-4 w-4" />
            <span className="font-medium">{toolName}</span>
          </div>
          <pre className="mt-2 max-h-40 overflow-auto text-xs text-gray-500">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      );
  }
}
