"use client";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { CartProvider } from "./CartProvider";
import { ReactQueryProvider } from "./ReactQueryProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ReactQueryProvider>
        <CartProvider>
          {children}
          <Toaster position="bottom-center" toastOptions={{ style: { borderRadius: 2, background: "#14130f", color: "#f3efe7", border: "none" } }} />
        </CartProvider>
      </ReactQueryProvider>
    </SessionProvider>
  );
}
