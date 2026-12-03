import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

const API = `${process.env.API_URL ?? "http://localhost:4000"}/api`;

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/ar/login" },
  providers: [
    Credentials({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        if (!creds?.email || !creds.password) return null;
        const res = await fetch(`${API}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: creds.email, password: creds.password }),
        });
        if (!res.ok) return null;
        const { accessToken, user } = await res.json();
        return { id: user.id, email: user.email, name: user.name, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.accessToken = user.accessToken; token.role = user.role; token.uid = user.id; }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = { ...session.user, id: token.uid as string, role: token.role as string };
      return session;
    },
  },
};
