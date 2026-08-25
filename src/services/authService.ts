/**
 * Authentication Service
 * Mock service providing user login and session capabilities.
 * 
 * MEMBER 6 BACKEND INTEGRATION NOTE:
 * Replace mock implementation with actual POST /api/v1/auth/login request.
 */

import { delay } from "./api";
import { LoginCredentials, LoginResponse } from "@/types";

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  await delay(200);

  // Mock successful login response returning static inspector user
  return {
    success: true,
    user: {
      id: "insp-1024",
      name: "Inspector Sarah Jenkins",
      email: credentials.email || "inspector@agency.gov",
      role: "Senior Legal Metrology Inspector",
      agency: "Legal Metrology Authority",
    },
    token: "mock-jwt-token-1024",
    message: "Login successful",
  };
}
