import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Nodemailer from 'next-auth/providers/nodemailer';
import { MongoDBAdapter } from '@auth/mongodb-adapter';
import { getMongoClientLazy, isMongoConfigured } from '@/lib/mongodb';

function buildProviders() {
  const providers = [];
  if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
    providers.push(
      Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
      })
    );
  }
  if (process.env.EMAIL_SERVER) {
    providers.push(
      Nodemailer({
        server: process.env.EMAIL_SERVER,
        from: process.env.EMAIL_FROM || 'noreply@freeqrcode.tools',
      })
    );
  }
  return providers;
}

export function isAuthConfigured(): boolean {
  return isMongoConfigured() && buildProviders().length > 0 && Boolean(process.env.AUTH_SECRET);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...(isMongoConfigured() ? { adapter: MongoDBAdapter(getMongoClientLazy()) } : {}),
  providers: buildProviders(),
  secret: process.env.AUTH_SECRET,
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
    verifyRequest: '/login?verify=1',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.uid === 'string') {
        session.user.id = token.uid;
      }
      return session;
    },
  },
});

export async function getUserId(): Promise<string | null> {
  try {
    const session = await auth();
    return session?.user?.id ?? null;
  } catch {
    return null;
  }
}
