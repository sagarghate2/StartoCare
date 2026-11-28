export type Role = "FAMILY" | "COMPANION" | "ADMIN";
export type VerificationStatus = "NOT_APPLICABLE" | "PENDING" | "VERIFIED" | "REJECTED";
export type BookingStatus =
  | "AWAITING_PAYMENT"
  | "PENDING"
  | "CONFIRMED"
  | "DECLINED"
  | "COMPANION_ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";
export type TravelPlan = "PLAN_1" | "PLAN_2" | "PLAN_3";
export type TravelQuoteStatus = "PENDING" | "QUOTED" | "CONFIRMED";
export type PaymentStatus = "ORDER_CREATED" | "PAID";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  role: Role;
  companionVerificationStatus: VerificationStatus;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Companion {
  id: string;
  fullName: string;
  service: string;
  distanceKm: number;
}

export interface CompanionApplication {
  id: string;
  fullName: string;
  serviceLocationAddress: string;
  latitude: number | null;
  longitude: number | null;
  verificationStatus: VerificationStatus;
}

export interface DurationPrice {
  durationMinutes: number;
  serviceAmount: number;
  active: boolean;
}

export interface TravelLeg {
  leg: string;
  from: string;
  to: string;
  distanceMeters: number;
  distanceKm: number;
  baseFare: number;
  distanceCharge: number;
  totalFare: number;
}

export interface BookingEstimate {
  companionId: string;
  durationMinutes: number;
  travelPlan: TravelPlan;
  serviceAmount: number;
  travelAmount: number;
  totalAmount: number;
  travelQuoteStatus: TravelQuoteStatus;
  travelLegs: TravelLeg[];
}

export interface Booking {
  id: string;
  bookingReference: string;
  familyUserId: string;
  companionId: string;
  durationMinutes: number;
  travelPlan: TravelPlan;
  patientName: string;
  hospitalName: string;
  hospitalAddress: string;
  patientHomeAddress: string | null;
  appointmentDate: string;
  appointmentTime: string;
  serviceAmount: number;
  travelAmount: number;
  totalAmount: number;
  travelQuoteStatus: TravelQuoteStatus;
  bookingStatus: BookingStatus;
  travelLegs: TravelLeg[];
  createdAt: string;
  updatedAt: string;
}

export interface PageResult<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface TravelPricingConfig {
  configured: boolean;
  baseFarePerLeg: number | null;
  ratePerKm: number | null;
  currency: string;
}

export interface Checkout {
  bookingId: string;
  razorpayKeyId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  paymentStatus: PaymentStatus;
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
