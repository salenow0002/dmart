import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getSessionId() {
  if (typeof window === "undefined") return "server-session";
  let id = localStorage.getItem("ecom_session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("ecom_session_id", id);
  }
  return id;
}

export function getAuthHeaders() {
  return {
    "X-Session-Id": getSessionId(),
    "Content-Type": "application/json",
  };
}

export function vibrate(pattern: number | number[] = 40) {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
