import type { StaffRole } from "@/features/enums/types";
// API contracts mirrored from the production-management backend DTOs.


export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  staffId: number;
  fullName: string;
  email: string;
  role: StaffRole;
}

export interface StaffRegistrationRequest {
  fullName: string;
  email: string;
  role: StaffRole;
  birthMonth?: number;
  birthDay?: number;
}

export interface StaffProfileResponse {
  staffId: number;
  fullName: string;
  email: string;
  role: StaffRole;
  active: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}
