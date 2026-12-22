import { SEED_ORDERS } from '../data/seedOrders';
import { normalizePhone } from './riskEngine';
import type { OrderRecord, OrderStatus } from '../types/order';

const STORAGE_KEY = 'cod_shield_orders_v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadOrders(): OrderRecord[] {
  if (!isBrowser()) return [...SEED_ORDERS];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ORDERS));
      return [...SEED_ORDERS];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ORDERS));
      return [...SEED_ORDERS];
    }
    return parsed as OrderRecord[];
  } catch {
    return [...SEED_ORDERS];
  }
}

export function persistOrders(orders: OrderRecord[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function upsertOrder(order: OrderRecord): OrderRecord[] {
  const existing = loadOrders();
  const idx = existing.findIndex((item) => item.id === order.id);
  const next =
    idx >= 0
      ? existing.map((item) => (item.id === order.id ? order : item))
      : [order, ...existing];
  persistOrders(next);
  return next;
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): OrderRecord[] {
  const existing = loadOrders();
  const now = new Date().toISOString();
  const next = existing.map((order) => {
    if (order.id !== orderId) return order;
    return {
      ...order,
      status,
      courierReady: status === 'Confirmed',
      aiConfirmed: status === 'Confirmed' ? true : order.aiConfirmed,
      updatedAt: now,
    };
  });
  persistOrders(next);
  return next;
}

export function resetDemoData(): OrderRecord[] {
  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ORDERS));
  }
  return [...SEED_ORDERS];
}

export function findOrderById(orderId: string): OrderRecord | undefined {
  const clean = orderId.trim().toUpperCase();
  if (!clean) return undefined;
  return loadOrders().find((order) => order.id.toUpperCase() === clean);
}

export function getCustomerHistory(phone: string, excludeOrderId?: string): OrderRecord[] {
  const norm = normalizePhone(phone);
  if (!norm) return [];
  return loadOrders().filter(
    (order) => order.normalizedPhone === norm && (!excludeOrderId || order.id !== excludeOrderId)
  );
}

export function generateOrderId(existingOrders: OrderRecord[]): string {
  const used = new Set(existingOrders.map((o) => o.id));
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const num = Math.floor(4200 + Math.random() * 5700);
    const id = `CS-${num}`;
    if (!used.has(id)) return id;
  }
  return `CS-${Date.now().toString().slice(-4)}`;
}

export function exportOrdersToCsv(orders: OrderRecord[]): void {
  const headers = [
    'Order ID',
    'Customer',
    'Phone',
    'City',
    'Address',
    'Product',
    'Amount PKR',
    'Risk Score',
    'Status',
    'Courier Ready',
  ];

  const escapeCsv = (value: string | number | boolean) => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = orders.map((o) =>
    [
      o.id,
      o.customerName,
      o.phone,
      o.city,
      o.address,
      o.product,
      o.amount,
      o.riskScore,
      o.status,
      o.courierReady ? 'Yes' : 'No',
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cod-shield-courier-ready-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
