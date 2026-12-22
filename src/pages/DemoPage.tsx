import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  CheckCircle2,
  Edit3,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Link } from '../lib/router';
import {
  evaluateOrderRisk,
  formatPKR,
  formatTimeNow,
  normalizePhone,
  PAKISTANI_CITIES,
  SAMPLE_PRODUCTS,
} from '../lib/riskEngine';
import { generateOrderId, loadOrders, upsertOrder } from '../lib/storage';
import type { ChatMessage, OrderFormInput, OrderRecord, WorkflowNodeKey } from '../types/order';
import { WorkflowDiagram } from '../components/WorkflowDiagram';
import { RiskScoreBadge, StatusBadge } from '../components/RiskBadge';

const INITIAL_FORM: OrderFormInput = {
  customerName: '',
  phone: '',
  address: '',
  city: 'Lahore',
  product: SAMPLE_PRODUCTS[0],
  amount: 4999,
};

const FAKE_PRESET: OrderFormInput = {
  customerName: 'Test Test',
  phone: '03001234567',
  address: 'Near masjid',
  city: 'Karachi',
  product: 'Smart Fitness Watch Series 9',
  amount: 18500,
};

const REAL_PRESET: OrderFormInput = {
  customerName: 'Ahmed Raza',
  phone: '0321-4567890',
  address: 'House 12, Street 4, Block C, Model Town',
  city: 'Lahore',
  product: 'Khaadi Unstitched 3-Piece Lawn',
  amount: 4999,
};

function ScoreGauge({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  const color =
    clamped >= 70 ? '#F43F5E' : clamped >= 35 ? '#F59E0B' : '#10B981';
  const label =
    clamped >= 70 ? 'High Risk' : clamped >= 35 ? 'Medium Risk' : 'Low Risk';

  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="12"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-bold text-white tabular-nums">{clamped}</span>
        <span className="text-[11px] font-medium text-slate-300">{label}</span>
      </div>
    </div>
  );
}

