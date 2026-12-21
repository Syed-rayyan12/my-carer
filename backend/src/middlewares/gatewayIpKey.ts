import { createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request } from 'express';
import { ipKeyGenerator } from 'express-rate-limit';
import { env } from '../config/env.js';

const signingSecret = env.GATEWAY_IP_SIGNING_SECRET;

export const gatewayIpKey = signingSecret
  ? (req: Request) => {
      const ip = req.get('x-gateway-client-ip');
      const signature = req.get('x-gateway-ip-signature');
      if (ip && isIP(ip) && signature && /^[0-9a-f]{64}$/.test(signature)) {
        const expected = createHmac('sha256', signingSecret).update(ip).digest();
        if (timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return ipKeyGenerator(ip);
      }
      return ipKeyGenerator(req.ip ?? req.socket.remoteAddress ?? 'unknown');
    }
  : undefined;
