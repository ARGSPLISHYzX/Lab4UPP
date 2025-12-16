import * as speakeasy from 'speakeasy';

export function generateSecret(): { secret: string; otpauthUrl: string } {
  const secret = speakeasy.generateSecret({
    name: 'Warehouse App',
    issuer: 'Warehouse Management System',
  });

  return {
    secret: secret.base32,
    otpauthUrl: secret.otpauth_url,
  };
}

export function verifyToken(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token,
    window: 2, // Allow 2 steps before or after the current step
  });
}