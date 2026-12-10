import crypto from 'node:crypto';
import type {
  MediaStorageProvider,
  PutMediaInput,
  PutMediaResult,
  StorageProviderName,
  StoredMediaObject
} from './types.ts';

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function encodeS3Key(key: string): string {
  return key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

/**
 * Dependency-free AWS Signature V4 S3 / Cloudflare R2 Storage Provider.
 * Compatible with AWS S3, Cloudflare R2 (via R2_ACCOUNT_ID or S3_ENDPOINT), MinIO, and Backblaze B2.
 */
export class S3CompatibleStorageProvider implements MediaStorageProvider {
  readonly name: StorageProviderName;
  private readonly endpoint: string;
  private readonly bucket: string;
  private readonly region: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly publicBaseUrl: string;

  constructor(preferR2 = false) {
    const r2AccountId = (process.env['R2_ACCOUNT_ID'] || '').trim();
    const explicitEndpoint = (process.env['S3_ENDPOINT'] || '').trim().replace(/\/+$/, '');
    const isR2 = preferR2 || Boolean(r2AccountId) || explicitEndpoint.includes('.r2.cloudflarestorage.com');

    this.name = isR2 ? 'r2' : 's3';
    this.bucket = (process.env['S3_BUCKET'] || process.env['R2_BUCKET'] || '').trim();
    this.region = (process.env['S3_REGION'] || (isR2 ? 'auto' : 'us-east-1')).trim();
    this.accessKeyId = (process.env['S3_ACCESS_KEY_ID'] || process.env['R2_ACCESS_KEY_ID'] || '').trim();
    this.secretAccessKey = (
      process.env['S3_SECRET_ACCESS_KEY'] ||
      process.env['R2_SECRET_ACCESS_KEY'] ||
      ''
    ).trim();

    if (explicitEndpoint) {
      this.endpoint = explicitEndpoint;
    } else if (r2AccountId) {
      this.endpoint = `https://${r2AccountId}.r2.cloudflarestorage.com`;
    } else if (this.bucket) {
      this.endpoint = `https://s3.${this.region}.amazonaws.com`;
    } else {
      this.endpoint = '';
    }

    this.publicBaseUrl = (
      process.env['R2_PUBLIC_BASE_URL'] ||
      process.env['S3_PUBLIC_BASE_URL'] ||
      ''
    )
      .trim()
      .replace(/\/+$/, '');
  }

  isConfigured(): boolean {
    return Boolean(this.endpoint && this.bucket && this.accessKeyId && this.secretAccessKey);
  }

  private buildObjectUrl(storageKey: string): URL {
    const cleanKey = encodeS3Key(storageKey.replace(/^\/+/, ''));
    return new URL(`${this.endpoint}/${encodeURIComponent(this.bucket)}/${cleanKey}`);
  }

  private signHeaders(method: string, url: URL, payloadHash: string, extraHeaders: Record<string, string> = {}) {
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);

    const headers: Record<string, string> = {
      host: url.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      ...extraHeaders
    };

    const sortedKeys = Object.keys(headers)
      .map((k) => k.toLowerCase())
      .sort();

    const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k].trim()}\n`).join('');
    const signedHeaders = sortedKeys.join(';');

    const canonicalRequest = [
      method.toUpperCase(),
      url.pathname,
      url.search ? url.search.slice(1) : '',
      canonicalHeaders,
      signedHeaders,
      payloadHash
    ].join('\n');

    const scope = `${dateStamp}/${this.region}/s3/aws4_request`;
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n');

    const kDate = hmacSha256(`AWS4${this.secretAccessKey}`, dateStamp);
    const kRegion = hmacSha256(kDate, this.region);
    const kService = hmacSha256(kRegion, 's3');
    const kSigning = hmacSha256(kService, 'aws4_request');
    const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

    return {
      ...headers,
      Authorization: `AWS4-HMAC-SHA256 Credential=${this.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
    };
  }

  async putObject(input: PutMediaInput): Promise<PutMediaResult> {
    if (!this.isConfigured()) {
      throw new Error('S3/R2 storage provider is not configured.');
    }

    const url = this.buildObjectUrl(input.key);
    const payloadHash = sha256Hex(input.body);
    const headers = this.signHeaders('PUT', url, payloadHash, {
      'content-type': input.contentType,
      'cache-control': input.cacheControl || 'public, max-age=31536000, immutable'
    });

    const resp = await fetch(url, {
      method: 'PUT',
      headers,
      body: new Uint8Array(input.body),
      signal: AbortSignal.timeout(15000)
    });

    if (!resp.ok) {
      throw new Error(`Object storage upload failed (${resp.status}).`);
    }

    const publicUrl = this.publicBaseUrl
      ? `${this.publicBaseUrl}/${encodeS3Key(input.key.replace(/^\/+/, ''))}`
      : `/api/media/${encodeURIComponent(input.key)}`;

    return {
      provider: this.name,
      storageKey: input.key,
      publicUrl
    };
  }

  async getObject(storageKey: string): Promise<StoredMediaObject | null> {
    if (!this.isConfigured()) return null;
    const url = this.buildObjectUrl(storageKey);
    const payloadHash = sha256Hex('');
    const headers = this.signHeaders('GET', url, payloadHash);

    const resp = await fetch(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(15000)
    });

    if (resp.status === 404) return null;
    if (!resp.ok) {
      throw new Error(`Object storage read failed (${resp.status}).`);
    }

    const buf = Buffer.from(await resp.arrayBuffer());
    return {
      body: buf,
      contentType: resp.headers.get('content-type') || 'application/octet-stream'
    };
  }

  async deleteObject(storageKey: string): Promise<void> {
    if (!this.isConfigured()) return;
    const url = this.buildObjectUrl(storageKey);
    const payloadHash = sha256Hex('');
    const headers = this.signHeaders('DELETE', url, payloadHash);

    const resp = await fetch(url, {
      method: 'DELETE',
      headers,
      signal: AbortSignal.timeout(15000)
    });

    if (!resp.ok && resp.status !== 404) {
      throw new Error(`Object storage delete failed (${resp.status}).`);
    }
  }
}
