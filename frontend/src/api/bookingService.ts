import { bookingClient } from "./client";
import type {
  Booking, BookingEstimate, DurationPrice, PageResult, TravelPlan, TravelPricingConfig,
} from "../types/api";

export interface BookingFields {
  companionId: string;
  durationMinutes: number;
  travelPlan: TravelPlan;
  hospitalName: string;
  hospitalAddress: string;
  patientName: string;
  appointmentDate: string;
  appointmentTime: string;
  patientHomeAddress?: string;
  patientContactNumber?: string;
  patientAge?: number;
}

export const bookingService = {
  durations: () => bookingClient.get<DurationPrice[]>("/api/bookings/pricing/durations"),
  estimate: (data: BookingFields) => bookingClient.post<BookingEstimate>("/api/bookings/estimate", data),
  create: (data: BookingFields) => bookingClient.post<Booking>("/api/bookings", data),
  list: (page = 0, size = 20) =>
    bookingClient.get<PageResult<Booking>>("/api/bookings/my-bookings", { params: { page, size } }),
  companionRequests: (page = 0, size = 20) =>
    bookingClient.get<PageResult<Booking>>("/api/bookings/companion-requests", { params: { page, size } }),
  get: (id: string) => bookingClient.get<Booking>(`/api/bookings/${id}`),
  cancel: (id: string) => bookingClient.patch<Booking>(`/api/bookings/${id}/cancel`),
  respond: (id: string, decision: "ACCEPTED" | "DECLINED") =>
    bookingClient.patch<Booking>(`/api/bookings/${id}/companion-response`, { decision }),
  updateStatus: (id: string, status: Booking["bookingStatus"]) =>
    bookingClient.patch<Booking>(`/api/bookings/${id}/status`, { status }),
  updateTravelQuote: (id: string, travelAmount: number, travelQuoteStatus: "PENDING" | "QUOTED" | "CONFIRMED", note?: string) =>
    bookingClient.patch<Booking>(`/api/bookings/${id}/travel-quotation`, { travelAmount, travelQuoteStatus, note }),
  pricing: () => bookingClient.get<TravelPricingConfig>("/api/admin/travel-pricing"),
  savePricing: (baseFarePerLeg: number, ratePerKm: number) =>
    bookingClient.put<TravelPricingConfig>("/api/admin/travel-pricing", { baseFarePerLeg, ratePerKm }),
};
