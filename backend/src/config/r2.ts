import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { env } from './env.js';

const bucket = env.R2_BUCKET;
const client = env.R2_ENDPOINT && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY
  ? new S3Client({
      endpoint: env.R2_ENDPOINT,
      region: 'auto',
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    })
  : undefined;

export const r2 = client && bucket ? {
  async put(key: string, bytes: Buffer, type: string) {
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: type }));
  },
  async read(key: string) {
    const { Body } = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!Body) throw new Error('R2 returned an empty response body');
    return Buffer.from(await Body.transformToByteArray());
  },
  async delete(key: string) {
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  },
} : undefined;
