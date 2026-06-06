import { NextResponse } from 'next/server';

/**
 * In-memory rate limiter store.
 * In production, consider using Redis or a distributed store.
 * @type {Map<string, { count: number, resetTime: number }>}
 */
const rateLimitStore = new Map();

/** Rate limit configuration */
const RATE_LIMIT = {
  windowMs: 60 * 1000,  // 1-minute window
  maxRequests: 10,       // max 10 requests per window
};

/**
 * Cleans up expired rate limit entries to prevent memory leaks.
 */
function cleanupExpiredEntries() {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Checks if a request exceeds the rate limit.
 * @param {string} identifier - The client identifier (IP address)
 * @returns {{ allowed: boolean, remaining: number }}
 */
function checkRateLimit(identifier) {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT.windowMs,
    });
    return { allowed: true, remaining: RATE_LIMIT.maxRequests - 1 };
  }

  record.count += 1;

  if (record.count > RATE_LIMIT.maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: RATE_LIMIT.maxRequests - record.count };
}

/**
 * Next.js middleware — applies rate limiting to all API routes.
 * @param {import('next/server').NextRequest} request
 * @returns {import('next/server').NextResponse}
 */
export function middleware(request) {
  // Only rate-limit API routes
  if (!request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Periodic cleanup (every ~100 requests)
  if (Math.random() < 0.01) {
    cleanupExpiredEntries();
  }

  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'anonymous';

  const { allowed, remaining } = checkRateLimit(clientIp);

  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': '60',
          'X-RateLimit-Limit': String(RATE_LIMIT.maxRequests),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', String(RATE_LIMIT.maxRequests));
  response.headers.set('X-RateLimit-Remaining', String(remaining));
  return response;
}

/** @see https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher */
export const config = {
  matcher: '/api/:path*',
};
