"use client";
import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";

/** Calls the admin API with the signed-in admin's token. */
export function useAdmin() {
  const { data } = useSession();
  const token = data?.accessToken;
  const call = useCallback(<T,>(path: string, init: RequestInit = {}) => api<T>(path, { ...init, token }), [token]);
  const upload = useCallback(async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/backend/admin/uploads", { method: "POST", body: fd, headers: token ? { Authorization: `Bearer ${token}` } : {} });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new Error(Array.isArray(body?.message) ? body.message.join(", ") : body?.message ?? "Upload failed");
    return body.url as string;
  }, [token]);
  return { call, upload, ready: !!token };
}
