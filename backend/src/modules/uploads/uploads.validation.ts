import { z } from 'zod';
import { ApiError } from '../../utils/ApiError.js';

export const uploadSchema = z.strictObject({
  name: z.string().trim().min(1).max(200),
  type: z.enum(['image/jpeg', 'image/png', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  purpose: z.enum(['photo', 'qualification', 'verification', 'application', 'reference']),
  content: z.string().min(4).max(14_000_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
});
export function validateFile(input: z.infer<typeof uploadSchema>) {
  const bytes = Buffer.from(input.content, 'base64');
  const max = (input.purpose === 'photo' ? 4 : 10) * 1024 * 1024;
  if (!bytes.length || bytes.length > max) throw new ApiError(400, 'File exceeds the allowed size');
  const valid = input.type === 'application/pdf' ? bytes.subarray(0, 5).toString() === '%PDF-'
    : input.type === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    : input.type === 'image/jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    : bytes.subarray(0, 4).toString('ascii') === 'PK\u0003\u0004' &&
      bytes.includes(Buffer.from('[Content_Types].xml')) && bytes.includes(Buffer.from('word/document.xml'));
  if (!valid || (input.purpose === 'photo' && input.type !== 'image/jpeg' && input.type !== 'image/png'))
    throw new ApiError(400, 'Choose a valid JPG, PNG, PDF or DOCX file');
  return bytes;
}
