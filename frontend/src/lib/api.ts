import type { Order, Paged, Product, ShippingRate } from "./types";

const isServer = typeof window === "undefined";
const BASE = isServer ? `${process.env.API_URL ?? "http://localhost:4000"}/api` : "/backend";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, headers, ...rest } = init;
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    ...rest,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const m = body?.message;
    throw new ApiError(res.status, Array.isArray(m) ? m.join(", ") : m || res.statusText);
  }
  return body as T;
}

export const getProducts = (qs = "") => api<Paged<Product>>(`/products${qs ? `?${qs}` : ""}`);
export const getProduct = (slug: string) => api<Product>(`/products/${slug}`);
export const getRates = () => api<ShippingRate[]>(`/shipping/rates`);
export const getMyOrders = (token: string) => api<Paged<Order>>(`/orders?pageSize=50`, { token });
export const getOrder = (id: string, token: string) => api<Order>(`/orders/${id}`, { token });
