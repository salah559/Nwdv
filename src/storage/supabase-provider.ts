import { getServerEnvConfig } from '../config/env.ts';
import { createSupabaseAdminClient } from '../lib/supabase.ts';
import type {
  MediaStorageProvider,
  PutMediaInput,
  PutMediaResult,
  StoredMediaObject
} from './types.ts';

/**
 * Primary Cloud Media Storage Provider powered by Supabase Storage.
 * Uses SUPABASE_SERVICE_ROLE_KEY strictly on the server.
 */
export class SupabaseMediaStorageProvider implements MediaStorageProvider {
  readonly name = 'supabase' as const;
  private readonly bucket: string;

  constructor(bucketName?: string) {
    this.bucket = (bucketName || getServerEnvConfig().supabaseStorageBucket || 'novaweb-media').trim();
  }

  isConfigured(): boolean {
    const cfg = getServerEnvConfig();
    return Boolean(cfg.supabaseUrl && cfg.supabaseServiceRoleKey && this.bucket);
  }

  async putObject(input: PutMediaInput): Promise<PutMediaResult> {
    if (!this.isConfigured()) {
      throw new Error('Supabase Storage provider is not configured.');
    }

    const cleanKey = input.key.replace(/^\/+/, '');
    const client = createSupabaseAdminClient();
    const { error } = await client.storage.from(this.bucket).upload(cleanKey, input.body, {
      contentType: input.contentType,
      cacheControl: input.cacheControl || '31536000',
      upsert: true
    });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    const { data: urlData } = client.storage.from(this.bucket).getPublicUrl(cleanKey);

    return {
      provider: 'supabase',
      storageKey: cleanKey,
      publicUrl: urlData?.publicUrl || `/api/media/${encodeURIComponent(cleanKey)}`
    };
  }

  async getObject(storageKey: string): Promise<StoredMediaObject | null> {
    if (!this.isConfigured()) return null;
    const cleanKey = storageKey.replace(/^\/+/, '');
    const client = createSupabaseAdminClient();
    const { data, error } = await client.storage.from(this.bucket).download(cleanKey);

    if (error || !data) {
      return null;
    }

    const arrayBuffer = await data.arrayBuffer();
    return {
      body: Buffer.from(arrayBuffer),
      contentType: data.type || 'application/octet-stream'
    };
  }

  async deleteObject(storageKey: string): Promise<void> {
    if (!this.isConfigured()) return;
    const cleanKey = storageKey.replace(/^\/+/, '');
    const client = createSupabaseAdminClient();
    const { error } = await client.storage.from(this.bucket).remove([cleanKey]);
    if (error) {
      throw new Error(`Supabase Storage delete failed: ${error.message}`);
    }
  }
}
