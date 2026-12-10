export type StorageProviderName = 'supabase' | 'database' | 's3' | 'r2' | 'vercel-blob';

export interface PutMediaInput {
  key: string;
  body: Buffer;
  contentType: string;
  cacheControl?: string;
}

export interface PutMediaResult {
  provider: StorageProviderName;
  storageKey: string;
  publicUrl: string;
}

export interface StoredMediaObject {
  body: Buffer;
  contentType: string;
}

export interface MediaStorageProvider {
  readonly name: StorageProviderName;
  isConfigured(): boolean;
  putObject(input: PutMediaInput): Promise<PutMediaResult>;
  getObject(storageKey: string): Promise<StoredMediaObject | null>;
  deleteObject(storageKey: string): Promise<void>;
}
