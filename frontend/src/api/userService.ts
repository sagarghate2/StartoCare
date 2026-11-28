import { userClient } from "./client";
import type { AuthResponse, Companion, CompanionApplication, User } from "../types/api";

export const userService = {
  sendOtp: (email: string) => userClient.post<void>("/api/auth/send-otp", { email }),
  register: (data: { fullName: string; email: string; phoneNumber: string; password: string; otp: string; role: "FAMILY" | "COMPANION" }) =>
    userClient.post<AuthResponse>("/api/auth/register", data),
  login: (email: string, password: string) =>
    userClient.post<AuthResponse>("/api/auth/login", { email, password }),
  me: () => userClient.get<User>("/api/users/me"),
  updateProfile: (data: { fullName: string; phoneNumber?: string }) =>
    userClient.patch<User>("/api/users/me", data),
  changePassword: (currentPassword: string, newPassword: string) =>
    userClient.post<void>("/api/auth/change-password", { currentPassword, newPassword }),
  applyCompanion: (data: { serviceLocationAddress: string; latitude: number; longitude: number }) =>
    userClient.put<CompanionApplication>("/api/users/me/companion-profile", data),
  updateCompanionLocation: (data: { serviceLocationAddress: string; latitude: number; longitude: number }) =>
    userClient.put<CompanionApplication>("/api/users/me/companion-location", data),
  searchCompanions: (latitude: number, longitude: number) =>
    userClient.get<Companion[]>("/api/companions/search", { params: { latitude, longitude } }),
  pendingCompanions: () => userClient.get<CompanionApplication[]>("/api/admin/companions/pending"),
  verifyCompanion: (id: string, status: "VERIFIED" | "REJECTED") =>
    userClient.patch<CompanionApplication>(`/api/admin/companions/${id}/verification`, { status }),
};
