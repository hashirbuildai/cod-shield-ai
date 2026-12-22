import { useEffect, useMemo, useState } from 'react';
import {
  FileDown,
  History,
  Lock,
  LogOut,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { formatPKR } from '../lib/riskEngine';
import {
  exportOrdersToCsv,
  getCustomerHistory,
  loadOrders,
  resetDemoData,
  updateOrderStatus,
} from '../lib/storage';
import type { OrderRecord, OrderStatus } from '../types/order';
import { RiskScoreBadge, StatusBadge } from '../components/RiskBadge';

const ADMIN_AUTH_KEY = 'cod_shield_admin_unlocked';
const ALL_STATUSES: OrderStatus[] = ['Confirmed', 'Pending', 'Held', 'Returned', 'Cancelled'];

type FilterTab = 'All' | OrderStatus;

export function AdminPage() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [filter, setFilter] = useState<FilterTab>('All');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (unlocked) {
      setOrders(loadOrders());
    }
  }, [unlocked]);

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === 'admin123') {
      try {
        window.sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      } catch {
        // ignore
      }
      setUnlocked(true);
      setAuthError('');
      setOrders(loadOrders());
    } else {
      setAuthError('Incorrect password. Enter admin123 to unlock this demo workspace.');
    }
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
    setUnlocked(false);
    setPassword('');
    setSelectedOrderId(null);
  };

  const handleStatusChange = (orderId: string, nextStatus: OrderStatus) => {
    const updated = updateOrderStatus(orderId, nextStatus);
    setOrders(updated);
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setOrders(fresh);
    setSelectedOrderId(null);
    setFilter('All');
    setSearch('');
    setConfirmReset(false);
  };

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const selectedHistory = useMemo(() => {
    if (!selectedOrder) return [];
    return getCustomerHistory(selectedOrder.phone, selectedOrder.id);
  }, [selectedOrder]);

  const stats = useMemo(() => {
    const total = orders.length;
    const confirmed = orders.filter((o) => o.status === 'Confirmed').length;
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const held = orders.filter((o) => o.status === 'Held').length;
    const returned = orders.filter((o) => o.status === 'Returned').length;
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length;
    const rtoDenominator = confirmed + returned;
    const rtoPct = rtoDenominator > 0 ? Math.round((returned / rtoDenominator) * 100) : 0;
    const revenueProtected = orders
      .filter((o) => o.status === 'Held' || o.status === 'Cancelled')
      .reduce((sum, o) => sum + o.amount, 0);

    return { total, confirmed, pending, held, returned, cancelled, rtoPct, revenueProtected };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== 'All' && order.status !== filter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.normalizedPhone.includes(q.replace(/\D/g, '') || '__no_match__') ||
        order.city.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  const filterTabs: FilterTab[] =
    stats.cancelled > 0
      ? ['All', 'Confirmed', 'Pending', 'Held', 'Returned', 'Cancelled']
      : ['All', 'Confirmed', 'Pending', 'Held', 'Returned'];

  if (!unlocked) {
    return (
      <div className="hero-radial mx-auto flex min-h-[72vh] max-w-md items-center px-4 py-12">
        <div className="glass-panel w-full rounded-2xl p-6 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-300">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">Admin CRM</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Sign in to review risk scores, manage held orders, and export courier-ready manifests.
          </p>

          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            Demo password: <span className="font-mono font-semibold text-white">admin123</span>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-200">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
              />
            </div>

            {authError && (
              <p role="alert" className="text-sm text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-emerald-500 px-4 text-base font-semibold text-[#04130D] transition-colors hover:bg-emerald-400"
            >
              Unlock CRM
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Demo data — stored in your browser (localStorage)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Demo data — stored in your browser (localStorage)
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            Orders CRM
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect risk factors, check phone return history, and move verified orders to dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportOrdersToCsv(orders.filter((o) => o.status === 'Confirmed'))}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-3.5 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-500/20 whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Export Confirmed CSV
          </button>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 p-1">
              <button
                type="button"
                onClick={handleResetDemo}
                className="min-h-[36px] rounded-md bg-rose-500 px-3 text-xs font-semibold text-white hover:bg-rose-400 whitespace-nowrap"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] rounded-md px-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset demo data
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/12 px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.06] whitespace-nowrap"
            aria-label="Lock admin CRM"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Lock
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {[
          { label: 'Total orders', value: String(stats.total), tone: 'text-white' },
          { label: 'Confirmed', value: String(stats.confirmed), tone: 'text-emerald-300' },
          { label: 'Pending', value: String(stats.pending), tone: 'text-sky-300' },
          { label: 'Held', value: String(stats.held), tone: 'text-amber-300' },
          { label: 'Returned', value: String(stats.returned), tone: 'text-rose-300' },
          { label: 'RTO %', value: `${stats.rtoPct}%`, tone: stats.rtoPct > 30 ? 'text-rose-300' : 'text-amber-200' },
          { label: 'Revenue protected', value: formatPKR(stats.revenueProtected), tone: 'text-emerald-300', wide: true },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`glass-panel-subtle rounded-xl px-4 py-3.5 ${stat.wide ? 'col-span-2 sm:col-span-2 lg:col-span-1' : ''}`}
          >
            <p className="text-[11px] font-medium text-slate-400">{stat.label}</p>
            <p className={`mt-1 font-mono text-lg font-semibold tabular-nums ${stat.tone}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Tabs + Search */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab;
            const count =
              tab === 'All'
                ? orders.length
                : orders.filter((o) => o.status === tab).length;
            return (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span>{tab}</span>
                <span className="font-mono text-xs opacity-75 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, or ID..."
            aria-label="Search orders by name, phone, or order ID"
            className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#070D19] pl-10 pr-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
          />
        </div>
      </div>

      {/* Orders Table (Desktop) */}
      <div className="mt-5 hidden overflow-hidden rounded-xl border border-white/[0.08] bg-[#0A111F] md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-white/[0.08] bg-[#0D1628] text-xs font-medium text-slate-400">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-400">
                    No matching orders found. Clear your search or switch filter tabs.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`cursor-pointer transition-colors hover:bg-white/[0.04] ${
                      selectedOrderId === order.id ? 'bg-emerald-500/[0.08]' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5 font-mono font-medium text-white whitespace-nowrap">
                      {order.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-100 whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-300 whitespace-nowrap">
                      {order.phone}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 whitespace-nowrap">{order.city}</td>
                    <td className="max-w-[200px] truncate px-4 py-3.5 text-slate-300">
                      {order.product}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-100 whitespace-nowrap tabular-nums">
                      {formatPKR(order.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <RiskScoreBadge score={order.riskScore} level={order.riskLevel} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Orders Cards (Mobile — zero horizontal scroll) */}
      <div className="mt-5 space-y-3 md:hidden">
        {filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#0A111F] p-6 text-center text-sm text-slate-400">
            No matching orders found.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => setSelectedOrderId(order.id)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#0A111F] p-4 text-left transition-colors hover:border-emerald-500/40"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-sm font-semibold text-white">{order.id}</p>
                  <p className="truncate text-base font-medium text-slate-100">
                    {order.customerName}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <p className="mt-2 truncate text-sm text-slate-400">
                {order.product} · {order.city}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                <span className="font-mono text-xs text-slate-300">{order.phone}</span>
                <div className="flex items-center gap-2">
                  <RiskScoreBadge score={order.riskScore} level={order.riskLevel} />
                  <span className="font-mono text-sm font-semibold text-white tabular-nums">
                    {formatPKR(order.amount)}
                  </span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
          onClick={() => setSelectedOrderId(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-order-title"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#09101E] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <h2 id="drawer-order-title" className="font-display text-xl font-bold text-white">
                  Order {selectedOrder.id}
                </h2>
                <p className="text-xs text-slate-400">
                  {selectedOrder.customerName} · {selectedOrder.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order details"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Status Controls */}
              <div className="rounded-xl border border-white/[0.08] bg-[#0D1628] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">Order status</span>
                  <StatusBadge status={selectedOrder.status} />
                </div>

                <label htmlFor="status-select" className="mt-3 block text-xs text-slate-400">
                  Update status (persists to localStorage)
                </label>
                <select
                  id="status-select"
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3 text-base text-white focus:border-emerald-400"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, 'Confirmed')}
                    className="min-h-[44px] rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-3 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                  >
                    Mark Confirmed
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, 'Held')}
                    className="min-h-[44px] rounded-lg border border-amber-500/35 bg-amber-500/12 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    Hold for Review
                  </button>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="space-y-2 border-b border-white/[0.08] pb-5 text-sm">
                <h3 className="font-display text-sm font-semibold text-white">Delivery details</h3>
                <p className="text-slate-300">{selectedOrder.address}</p>
                <p className="text-slate-400">
                  {selectedOrder.city} · {selectedOrder.product} ·{' '}
                  <span className="font-mono text-white tabular-nums">{formatPKR(selectedOrder.amount)}</span>
                </p>
                {selectedOrder.notes && (
                  <p className="mt-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-2 text-xs text-slate-300">
                    {selectedOrder.notes}
                  </p>
                )}
              </div>

              {/* Risk Breakdown */}
              <div className="space-y-2.5 border-b border-white/[0.08] pb-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-white">Risk breakdown</h3>
                  <RiskScoreBadge score={selectedOrder.riskScore} level={selectedOrder.riskLevel} />
                </div>
                {selectedOrder.riskFactors.map((factor) => (
                  <div
                    key={factor.id}
                    className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-100">{factor.label}</p>
                      <span className="font-mono text-xs text-amber-300 tabular-nums">
                        +{factor.points} pts
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{factor.detail}</p>
                  </div>
                ))}
              </div>

              {/* Customer History */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-white">
                    Customer history ({selectedHistory.length})
                  </h3>
                </div>
                {selectedHistory.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No other orders or returns found for {selectedOrder.phone}.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedHistory.map((hist) => (
                      <div
                        key={hist.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-white">{hist.id}</p>
                          <p className="truncate text-xs text-slate-400">
                            {hist.city} · {formatPKR(hist.amount)}
                          </p>
                        </div>
                        <StatusBadge status={hist.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
