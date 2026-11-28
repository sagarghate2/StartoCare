import { z } from "zod";

export const bookingSchema = z.object({
  companionId: z.string().uuid("Choose a companion from search results"),
  durationMinutes: z.coerce.number().int().positive("Choose a service duration"),
  travelPlan: z.enum(["PLAN_1", "PLAN_2", "PLAN_3"]),
  hospitalName: z.string().trim().min(1, "Enter the hospital name"),
  hospitalAddress: z.string().trim().min(1, "Enter the hospital address"),
  patientName: z.string().trim().min(1, "Enter the patient name"),
  appointmentDate: z.string().min(1, "Choose an appointment date"),
  appointmentTime: z.string().min(1, "Choose an appointment time"),
  patientHomeAddress: z.string().optional(),
  patientContactNumber: z.string().optional(),
  patientAge: z.preprocess((value) => value === "" || value === undefined ? undefined : Number(value), z.number().int().positive().optional()),
}).superRefine((value, context) => {
  if (["PLAN_1", "PLAN_3"].includes(value.travelPlan) && !value.patientHomeAddress?.trim()) {
    context.addIssue({ code: "custom", path: ["patientHomeAddress"], message: "Required for this travel plan" });
  }
  if (value.appointmentDate && value.appointmentDate < new Date().toISOString().slice(0, 10)) {
    context.addIssue({ code: "custom", path: ["appointmentDate"], message: "Appointment date cannot be in the past" });
  }
});

export type BookingInput = z.input<typeof bookingSchema>;
export type BookingForm = z.output<typeof bookingSchema>;
