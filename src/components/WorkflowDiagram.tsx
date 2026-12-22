import { Check, ChevronRight, MessageSquare, PackageCheck, ShieldAlert, ShoppingBag, Truck } from 'lucide-react';
import type { OrderStatus, WorkflowNodeKey } from '../types/order';

interface WorkflowDiagramProps {
  activeNode: WorkflowNodeKey;
  status?: OrderStatus;
  completedNodes?: WorkflowNodeKey[];
}

export function WorkflowDiagram({ activeNode, status, completedNodes = [] }: WorkflowDiagramProps) {
  const decisionLabel =
    status === 'Held'
      ? 'Held'
      : status === 'Cancelled'
      ? 'Cancelled'
      : status === 'Confirmed'
      ? 'Confirmed'
      : 'Confirmed / Held';

  const nodes: Array<{
    key: WorkflowNodeKey;
    title: string;
    subtitle: string;
    icon: typeof ShoppingBag;
  }> = [
    { key: 'order', title: 'Order', subtitle: 'COD submitted', icon: ShoppingBag },
    { key: 'risk', title: 'Risk Score', subtitle: '0–100 check', icon: ShieldAlert },
    { key: 'chat', title: 'AI Chat', subtitle: 'WhatsApp verify', icon: MessageSquare },
    { key: 'decision', title: decisionLabel, subtitle: 'Decision gate', icon: PackageCheck },
    { key: 'courier', title: 'Courier', subtitle: 'Dispatch queue', icon: Truck },
  ];

  const orderIndex = nodes.findIndex((n) => n.key === activeNode);

  return (
    <div className="glass-panel rounded-xl p-4 sm:p-5" aria-label="Order verification workflow">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-400">Live workflow pipeline</p>
        <p className="text-xs text-slate-500">
          Current stage: <span className="font-medium text-slate-200">{nodes[orderIndex]?.title}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-5 sm:gap-1.5">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          const isCurrent = node.key === activeNode;
          const isCompleted = completedNodes.includes(node.key) || index < orderIndex;
          const isHeldGate = node.key === 'decision' && (status === 'Held' || status === 'Cancelled');
          const isBlockedCourier = node.key === 'courier' && (status === 'Held' || status === 'Cancelled');

          let cardClass = 'border-white/[0.07] bg-white/[0.02] text-slate-400';
          let iconClass = 'bg-slate-800/80 text-slate-400';

          if (isCurrent) {
            if (isHeldGate) {
              cardClass = 'border-amber-400/50 bg-amber-500/10 text-amber-100';
              iconClass = 'bg-amber-500/20 text-amber-300';
            } else {
              cardClass = 'border-emerald-400/50 bg-emerald-500/10 text-white';
              iconClass = 'bg-emerald-500/20 text-emerald-300';
            }
          } else if (isCompleted && !isBlockedCourier) {
            cardClass = 'border-emerald-500/25 bg-emerald-500/[0.04] text-slate-200';
            iconClass = 'bg-emerald-500/15 text-emerald-300';
          } else if (isBlockedCourier) {
            cardClass = 'border-white/[0.05] bg-white/[0.015] text-slate-500 opacity-60';
            iconClass = 'bg-slate-900 text-slate-500';
          }

          return (
            <div key={node.key} className="relative flex items-center">
              <div
                className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors duration-200 sm:flex-col sm:items-start sm:gap-2 ${cardClass}`}
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${iconClass}`}>
                  {isCompleted && !isCurrent && !isBlockedCourier ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-tight">{node.title}</p>
                  <p className="truncate text-[11px] text-slate-400">{node.subtitle}</p>
                </div>
              </div>
              {index < nodes.length - 1 && (
                <ChevronRight
                  className="mx-0.5 hidden h-4 w-4 shrink-0 text-slate-600 sm:block"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
