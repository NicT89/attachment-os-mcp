import { createRemoteJWKSet, jwtVerify } from 'jose';

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

/**
 * Verifies a Neon Auth (Managed Better Auth) session JWT and returns the user id.
 * Neon Auth sets both `iss` and `aud` to the origin of NEON_AUTH_BASE_URL.
 */
export async function verifyNeonAuthToken(token: string): Promise<string | undefined> {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  if (!baseUrl) throw new Error('NEON_AUTH_BASE_URL is not set.');
  jwks ??= createRemoteJWKSet(new URL(`${baseUrl}/.well-known/jwks.json`));
  const origin = new URL(baseUrl).origin;
  try {
    const { payload } = await jwtVerify(token, jwks, {
      algorithms: ['EdDSA'],
      requiredClaims: ['exp', 'sub'],
      issuer: origin,
      audience: origin,
    });
    return typeof payload.sub === 'string' && payload.sub ? payload.sub : undefined;
  } catch {
    return undefined;
  }
}
