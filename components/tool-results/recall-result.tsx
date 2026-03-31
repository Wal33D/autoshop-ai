"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface RecallRecord {
  nhtsaCampaignNumber?: string;
  manufacturer?: string;
  make?: string;
  model?: string;
  modelYear?: string;
  component?: string;
  summary?: string;
  consequence?: string;
  remedy?: string;
  reportReceivedDate?: string;
  parkIt?: boolean;
  parkOutside?: boolean;
  [key: string]: unknown;
}

interface RecallData {
  recalls?: RecallRecord[];
  count?: number;
  [key: string]: unknown;
}

interface RecallResultProps {
  data: RecallData | RecallRecord[];
}

function RecallCard({ recall }: { recall: RecallRecord }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-white/5 bg-white/5 px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          {recall.parkIt && (
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-medium text-red-400">
              <AlertTriangle className="h-3 w-3" />
              Park It &mdash; Do Not Drive
            </span>
          )}
          <p className="text-sm font-medium text-gray-200">
            {recall.component ?? "Unknown Component"}
          </p>
          {recall.nhtsaCampaignNumber && (
            <p className="mt-0.5 text-xs text-gray-500">
              Campaign: {recall.nhtsaCampaignNumber}
            </p>
          )}
        </div>
        {(recall.summary || recall.remedy) && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex-shrink-0 rounded-md p-1 text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-white/5 pt-3">
          {recall.summary && (
            <div>
              <p className="text-xs font-medium text-gray-500">Summary</p>
              <p className="text-sm text-gray-300">{recall.summary}</p>
            </div>
          )}
          {recall.consequence && (
            <div>
              <p className="text-xs font-medium text-gray-500">Consequence</p>
              <p className="text-sm text-gray-300">{recall.consequence}</p>
            </div>
          )}
          {recall.remedy && (
            <div>
              <p className="text-xs font-medium text-gray-500">Remedy</p>
              <p className="text-sm text-gray-300">{recall.remedy}</p>
            </div>
          )}
          {recall.reportReceivedDate && (
            <p className="text-xs text-gray-500">
              Reported: {recall.reportReceivedDate}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function RecallResult({ data }: RecallResultProps) {
  const recalls: RecallRecord[] = Array.isArray(data)
    ? data
    : data.recalls ?? [];

  const count = recalls.length;
  const hasCritical = recalls.some((r) => r.parkIt);

  const [showAll, setShowAll] = useState(false);
  const displayRecalls = showAll ? recalls : recalls.slice(0, 3);
  const hiddenCount = recalls.length - 3;

  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1a]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/5 px-5 py-3">
        {count === 0 ? (
          <ShieldCheck className="h-5 w-5 text-green-400" />
        ) : (
          <ShieldAlert
            className={`h-5 w-5 ${hasCritical ? "text-red-400" : "text-amber-400"}`}
          />
        )}
        <span className="text-sm font-semibold text-white">
          {count === 0
            ? "No Recalls Found"
            : `${count} Recall${count !== 1 ? "s" : ""} Found`}
        </span>
      </div>

      {/* Critical alert banner */}
      {hasCritical && (
        <div className="flex items-center gap-2 bg-red-500/10 px-5 py-2 text-xs text-red-400">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span className="font-medium">
            Critical recall detected &mdash; vehicle may be unsafe to drive.
          </span>
        </div>
      )}

      {/* Recall list */}
      {count > 0 && (
        <div className="flex flex-col gap-2 p-4">
          {displayRecalls.map((recall, idx) => (
            <RecallCard
              key={recall.nhtsaCampaignNumber ?? idx}
              recall={recall}
            />
          ))}

          {/* Show more / less button */}
          {hiddenCount > 0 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="flex items-center justify-center gap-1 rounded-lg py-2 text-xs text-gray-400 transition-colors hover:text-gray-200"
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Show fewer
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Show {hiddenCount} more recall{hiddenCount !== 1 ? "s" : ""}
                </>
              )}
            </button>
          )}
        </div>
      )}

      {count === 0 && (
        <div className="px-5 py-4 text-sm text-gray-400">
          No open recalls were found for this vehicle. Always check with your
          dealer for the most current information.
        </div>
      )}
    </div>
  );
}
