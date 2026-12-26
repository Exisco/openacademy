/**
 * Sends the videos in public/videos/ in the pieces that a browser asks for. Cloudflare's file server always sends the whole
 * file, but iPhones and Safari refuse to play a video from a server that does, and nobody could jump ahead.
 */

/** The first and last byte asked for, 'whole' if we should send it all, or null if the file has no such piece. */
export function pieceOf(range: string | null, size: number): { from: number; to: number } | 'whole' | null {
  const [, start, end] = range?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  // Several pieces at once, or something else we don't know: the standard lets us send it all.
  if (!start && !end) return 'whole';
  // "-500" means the last 500 bytes.
  const from = start ? Number(start) : Math.max(0, size - Number(end));
  const to = start && end ? Math.min(Number(end), size - 1) : size - 1;
  if (start && end && Number(end) < from) return 'whole';
  return from < size ? { from, to } : null;
}

export async function sendVideo(request: Request, files: { fetch: typeof fetch }): Promise<Response> {
  const range = request.headers.get('Range');
  const file = await files.fetch(request);
  if (file.status !== 200 || request.method !== 'GET') return file;
  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  // The browser has an older copy of the video, so a piece of this one wouldn't fit it.
  const older = request.headers.get('If-Range');
  if (!range || (older && older !== headers.get('ETag'))) return new Response(file.body, { headers });

  const whole = await file.arrayBuffer();
  const piece = pieceOf(range, whole.byteLength);
  if (piece === 'whole') return new Response(whole, { headers });
  headers.delete('Content-Length');
  if (!piece) {
    headers.set('Content-Range', `bytes */${whole.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${piece.from}-${piece.to}/${whole.byteLength}`);
  return new Response(whole.slice(piece.from, piece.to + 1), { status: 206, headers });
}
