// /api/stilist ucunu Vite'ın geliştirme ve önizleme sunucularına bağlar.
// Üretimde bu uç yok; orada Supabase Edge Function kullanılacak.

import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';
import { parseStylistRequest, streamStylistReply, stylistErrorMessage } from './stylist.ts';

const MAX_BODY_BYTES = 200_000;

async function readJson(req: IncomingMessage): Promise<unknown> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new Error('too_large');
    }
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function sendError(res: ServerResponse, status: number, message: string) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: message }));
}

const handler: Connect.NextHandleFunction = async (req, res) => {
  if (req.method !== 'POST') {
    sendError(res, 405, 'Yalnızca POST kabul edilir.');
    return;
  }

  let request;
  try {
    request = parseStylistRequest(await readJson(req));
  } catch (error) {
    const { status, message } = stylistErrorMessage(error);
    sendError(res, status === 500 ? 400 : status, status === 500 ? 'Geçersiz istek.' : message);
    return;
  }

  const reply = streamStylistReply(request);
  let started = false;
  try {
    for await (const text of reply) {
      if (!started) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        started = true;
      }
      res.write(text);
    }
    if (!started) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end();
  } catch (error) {
    console.error('[stilist]', error);
    const { status, message } = stylistErrorMessage(error);
    if (started) {
      res.end(`\n\n(${message})`);
    } else {
      sendError(res, status, message);
    }
  }
};

export function stylistApi(): Plugin {
  return {
    name: 'gardrops-stylist-api',
    configureServer(server) {
      server.middlewares.use('/api/stilist', handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/stilist', handler);
    },
  };
}
