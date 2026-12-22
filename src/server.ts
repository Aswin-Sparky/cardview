import { serve } from '@hono/node-server';
import { app } from './api/app.js';

const port = Number(process.env.PORT ?? 3000);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.info(`Cardview 2.0 listening on http://localhost:${info.port}`);
  }
);
