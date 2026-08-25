/**
 * LegalCheck - Base API Service Configuration
 * 
 * MEMBER 6 BACKEND INTEGRATION NOTE:
 * Replace mock implementations across service files with real fetch/axios API calls.
 * 
 * Example:
 * export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.legalcheck.gov.in';
 * 
 * export async function fetchClient<T>(endpoint: string, options?: RequestInit): Promise<T> {
 *   const res = await fetch(`${API_BASE_URL}${endpoint}`, {
 *     headers: { 'Content-Type': 'application/json', ...options?.headers },
 *     ...options,
 *   });
 *   if (!res.ok) throw new Error(`API error: ${res.statusText}`);
 *   return res.json();
 * }
 */

// Simulated network latency helper for mock API calls
export const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));
