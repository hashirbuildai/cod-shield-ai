import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MessageSquare,
  Package,
  Search,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { formatPKR } from '../lib/riskEngine';
import { findOrderById, loadOrders } from '../lib/storage';
import type { OrderRecord } from '../types/order';
import { RiskScoreBadge, StatusBadge } from '../components/RiskBadge';

export function TrackPage() {
  const { search } = useRouter();
  const [queryId, setQueryId] = useState('');
  const [searchedId, setSearchedId] = useState('');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [notFound, setNotFound] = useState(false);

  const exampleIds = useMemo(() => {
    const all = loadOrders();
    const confirmed = all.find((o) => o.status === 'Confirmed')?.id ?? 'CS-4102';
    const heldOrReturned =
      all.find((o) => o.status === 'Held')?.id ??
      all.find((o) => o.status === 'Returned')?.id ??
      'CS-4133';
    return [confirmed, heldOrReturned];
  }, []);

  const performLookup = (rawId: string) => {
    const clean = rawId.trim().toUpperCase();
    setQueryId(clean);
    setSearchedId(clean);
    if (!clean) {
      setOrder(null);
      setNotFound(false);
      return;
    }
    const found = findOrderById(clean);
    if (found) {
      setOrder(found);
      setNotFound(false);
    } else {
      setOrder(null);
      setNotFound(true);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(search);
    const idParam = params.get('id');
    if (idParam) {
      performLookup(idParam);
    }
  }, [search]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    performLookup(queryId);
  };

  const timelineSteps = useMemo(() => {
    if (!order) return [];

    const isConfirmed = order.status === 'Confirmed';
    const isPending = order.status === 'Pending';
    const isHeld = order.status === 'Held';
    const isReturned = order.status === 'Returned';
    const isCancelled = order.status === 'Cancelled';

    const finalLabel = isReturned
      ? 'Returned (RTO)'
      : isCancelled
      ? 'Cancelled'
      : 'Courier-ready';

    const gateLabel = isHeld
      ? 'Held for review'
      : isCancelled
      ? 'Cancelled'
      : isConfirmed || isReturned
      ? 'Confirmed'
      : 'Confirmed / Held';

    const currentIndex = isPending ? 2 : isHeld || isCancelled ? 3 : 4;

    return [
      {
        title: 'Order placed',
        detail: `${order.product} · ${formatPKR(order.amount)}`,
        icon: Package,
        state: 'done' as const,
      },
      {
        title: 'Risk checked',
        detail: `Score ${order.riskScore}/100 (${order.riskLevel} risk)`,
        icon: ShieldAlert,
        state: 'done' as const,
      },
      {
        title: 'AI confirmation',
        detail:
          order.chatLog.length > 1
            ? 'Customer interaction logged'
            : 'Awaiting WhatsApp reply',
        icon: MessageSquare,
        state: currentIndex === 2 ? ('current' as const) : ('done' as const),
      },
      {
        title: gateLabel,
        detail: isHeld
          ? 'Manual team verification required'
          : isCancelled
          ? 'Stopped before courier pickup'
          : isConfirmed || isReturned
          ? 'Cleared automated gate'
          : 'Decision pending',
        icon: ShieldCheck,
        state:
          currentIndex === 3
            ? ('warning' as const)
            : currentIndex > 3
            ? ('done' as const)
            : ('upcoming' as const),
      },
      {
        title: finalLabel,
        detail: isReturned
          ? 'Parcel returned to origin'
          : isConfirmed
          ? 'Queued for courier dispatch'
          : isCancelled || isHeld
          ? 'Dispatch paused'
          : 'Pending confirmation',
        icon: Truck,
        state: isReturned
          ? ('error' as const)
          : isConfirmed
          ? ('current' as const)
          : ('upcoming' as const),
      },
    ];
  }, [order]);

  return (
    <div className="hero-radial mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-emerald-300">Order lookup</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Track Your COD Order
        </h1>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          Enter any order ID from the Live Demo or seeded store history to view its live verification timeline.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel mt-7 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:p-5"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Enter order ID (e.g. CS-4102)"
            aria-label="Order ID"
            className="min-h-[48px] w-full rounded-lg border border-white/12 bg-[#070D19] pl-10 pr-4 font-mono text-base uppercase text-white placeholder:normal-case placeholder:font-sans placeholder:text-slate-500 focus:border-emerald-400"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 text-base font-semibold text-[#04130D] transition-colors hover:bg-emerald-400 whitespace-nowrap"
        >
          Track Order
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {/* Hint IDs */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <span>Try a seeded order ID:</span>
        {exampleIds.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => performLookup(id)}
            className="min-h-[36px] rounded-md border border-white/12 bg-white/[0.04] px-2.5 font-mono font-medium text-emerald-300 transition-colors hover:bg-white/[0.08]"
          >
            {id}
          </button>
        ))}
      </div>

      {/* Not Found State */}
      {notFound && (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-amber-500/35 bg-amber-500/[0.08] p-6"
        >
          <h2 className="font-display text-lg font-semibold text-white">
            Order &ldquo;{searchedId}&rdquo; not found
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Double-check the ID format (like CS-4102) or place a new order in the Live Demo to generate a trackable record in your browser.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/demo"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-[#04130D] hover:bg-emerald-400"
            >
              Try Live Demo
            </Link>
            <button
              type="button"
              onClick={() => performLookup(exampleIds[0])}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/12 px-4 text-sm font-medium text-white hover:bg-white/[0.06]"
            >
              View {exampleIds[0]}
            </button>
          </div>
        </div>
      )}

      {/* Found Order Timeline & Summary */}
      {order && (
        <div className="mt-8 space-y-6">
          {/* Summary Header */}
          <section className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <p className="font-mono text-xs text-slate-400">Order reference</p>
                <h2 className="mt-0.5 font-display text-2xl font-bold text-white">{order.id}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <RiskScoreBadge score={order.riskScore} level={order.riskLevel} />
                <StatusBadge status={order.status} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-slate-400">Customer</p>
                <p className="mt-0.5 font-medium text-white">{order.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Destination</p>
                <p className="mt-0.5 font-medium text-white">{order.city}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Product</p>
                <p className="mt-0.5 font-medium text-white">{order.product}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">COD Amount</p>
                <p className="mt-0.5 font-mono font-semibold text-emerald-300 tabular-nums">
                  {formatPKR(order.amount)}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-white/[0.06] pt-4 text-sm">
              <p className="text-xs text-slate-400">Delivery address</p>
              <p className="mt-0.5 text-slate-200">{order.address}</p>
            </div>
          </section>

          {/* Status Timeline */}
          <section aria-labelledby="timeline-heading" className="glass-panel rounded-2xl p-5 sm:p-6">
            <h3 id="timeline-heading" className="font-display text-lg font-semibold text-white">
              Verification timeline
            </h3>

            <ol className="mt-5 space-y-4">
              {timelineSteps.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === timelineSteps.length - 1;

                const dotClass =
                  step.state === 'done'
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                    : step.state === 'current'
                    ? 'border-emerald-400 bg-emerald-500 text-[#04130D]'
                    : step.state === 'warning'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : step.state === 'error'
                    ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                    : 'border-white/15 bg-white/[0.04] text-slate-500';

                return (
                  <li key={step.title} className="relative flex gap-4">
                    {!isLast && (
                      <span
                        className={`absolute left-[19px] top-10 h-[calc(100%-12px)] w-[2px] ${
                          step.state === 'done' ? 'bg-emerald-500/40' : 'bg-white/10'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${dotClass}`}
                    >
                      {step.state === 'done' ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="pb-2">
                      <p
                        className={`text-base font-semibold ${
                          step.state === 'upcoming' ? 'text-slate-500' : 'text-white'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-400">{step.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
