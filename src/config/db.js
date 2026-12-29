import { createClient } from '@libsql/client/web';

export const db = createClient({
  url: process.env.EXPO_PUBLIC_TURSO_URL,
  authToken: process.env.EXPO_PUBLIC_TURSO_TOKEN,
});