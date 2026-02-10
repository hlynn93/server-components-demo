import { useMemo } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
} from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "../lib/cn";

export interface StockCardProps {
  symbol?: string;
  price?: number;
  change?: number;
  analysis?: string;
}

function generateSparklineData(change: number): { value: number }[] {
  const points = 20;
  const data: { value: number }[] = [];
  let current = 100;
  const trend = change / points;

  for (let i = 0; i < points; i++) {
    const noise = (Math.random() - 0.5) * 2;
    current += trend + noise;
    data.push({ value: Math.max(0, current) });
  }
  return data;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(price);
}

function formatChange(change: number): string {
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(2)}%`;
}

export default function StockCard({
  symbol,
  price,
  change,
  analysis,
}: StockCardProps) {
  const safeSymbol = symbol ?? "---";
  const safePrice = price ?? 0;
  const safeChange = change ?? 0;
  const safeAnalysis = analysis ?? "No analysis available.";

  const isPositive = safeChange > 0;
  const isNeutral = safeChange === 0;
  const sparklineData = useMemo(() => generateSparklineData(safeChange), [safeChange]);
  const chartColor = isPositive ? "#4ade80" : isNeutral ? "#94a3b8" : "#f87171";

  const TrendIcon = isPositive ? TrendingUp : isNeutral ? Minus : TrendingDown;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-slate-900/80 backdrop-blur-sm",
        "p-5 transition-all duration-300 hover:shadow-lg hover:shadow-sky-500/5",
        "w-full max-w-sm font-sans",
        isPositive
          ? "border-emerald-500/20 hover:border-emerald-500/40"
          : isNeutral
            ? "border-slate-700/50 hover:border-slate-600/50"
            : "border-red-500/20 hover:border-red-500/40"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-widest text-slate-500">
            Equity
          </span>
          <h3 className="mt-0.5 text-xl font-bold tracking-tight text-slate-100">
            {safeSymbol}
          </h3>
        </div>
        <div
          className={cn(
            "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
            isPositive
              ? "bg-emerald-500/10 text-emerald-400"
              : isNeutral
                ? "bg-slate-700/50 text-slate-400"
                : "bg-red-500/10 text-red-400"
          )}
        >
          <TrendIcon className="h-3.5 w-3.5" />
          {formatChange(safeChange)}
        </div>
      </div>

      {/* Price */}
      <div className="mt-3">
        <span className="text-3xl font-bold tabular-nums tracking-tight text-slate-50">
          {formatPrice(safePrice)}
        </span>
      </div>

      {/* Sparkline */}
      <div className="mt-4 h-16 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparklineData}>
            <defs>
              <linearGradient id={`gradient-${safeSymbol}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis domain={["dataMin - 1", "dataMax + 1"]} hide />
            <Area
              type="monotone"
              dataKey="value"
              stroke={chartColor}
              strokeWidth={2}
              fill={`url(#gradient-${safeSymbol})`}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Analysis */}
      <div className="mt-3 border-t border-slate-800 pt-3">
        <p className="text-xs leading-relaxed text-slate-400">
          {safeAnalysis}
        </p>
      </div>

      {/* Subtle glow effect */}
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-10 blur-2xl",
          isPositive ? "bg-emerald-400" : isNeutral ? "bg-slate-500" : "bg-red-400"
        )}
      />
    </div>
  );
}
