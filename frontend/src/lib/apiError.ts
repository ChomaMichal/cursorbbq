import { isAxiosError } from "axios";

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const body = error.response?.data as { error?: string; message?: string };
    return body?.error ?? body?.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
