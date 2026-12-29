import { createClient } from '@libsql/client/web';

export const db = createClient({
  url: 'urlturso',
  authToken: 'tursokey',
});