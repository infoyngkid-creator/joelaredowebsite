import type { APIRoute } from 'astro';
import { site } from '../data/site';

// Solange site.launchReady false ist, wird die Seite für Suchmaschinen gesperrt.
export const GET: APIRoute = () =>
  new Response(site.launchReady ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