export function DemoPage() {
  const [form, setForm] = useState<OrderFormInput>(REAL_PRESET);
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [workflowNode, setWorkflowNode] = useState<WorkflowNodeKey>('order');
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState('');
  const [chatCompleted, setChatCompleted] = useState(false);
  const [formError, setFormError] = useState('');

  const applyPreset = (preset: OrderFormInput) => {
    setForm({ ...preset });
    setFormError('');
  };

  const handleReset = () => {
    setActiveOrder(null);
    setWorkflowNode('order');
    setEditingAddress(false);
    setAddressDraft('');
    setChatCompleted(false);
    setFormError('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(form.amount);

    if (!form.customerName.trim()) {
      setFormError('Enter a customer name (or tap a test preset above).');
      return;
    }
    if (!form.phone.trim()) {
      setFormError('Enter a mobile number to run risk checks.');
      return;
    }
    if (!form.address.trim()) {
      setFormError('Enter a delivery address to evaluate completeness.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Enter a valid COD amount in PKR.');
      return;
    }

    setFormError('');
    const existingOrders = loadOrders();
    const evaluation = evaluateOrderRisk(
      {
        customerName: form.customerName,
        phone: form.phone,
        address: form.address,
        city: form.city,
        amount: numericAmount,
      },
      existingOrders
    );

    const id = generateOrderId(existingOrders);
    const nowIso = new Date().toISOString();
    const time = formatTimeNow();

    const initialBotMsg: ChatMessage = {
      id: `bot-${Date.now()}`,
      sender: 'bot',
      text: `Assalam-o-Alaikum ${form.customerName.trim()}! We received your Cash on Delivery order ${id} for ${form.product.trim() || 'your item'} (${formatPKR(numericAmount)}). Delivery address: ${form.address.trim()}, ${form.city || 'City missing'}. Please confirm below.`,
      timestamp: time,
    };

    const chatLog: ChatMessage[] = [initialBotMsg];

    if (evaluation.score >= 70) {
      chatLog.push({
        id: `sys-${Date.now() + 1}`,
        sender: 'system',
        text: `Risk alert (${evaluation.score}/100): Flagged for manual verification before dispatch.`,
        timestamp: time,
      });
    }

    const order: OrderRecord = {
      id,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      normalizedPhone: normalizePhone(form.phone),
      address: form.address.trim(),
      city: form.city,
      product: form.product.trim() || SAMPLE_PRODUCTS[0],
      amount: Math.round(numericAmount),
      riskScore: evaluation.score,
      riskLevel: evaluation.level,
      riskFactors: evaluation.factors,
      status: evaluation.score >= 70 ? 'Held' : 'Pending',
      createdAt: nowIso,
      updatedAt: nowIso,
      courierReady: false,
      aiConfirmed: false,
      chatLog,
      source: 'Live Demo',
      notes:
        evaluation.score >= 70
          ? 'Auto-held on intake due to high risk score (>=70).'
          : 'Awaiting buyer confirmation via simulated WhatsApp chat.',
    };

    upsertOrder(order);
    setActiveOrder(order);
    setWorkflowNode('chat');
    setEditingAddress(false);
    setAddressDraft(order.address);
    setChatCompleted(false);
  };

  const handleConfirmOrder = () => {
    if (!activeOrder) return;
    const time = formatTimeNow();
    const customerMsg: ChatMessage = {
      id: `cust-${Date.now()}`,
      sender: 'customer',
      text: 'Confirm Order',
      timestamp: time,
    };

    let updated: OrderRecord;

    if (activeOrder.riskScore >= 70) {
      updated = {
        ...activeOrder,
        status: 'Held',
        courierReady: false,
        aiConfirmed: false,
        updatedAt: new Date().toISOString(),
        notes: `Customer attempted confirmation, but order stayed Held (Risk Score ${activeOrder.riskScore}/100 >= 70).`,
        chatLog: [
          ...activeOrder.chatLog,
          customerMsg,
          {
            id: `bot-${Date.now() + 1}`,
            sender: 'bot',
            text: `Thanks for replying! Because order ${activeOrder.id} scored ${activeOrder.riskScore}/100 (high risk), our team is keeping it Held for a quick manual review call before dispatch.`,
            timestamp: time,
          },
          {
            id: `sys-${Date.now() + 2}`,
            sender: 'system',
            text: 'Status locked to Held — Courier booking blocked to protect against RTO.',
            timestamp: time,
          },
        ],
      };
      setWorkflowNode('decision');
    } else {
      updated = {
        ...activeOrder,
        status: 'Confirmed',
        courierReady: true,
        aiConfirmed: true,
        updatedAt: new Date().toISOString(),
        notes: 'Confirmed by buyer via AI confirmation chat. Ready for courier manifest.',
        chatLog: [
          ...activeOrder.chatLog,
          customerMsg,
          {
            id: `bot-${Date.now() + 1}`,
            sender: 'bot',
            text: `Shukriya ${activeOrder.customerName}! Order ${activeOrder.id} is confirmed and marked Courier-ready. Expected dispatch from our warehouse within 24 hours.`,
            timestamp: time,
          },
        ],
      };
      setWorkflowNode('courier');
    }

    upsertOrder(updated);
    setActiveOrder(updated);
    setEditingAddress(false);
    setChatCompleted(true);
  };

  const handleSaveAddress = (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeOrder || !addressDraft.trim()) return;

    const cleanAddress = addressDraft.trim();
    const existingOrders = loadOrders();
    const reScored = evaluateOrderRisk(
      {
        customerName: activeOrder.customerName,
        phone: activeOrder.phone,
        address: cleanAddress,
        city: activeOrder.city,
        amount: activeOrder.amount,
      },
      existingOrders,
      activeOrder.id
    );

    const time = formatTimeNow();
    const updated: OrderRecord = {
      ...activeOrder,
      address: cleanAddress,
      riskScore: reScored.score,
      riskLevel: reScored.level,
      riskFactors: reScored.factors,
      status: reScored.score >= 70 ? 'Held' : 'Pending',
      updatedAt: new Date().toISOString(),
      chatLog: [
        ...activeOrder.chatLog,
        {
          id: `cust-${Date.now()}`,
          sender: 'customer',
          text: `Updated address: ${cleanAddress}`,
          timestamp: time,
        },
        {
          id: `bot-${Date.now() + 1}`,
          sender: 'bot',
          text: `Got it! Address updated and risk score recalculated to ${reScored.score}/100 (${reScored.level}). Tap Confirm Order to finish verification.`,
          timestamp: time,
        },
      ],
    };

    upsertOrder(updated);
    setActiveOrder(updated);
    setForm((prev) => ({ ...prev, address: cleanAddress }));
    setEditingAddress(false);
    setChatCompleted(false);
    setWorkflowNode('chat');
  };

  const handleCancelOrder = () => {
    if (!activeOrder) return;
    const time = formatTimeNow();
    const updated: OrderRecord = {
      ...activeOrder,
      status: 'Cancelled',
      courierReady: false,
      aiConfirmed: false,
      updatedAt: new Date().toISOString(),
      notes: 'Cancelled directly by buyer during WhatsApp verification chat.',
      chatLog: [
        ...activeOrder.chatLog,
        {
          id: `cust-${Date.now()}`,
          sender: 'customer',
          text: 'Cancel Order',
          timestamp: time,
        },
        {
          id: `bot-${Date.now() + 1}`,
          sender: 'bot',
          text: `Understood. Order ${activeOrder.id} has been cancelled—no parcel will be dispatched and no courier fee wasted.`,
          timestamp: time,
        },
      ],
    };

    upsertOrder(updated);
    setActiveOrder(updated);
    setEditingAddress(false);
    setChatCompleted(true);
    setWorkflowNode('decision');
  };

  const totalFactorPoints = activeOrder
    ? activeOrder.riskFactors.reduce((sum, f) => sum + f.points, 0)
    : 0;

  return (
    <div className="hero-radial mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-300">Interactive simulator</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Live COD Risk Demo
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            Place a simulated cash-on-delivery order to watch instant risk scoring, WhatsApp-style verification, and Courier-ready routing save directly to your browser.
          </p>
        </div>

        {activeOrder && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-lg border border-white/12 bg-white/[0.04] px-4 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            New Test Order
          </button>
        )}
      </div>

      {/* Workflow Diagram */}
      <div className="mt-6">
        <WorkflowDiagram activeNode={workflowNode} status={activeOrder?.status} />
      </div>

      {/* Main Split */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Order Form Column */}
        <section
          aria-labelledby="demo-form-heading"
          className="glass-panel rounded-2xl p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="demo-form-heading" className="font-display text-lg font-semibold text-white">
              Test COD Order
            </h2>
            <span className="text-xs text-slate-400">Saved locally</span>
          </div>

          {/* Preset Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => applyPreset(FAKE_PRESET)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 whitespace-nowrap"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              Fake Order Test
            </button>
            <button
              type="button"
              onClick={() => applyPreset(REAL_PRESET)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20 whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Real Order Test
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="customerName" className="mb-1.5 block text-sm font-medium text-slate-200">
                Full name
              </label>
              <input
                id="customerName"
                type="text"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="e.g. Ahmed Raza"
                className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-200">
                Mobile number
              </label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0321-4567890"
                className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3.5 font-mono text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
              />
              <p className="mt-1 text-xs text-slate-400">
                Tip: Try <span className="font-mono text-slate-300">0315-8820194</span> to trigger repeat-returner history.
              </p>
            </div>

            <div>
              <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-slate-200">
                Delivery address
              </label>
              <textarea
                id="address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House 12, Street 4, Block C..."
                className="min-h-[72px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3.5 py-2.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-slate-200">
                  City
                </label>
                <select
                  id="city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3 text-base text-white focus:border-emerald-400"
                >
                  <option value="">Select city...</option>
                  {PAKISTANI_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-slate-200">
                  Amount (PKR)
                </label>
                <input
                  id="amount"
                  type="number"
                  min={100}
                  step={50}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                  className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3.5 font-mono text-base text-white tabular-nums focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="product" className="mb-1.5 block text-sm font-medium text-slate-200">
                Product
              </label>
              <input
                id="product"
                type="text"
                list="sample-products"
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                placeholder="Select or type product name"
                className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#070D19] px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
              />
              <datalist id="sample-products">
                {SAMPLE_PRODUCTS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>

            {formError && (
              <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 text-base font-semibold text-[#04130D] transition-colors hover:bg-emerald-400"
            >
              Score Order &amp; Start AI Chat
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Live Scoring + WhatsApp Chat + Result Column */}
        <div className="space-y-6 lg:col-span-7">
          {!activeOrder ? (
            <div className="glass-panel flex min-h-[380px] flex-col items-center justify-center rounded-2xl p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300">
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-semibold text-white">
                Ready to evaluate an order
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                Tap <strong className="text-rose-300">Fake Order Test</strong> or <strong className="text-emerald-300">Real Order Test</strong> on the form, then submit to generate a live risk score, itemized flags, and interactive confirmation chat.
              </p>
              <button
                type="button"
                onClick={() => applyPreset(INITIAL_FORM)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/12 px-4 text-sm font-medium text-slate-300 hover:bg-white/[0.06]"
              >
                Clear form inputs
              </button>
            </div>
          ) : (
            <>
              {/* Risk Score Gauge + Breakdown */}
              <section
                aria-labelledby="risk-score-heading"
                className="glass-panel rounded-2xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 id="risk-score-heading" className="font-display text-lg font-semibold text-white">
                      Instant Risk Assessment
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Order <span className="font-mono text-slate-200">{activeOrder.id}</span> · {formatPKR(activeOrder.amount)} · {activeOrder.city || 'No city'}
                    </p>
                  </div>
                  <RiskScoreBadge score={activeOrder.riskScore} level={activeOrder.riskLevel} />
                </div>

                <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  <ScoreGauge score={activeOrder.riskScore} />

                  <div className="w-full min-w-0 flex-1 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Detected risk signals</span>
                      <span className="font-mono tabular-nums">+{totalFactorPoints} pts raw</span>
                    </div>

                    {activeOrder.riskFactors.map((factor) => {
                      const badgeTone =
                        factor.severity === 'critical'
                          ? 'text-rose-300 border-rose-500/30 bg-rose-500/10'
                          : factor.severity === 'warning'
                          ? 'text-amber-300 border-amber-500/30 bg-amber-500/10'
                          : 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10';
                      return (
                        <div
                          key={factor.id}
                          className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium text-white">{factor.label}</p>
                            <span
                              className={`shrink-0 rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${badgeTone}`}
                            >
                              {factor.points > 0 ? `+${factor.points}` : '0'} pts
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">{factor.detail}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* WhatsApp-Style AI Confirmation Chat */}
              <section
                aria-labelledby="ai-chat-heading"
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A131F]"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0D1E1B] px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-display text-sm font-bold text-emerald-300">
                      CS
                    </div>
                    <div>
                      <h2 id="ai-chat-heading" className="text-sm font-semibold text-white">
                        COD Shield Verification
                      </h2>
                      <p className="text-xs text-emerald-300/85">WhatsApp-style automated chat</p>
                    </div>
                  </div>
                  <StatusBadge status={activeOrder.status} />
                </div>

                {/* Messages */}
                <div className="max-h-[340px] space-y-3 overflow-y-auto bg-[#070E18] p-4 sm:p-5">
                  {activeOrder.chatLog.map((msg) => {
                    if (msg.sender === 'system') {
                      return (
                        <div key={msg.id} className="flex justify-center">
                          <p className="max-w-md rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-center text-xs text-amber-200">
                            {msg.text}
                          </p>
                        </div>
                      );
                    }

                    const isCustomer = msg.sender === 'customer';
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[78%] ${
                            isCustomer
                              ? 'rounded-br-sm bg-emerald-600/30 text-emerald-50 border border-emerald-400/30'
                              : 'rounded-bl-sm bg-[#121E33] text-slate-100 border border-white/[0.08]'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-slate-400 tabular-nums">
                            <span>{msg.timestamp}</span>
                            {isCustomer && <CheckCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Interactive Reply Controls */}
                <div className="border-t border-white/[0.08] bg-[#0B1424] p-4 sm:p-5">
                  {editingAddress ? (
                    <form onSubmit={handleSaveAddress} className="space-y-3">
                      <label htmlFor="inline-address" className="block text-sm font-medium text-slate-200">
                        Enter updated delivery address (re-scores immediately)
                      </label>
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <input
                          id="inline-address"
                          type="text"
                          value={addressDraft}
                          onChange={(e) => setAddressDraft(e.target.value)}
                          placeholder="House 14, Street 6, Block B, Johar Town"
                          className="min-h-[44px] flex-1 rounded-lg border border-white/15 bg-[#060B15] px-3.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-400"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-[#04130D] hover:bg-emerald-400 whitespace-nowrap"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingAddress(false)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/12 px-3 text-sm font-medium text-slate-300 hover:bg-white/5 whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={handleConfirmOrder}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-sm font-semibold text-[#04130D] transition-colors hover:bg-emerald-400 whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Confirm Order
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddressDraft(activeOrder.address);
                          setEditingAddress(true);
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-500/20 whitespace-nowrap"
                      >
                        <Edit3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Change Address
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelOrder}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-sm font-medium text-slate-200 transition-colors hover:bg-rose-500/15 hover:text-rose-200 whitespace-nowrap"
                      >
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Result Panel */}
              <section
                aria-labelledby="result-panel-heading"
                className={`rounded-2xl border p-5 sm:p-6 ${
                  activeOrder.status === 'Confirmed'
                    ? 'border-emerald-500/40 bg-emerald-500/[0.08]'
                    : activeOrder.status === 'Held'
                    ? 'border-amber-500/40 bg-amber-500/[0.08]'
                    : activeOrder.status === 'Cancelled'
                    ? 'border-slate-500/35 bg-slate-500/[0.08]'
                    : 'border-sky-500/35 bg-sky-500/[0.06]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 id="result-panel-heading" className="font-display text-lg font-bold text-white">
                        Order {activeOrder.id}
                      </h2>
                      <StatusBadge status={activeOrder.status} />
                      {activeOrder.courierReady && (
                        <span className="inline-flex items-center rounded-md border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                          Courier-ready
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-200">
                      {activeOrder.status === 'Confirmed' &&
                        'Passed risk screening and buyer confirmation. Added to courier dispatch queue.'}
                      {activeOrder.status === 'Held' &&
                        'Risk score is 70 or higher. Even after a confirm reply, this parcel stays Held for manual review to prevent RTO.'}
                      {activeOrder.status === 'Cancelled' &&
                        'Order cancelled before dispatch. Zero courier freight spent.'}
                      {activeOrder.status === 'Pending' &&
                        'Saved to localStorage. Tap Confirm Order, Change Address, or Cancel in the chat above to complete verification.'}
                    </p>
                  </div>
                  {activeOrder.status === 'Held' && (
                    <AlertTriangle className="h-6 w-6 shrink-0 text-amber-300" aria-hidden="true" />
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                  <Link
                    to={`/track?id=${activeOrder.id}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#060A13] transition-colors hover:bg-slate-200 whitespace-nowrap"
                  >
                    Track {activeOrder.id}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <span className="text-xs text-slate-300">
                    {chatCompleted ? 'Decision persisted to localStorage.' : 'Live order synced to localStorage.'}
                  </span>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
