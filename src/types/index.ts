export type AuthRole = 'customer' | 'worker';

export interface Worker {
  id: string;
  name: string;
  avatar: string;
  email: string;
  category: string;
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  experience: number;
  location: string;
  bio: string;
  skills: string[];
  available: boolean;
  completedJobs: number;
  responseTime: string;
  phone: string;
  languages: string[];
  verified: boolean;
  featured: boolean;
}

export interface Customer {
  id: string;
  name: string;
  avatar: string;
  email: string;
  phone: string;
  address?: string;
  registeredAt?: string;
  password?: string;
}

export interface AuthUser {
  role: AuthRole;
  id: string;
  name: string;
  avatar: string;
  email: string;
  phone: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
  workerCount: number;
  color: string;
}

export interface ServiceRequest {
  customerName: string;
  phone: string;
  email: string;
  category: string;
  description: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  urgency: 'low' | 'medium' | 'high';
  budget: string;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  avatar: string;
}

export interface DashboardStats {
  totalBookings: number;
  completedJobs: number;
  pendingRequests: number;
  earnings: number;
  rating: number;
}

export type PaymentMode = 'cash' | 'upi' | 'card';
export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface UPIMetadata {
  transactionId: string;
  upiId?: string;
  paymentNote?: string;
}

export interface CardMetadata {
  cardHolderName: string;
  last4Digits: string;
  cardBrand: 'Visa' | 'Mastercard' | 'RuPay' | 'American Express' | 'Other';
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  workerId: string;
  workerName: string;
  amount: number;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  paymentDate: string;
  transactionId?: string;
  upiMetadata?: UPIMetadata;
  cardMetadata?: CardMetadata;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  workerId: string;
  workerName: string;
  workerAvatar: string;
  category: string;
  date: string;
  time: string;
  status:
    | 'pending'
    | 'confirmed'
    | 'in_progress'
    | 'completed_pending_payment'
    | 'completed'
    | 'cancelled';
  amount: number;
  address: string;
  note?: string;
  customerReview?: Review;
  lastUpdate?: string;
  paymentRecord?: PaymentRecord;
  acceptedAt?: string;
  acceptedBy?: string;
}
