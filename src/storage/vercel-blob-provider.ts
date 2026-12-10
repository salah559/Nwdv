import type { MediaStorageProvider, PutMediaInput, PutMediaResult, StoredMediaObject } from './types.ts';

/**
 * Vercel Blob REST storage provider (zero extra SDK dependency).
 * Activated when BLOB_READ_WRITE_TOKEN is configured.
 */
export class VercelBlobStorageProvider implements MediaStorageProvider {
  readonly name = 'vercel-blob' as const;
  private readonly token: string;
  private readonly apiBase = 'https://blob.vercel-storage.com';

  constructor() {
    this.token = (process.env['BLOB_READ_WRITE_TOKEN'] || '').trim();
  }

  isConfigured(): boolean {
    return Boolean(this.token);
  }

  async putObject(input: PutMediaInput): Promise<PutMediaResult> {
    if (!this.isConfigured()) {
      throw new Error('Vercel Blob storage is not configured.');
    }

    const cleanKey = input.key.replace(/^\/+/, '');
    const resp = await fetch(`${this.apiBase}/${cleanKey}`, {
      method: 'PUT',
      headers: {
        authorization: `Bearer ${this.token}`,
        'x-api-version': '7',
        'content-type': input.contentType,
        'x-content-type': input.contentType,
        'x-cache-control-max-age': '31536000'
      },
      body: new Uint8Array(input.body),
      signal: AbortSignal.timeout(15000)
    });

    if (!resp.ok) {
      throw new Error(`Vercel Blob upload failed (${resp.status}).`);
    }

    const data = (await resp.json()) as { url?: string; pathname?: string };
    return {
      provider: 'vercel-blob',
      storageKey: data.url || cleanKey,
      publicUrl: data.url || `/api/media/${encodeURIComponent(cleanKey)}`
    };
  }

  async getObject(storageKey: string): Promise<StoredMediaObject | null> {
    if (!storageKey.startsWith('https://')) return null;
    const resp = await fetch(storageKey, { signal: AbortSignal.timeout(15000) });
    if (resp.status === 404) return null;
    if (!resp.ok) return null;

    return {
      body: Buffer.from(await resp.arrayBuffer()),
      contentType: resp.headers.get('content-type') || 'application/octet-stream'
    };
  }

  async deleteObject(storageKey: string): Promise<void> {
    if (!this.isConfigured() || !storageKey.startsWith('https://')) return;
    await fetch(`${this.apiBase}/delete`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.token}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({ urls: [storageKey] }),
      signal: AbortSignal.timeout(15000)
    });
  }
}
