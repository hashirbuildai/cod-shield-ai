export type OrderStatus = 'Confirmed' | 'Pending' | 'Held' | 'Returned' | 'Cancelled';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface RiskFactor {
  id: string;
  label: string;
  points: number;
  detail: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'customer' | 'system';
  text: string;
  timestamp: string;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  normalizedPhone: string;
  address: string;
  city: string;
  product: string;
  amount: number;
  riskScore: number;
  riskLevel: RiskLevel;
  riskFactors: RiskFactor[];
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  courierReady: boolean;
  aiConfirmed: boolean;
  chatLog: ChatMessage[];
  notes?: string;
  source?: 'Seed' | 'Live Demo';
}

export interface OrderFormInput {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  product: string;
  amount: number;
}

export type WorkflowNodeKey = 'order' | 'risk' | 'chat' | 'decision' | 'courier';
