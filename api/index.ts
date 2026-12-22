import { app } from '../src/api/app.js';

/**
 * Vercel Serverless Function entrypoint (Web Standard Fetch handler via Hono).
 * Handles GET /api, POST /api/render, GET /api/themes, /api/layouts, /api/animations, etc.
 */
export const GET = (request: Request) => app.fetch(request);
export const POST = (request: Request) => app.fetch(request);
export const OPTIONS = (request: Request) => app.fetch(request);
export default app;
