import { DatabaseMediaStorageProvider } from './database-provider.ts';
import { S3CompatibleStorageProvider } from './s3-r2-provider.ts';
import { SupabaseMediaStorageProvider } from './supabase-provider.ts';
import { VercelBlobStorageProvider } from './vercel-blob-provider.ts';
import type { MediaStorageProvider, StorageProviderName } from './types.ts';

export type {
  MediaStorageProvider,
  PutMediaInput,
  PutMediaResult,
  StorageProviderName,
  StoredMediaObject
} from './types.ts';

export function resolveMediaStorageProvider(preferred?: StorageProviderName): MediaStorageProvider {
  const mode = (preferred || process.env['MEDIA_STORAGE_PROVIDER'] || 'auto').trim().toLowerCase();

  if (mode === 'supabase') {
    const sb = new SupabaseMediaStorageProvider();
    if (sb.isConfigured()) return sb;
    return new DatabaseMediaStorageProvider();
  }

  if (mode === 'database') {
    return new DatabaseMediaStorageProvider();
  }

  if (mode === 'r2' || mode === 's3') {
    const s3 = new S3CompatibleStorageProvider(mode === 'r2');
    if (s3.isConfigured()) return s3;
    return new DatabaseMediaStorageProvider();
  }

  if (mode === 'vercel-blob') {
    const blob = new VercelBlobStorageProvider();
    if (blob.isConfigured()) return blob;
    return new DatabaseMediaStorageProvider();
  }

  // Auto-resolution priority: Supabase Storage -> R2/S3 -> Vercel Blob -> PostgreSQL BYTEA fallback
  const supabase = new SupabaseMediaStorageProvider();
  if (supabase.isConfigured()) return supabase;

  const r2OrS3 = new S3CompatibleStorageProvider(Boolean(process.env['R2_ACCOUNT_ID']));
  if (r2OrS3.isConfigured()) return r2OrS3;

  const vercelBlob = new VercelBlobStorageProvider();
  if (vercelBlob.isConfigured()) return vercelBlob;

  return new DatabaseMediaStorageProvider();
}

export function getMediaStorageByName(name: string): MediaStorageProvider {
  if (name === 'supabase') {
    const sb = new SupabaseMediaStorageProvider();
    if (sb.isConfigured()) return sb;
  }
  if (name === 'r2' || name === 's3') {
    const s3 = new S3CompatibleStorageProvider(name === 'r2');
    if (s3.isConfigured()) return s3;
  }
  if (name === 'vercel-blob') {
    const blob = new VercelBlobStorageProvider();
    if (blob.isConfigured()) return blob;
  }
  return new DatabaseMediaStorageProvider();
}
