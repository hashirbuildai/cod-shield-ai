import type { OrderStatus, RiskLevel } from '../types/order';
import { getRiskLevel } from '../lib/riskEngine';

export function RiskScoreBadge({ score, level }: { score: number; level?: RiskLevel }) {
  const resolved = level ?? getRiskLevel(score);
  const styles: Record<RiskLevel, string> = {
    Low: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
    Medium: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
    High: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap tabular-nums ${styles[resolved]}`}
    >
      <span className="font-mono font-semibold">{score}</span>
      <span className="text-[11px] opacity-90">{resolved}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    Confirmed: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
    Pending: 'bg-sky-500/12 text-sky-300 border-sky-500/30',
    Held: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
    Returned: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
    Cancelled: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}
