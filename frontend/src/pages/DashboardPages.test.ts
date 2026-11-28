import { describe, expect, it } from "vitest";
import { bookingSchema } from "../features/bookings/validation";

const validBooking = {
  companionId: "123e4567-e89b-12d3-a456-426614174000",
  durationMinutes: 60,
  travelPlan: "PLAN_2",
  hospitalName: "City Hospital",
  hospitalAddress: "1 Health Road",
  patientName: "Sam Patient",
  appointmentDate: "2099-12-01",
  appointmentTime: "10:30",
  patientHomeAddress: "",
  patientContactNumber: "",
  patientAge: undefined,
};

describe("booking request validation", () => {
  it("allows the hospital-only travel plan without a patient home address", () => {
    expect(bookingSchema.safeParse(validBooking).success).toBe(true);
  });

  it.each(["PLAN_1", "PLAN_3"])("requires a patient home address for %s", (travelPlan) => {
    const result = bookingSchema.safeParse({ ...validBooking, travelPlan });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.some((issue) => issue.path[0] === "patientHomeAddress")).toBe(true);
  });

  it("does not turn a blank optional patient age into zero", () => {
    const result = bookingSchema.safeParse({ ...validBooking, patientAge: "" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.patientAge).toBeUndefined();
  });
});
