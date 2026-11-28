import { paymentClient } from "./client";
import type { Checkout, VerifyPaymentPayload } from "../types/api";

export const paymentService = {
  checkout: (bookingId: string) => paymentClient.get<Checkout>(`/api/payments/bookings/${bookingId}`),
  verify: (payload: VerifyPaymentPayload) => paymentClient.post<Checkout>("/api/payments/verify", payload),
};
