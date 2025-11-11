export interface User {
  id: number;
  name: string;
  email: string;
  credits: number;
  createdAt: string;
  role: 'user' | 'admin';
}

export interface CreditPlan {
  credits: number;
  price: number;
  name: string;
}

export interface PaymentRequest {
  id: number;
  userId: number;
  userName: string; // For admin display
  plan: string;
  amount: number;
  utrCode: string;
  date: string;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}
