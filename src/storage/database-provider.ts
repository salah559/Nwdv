import { eq } from 'drizzle-orm';
import { getDb } from '../db/index.ts';
import { mediaAssets } from '../db/schema.ts';
import type { MediaStorageProvider, PutMediaInput, PutMediaResult, StoredMediaObject } from './types.ts';

/**
 * PostgreSQL BYTEA storage provider.
 * Works identically on both Express and Vercel Serverless with zero ephemeral disk usage.
 */
export class DatabaseMediaStorageProvider implements MediaStorageProvider {
  readonly name = 'database' as const;

  isConfigured(): boolean {
    return true;
  }

  async putObject(input: PutMediaInput): Promise<PutMediaResult> {
    return {
      provider: 'database',
      storageKey: input.key,
      publicUrl: `/api/media/${encodeURIComponent(input.key)}`
    };
  }

  async getObject(storageKey: string): Promise<StoredMediaObject | null> {
    const db = await getDb();
    const rows = await db
      .select({
        binaryData: mediaAssets.binaryData,
        mimeType: mediaAssets.mimeType
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.storageKey, storageKey))
      .limit(1);

    if (!rows.length || !rows[0].binaryData) return null;
    return {
      body: rows[0].binaryData,
      contentType: rows[0].mimeType
    };
  }

  async deleteObject(_storageKey: string): Promise<void> {
    // Row deletion in media_assets removes the stored binary payload atomically.
  }
}
