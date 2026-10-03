import { useState } from "react";
import { Info } from "lucide-react";

export interface TrendPoint {
  id: number;
  date: string;
  formattedDate: string;
  value: string;
  numericValue: number;
  unit?: string | null;
  status: string;
  referenceRange?: string | null;
  documentName?: string;
}

interface HealthTrendsChartProps {
  testName: string;
  unit?: string | null;
  referenceRange?: string | null;
  points: TrendPoint[];
  isDark?: boolean;
}

export default function HealthTrendsChart({
  testName,
  unit,
  referenceRange,
  points,
  isDark = false,
}: HealthTrendsChartProps) {
  const [activePointIndex, setActivePointIndex] = useState<number | null>(null);

  if (points.length < 2) {
    return null;
  }

  // Chart dimensions in SVG coordinate space
  const svgWidth = 700;
  const svgHeight = 280;
  const paddingTop = 40;
  const paddingBottom = 50;
  const paddingLeft = 65;
  const paddingRight = 45;

  const plotWidth = svgWidth - paddingLeft - paddingRight;
  const plotHeight = svgHeight - paddingTop - paddingBottom;

  // Extract numeric values
  const numericValues = points.map((p) => p.numericValue);
  let minY = Math.min(...numericValues);
  let maxY = Math.max(...numericValues);

  // Parse reference range if available to optionally include in view or reference lines
  let refMin: number | null = null;
  let refMax: number | null = null;
  if (referenceRange) {
    const rangeMatches = referenceRange.match(/(\d+(\.\d+)?)\s*[-–to]+\s*(\d+(\.\d+)?)/i);
    if (rangeMatches) {
      const p1 = parseFloat(rangeMatches[1]);
      const p2 = parseFloat(rangeMatches[3]);
      if (Number.isFinite(p1) && Number.isFinite(p2)) {
        refMin = Math.min(p1, p2);
        refMax = Math.max(p1, p2);
      }
    }
  }

  // Expand domain if reference bounds are close
  let domainMin = minY;
  let domainMax = maxY;

  if (refMin !== null && refMax !== null) {
    // Check if ref values are within a reasonable multiplier
    if (refMin >= 0 && refMax < Math.max(maxY * 3, 100)) {
      domainMin = Math.min(domainMin, refMin);
      domainMax = Math.max(domainMax, refMax);
    }
  }

  // Add 15% buffer above and below
  const span = domainMax - domainMin === 0 ? Math.max(1, domainMax * 0.2) : domainMax - domainMin;
  const yMin = domainMin - span * 0.15;
  const yMax = domainMax + span * 0.15;
  const yRange = yMax - yMin;

  const getY = (val: number) => {
    if (yRange === 0) return paddingTop + plotHeight / 2;
    const normalized = (val - yMin) / yRange;
    return paddingTop + plotHeight - normalized * plotHeight;
  };

  const getX = (index: number) => {
    if (points.length <= 1) return paddingLeft + plotWidth / 2;
    return paddingLeft + (index / (points.length - 1)) * plotWidth;
  };

  // Generate coordinates for points
  const coords = points.map((p, idx) => ({
    x: getX(idx),
    y: getY(p.numericValue),
    point: p,
  }));

  // Create SVG path for line
  const linePath = coords.reduce((acc, curr, idx) => {
    return `${acc} ${idx === 0 ? "M" : "L"} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }, "");

  // Create SVG path for area fill under line
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(paddingTop + plotHeight).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(paddingTop + plotHeight).toFixed(1)} Z`;

  // Calculate 4 horizontal grid ticks
  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const val = yMin + (i / tickCount) * yRange;
    return {
      value: val,
      y: getY(val),
    };
  });

  const activeCoord = activePointIndex !== null ? coords[activePointIndex] : null;

  return (
    <div
      className={`relative w-full rounded-2xl p-4 sm:p-6 shadow-xs ${
        isDark
          ? "border border-white/[0.08] bg-[#121622] shadow-xl text-slate-100"
          : "border border-slate-200/80 bg-white text-slate-900"
      }`}
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                isDark ? "bg-emerald-400 glow-emerald-sm shadow-sm" : "bg-indigo-600"
              }`}
            />
            <h3 className={`text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
              {testName} History
            </h3>
          </div>
          <p className={`mt-0.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Chronological laboratory measurements across {points.length} reports
          </p>
        </div>

        {referenceRange && referenceRange.trim() ? (
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              isDark
                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : "border border-indigo-100 bg-indigo-50/60 text-indigo-900"
            }`}
          >
            <span className={isDark ? "text-emerald-400" : "text-indigo-600"}>Reference Range:</span>
            <span>{referenceRange}</span>
          </div>
        ) : (
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
              isDark
                ? "border-white/10 bg-[#161B28] text-slate-400"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            <span>Reference range not available</span>
          </div>
        )}
      </div>

      {/* SVG Chart */}
      <div className="relative mt-5 w-full">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-auto w-full select-none overflow-visible"
        >
          <defs>
            <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={isDark ? "#10b981" : "#4f46e5"}
                stopOpacity={isDark ? "0.28" : "0.22"}
              />
              <stop
                offset="100%"
                stopColor={isDark ? "#10b981" : "#4f46e5"}
                stopOpacity="0.01"
              />
            </linearGradient>
            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Reference Range Band or Lines if parsed */}
          {refMin !== null && refMax !== null && refMin >= yMin && refMax <= yMax && (
            <g className="reference-band">
              <rect
                x={paddingLeft}
                y={getY(refMax)}
                width={plotWidth}
                height={Math.max(2, getY(refMin) - getY(refMax))}
                fill="#10b981"
                fillOpacity={isDark ? "0.08" : "0.05"}
              />
              <line
                x1={paddingLeft}
                y1={getY(refMax)}
                x2={paddingLeft + plotWidth}
                y2={getY(refMax)}
                stroke="#10b981"
                strokeWidth="1"
                strokeDasharray="4 4"
                strokeOpacity={isDark ? "0.7" : "0.5"}
              />
              <line
                x1={paddingLeft}
                y1={getY(refMin)}
                x2={paddingLeft + plotWidth}
                y2={getY(refMin)}
                stroke="#10b981"
                strokeWidth="1"
                strokeDasharray="4 4"
                strokeOpacity={isDark ? "0.7" : "0.5"}
              />
              <text
                x={paddingLeft + plotWidth - 4}
                y={getY(refMax) - 4}
                textAnchor="end"
                className={`text-[10px] font-semibold ${isDark ? "fill-emerald-400" : "fill-emerald-600"}`}
              >
                Ref Max ({refMax})
              </text>
              <text
                x={paddingLeft + plotWidth - 4}
                y={getY(refMin) + 12}
                textAnchor="end"
                className={`text-[10px] font-semibold ${isDark ? "fill-emerald-400" : "fill-emerald-600"}`}
              >
                Ref Min ({refMin})
              </text>
            </g>
          )}

          {/* Horizontal Grid lines */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={paddingLeft}
                y1={tick.y}
                x2={paddingLeft + plotWidth}
                y2={tick.y}
                stroke={isDark ? "#ffffff" : "#e2e8f0"}
                strokeOpacity={isDark ? "0.07" : "1"}
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={paddingLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className={`text-[11px] font-medium ${isDark ? "fill-slate-500" : "fill-slate-400"}`}
              >
                {tick.value >= 1000 ? tick.value.toFixed(0) : tick.value.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Area Fill */}
          <path d={areaPath} fill="url(#trendGradient)" />

          {/* Trend Line */}
          <path
            d={linePath}
            fill="none"
            stroke={isDark ? "#10b981" : "#4f46e5"}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active Indicator Guide Line */}
          {activeCoord && (
            <line
              x1={activeCoord.x}
              y1={paddingTop}
              x2={activeCoord.x}
              y2={paddingTop + plotHeight}
              stroke={isDark ? "#34d399" : "#6366f1"}
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {/* Point Markers */}
          {coords.map((c, idx) => {
            const isActive = activePointIndex === idx;
            const statusLower = (c.point.status || "").toLowerCase();
            const pointFill =
              statusLower === "high"
                ? "#f43f5e"
                : statusLower === "low"
                ? "#f59e0b"
                : isDark
                ? "#10b981"
                : "#4f46e5";

            return (
              <g
                key={c.point.id}
                className="cursor-pointer transition-transform"
                onMouseEnter={() => setActivePointIndex(idx)}
                onMouseLeave={() => setActivePointIndex(null)}
                onClick={() => setActivePointIndex(isActive ? null : idx)}
              >
                {/* Invisible larger hit target */}
                <circle cx={c.x} cy={c.y} r="18" fill="transparent" />

                {/* Outer Ring */}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isActive ? "8" : "6"}
                  fill={isDark ? "#121622" : "white"}
                  stroke={pointFill}
                  strokeWidth={isActive ? "3.5" : "2.5"}
                  filter="url(#shadow)"
                  className="transition-all duration-150"
                />

                {/* Inner Dot */}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isActive ? "3.5" : "2.5"}
                  fill={pointFill}
                  className="transition-all duration-150"
                />

                {/* Date Label on X Axis */}
                <text
                  x={c.x}
                  y={paddingTop + plotHeight + 22}
                  textAnchor="middle"
                  className={`text-[11px] transition-colors ${
                    isActive
                      ? isDark
                        ? "font-bold fill-emerald-400"
                        : "font-bold fill-indigo-700"
                      : isDark
                      ? "font-medium fill-slate-400"
                      : "font-medium fill-slate-500"
                  }`}
                >
                  {c.point.formattedDate}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover / Active Tooltip */}
        {activeCoord && (
          <div
            className={`pointer-events-none absolute z-20 flex flex-col rounded-xl p-3 text-xs shadow-xl backdrop-blur-md transition-all duration-150 ${
              isDark
                ? "border border-white/10 bg-[#161B28]/95 text-slate-100"
                : "border border-slate-200 bg-white/95 text-slate-800"
            }`}
            style={{
              left: `${(activeCoord.x / svgWidth) * 100}%`,
              top: `${(activeCoord.y / svgHeight) * 100}%`,
              transform: `translate(-50%, ${activeCoord.y < 100 ? "20px" : "-115%"})`,
              minWidth: "160px",
            }}
          >
            <div
              className={`flex items-center justify-between gap-2 border-b pb-1.5 ${
                isDark ? "border-white/[0.08]" : "border-slate-100"
              }`}
            >
              <span className={`font-semibold ${isDark ? "text-white" : "text-slate-800"}`}>
                {activeCoord.point.formattedDate}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  activeCoord.point.status.toLowerCase() === "high"
                    ? isDark
                      ? "bg-rose-500/10 text-rose-300 border border-rose-500/30"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                    : activeCoord.point.status.toLowerCase() === "low"
                    ? isDark
                      ? "bg-amber-500/10 text-amber-300 border border-amber-500/30"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                    : isDark
                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {activeCoord.point.status}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className={isDark ? "text-slate-400" : "text-slate-500"}>Value:</span>
              <span className={`text-sm font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                {activeCoord.point.value}{" "}
                <span className={`text-xs font-normal ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  {activeCoord.point.unit || unit || ""}
                </span>
              </span>
            </div>

            {activeCoord.point.referenceRange && (
              <div
                className={`mt-1 flex items-center justify-between text-[11px] ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <span>Reference:</span>
                <span className={`font-medium ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                  {activeCoord.point.referenceRange}
                </span>
              </div>
            )}

            {activeCoord.point.documentName && (
              <div
                className={`mt-1.5 truncate border-t pt-1 text-[10px] ${
                  isDark ? "border-white/[0.06] text-slate-400" : "border-slate-100 text-slate-400"
                }`}
              >
                Report: {activeCoord.point.documentName}
              </div>
            )}
          </div>
        )}
      </div>

      <div
        className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs ${
          isDark ? "border-white/[0.06] text-slate-400" : "border-slate-100 text-slate-500"
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isDark ? "bg-emerald-400 glow-emerald-sm" : "bg-indigo-600"
              }`}
            />
            <span className={isDark ? "text-slate-300" : ""}>Test Measurement</span>
          </div>
          {refMin !== null && refMax !== null && (
            <div className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-emerald-500" />
              <span className={isDark ? "text-slate-300" : ""}>Reference Range Guide</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-slate-400">
          <Info size={13} />
          <span>Click or hover points to view specific report values</span>
        </div>
      </div>
    </div>
  );
}
