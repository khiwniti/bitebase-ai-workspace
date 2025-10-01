/**
 * Input Sanitization Utilities
 * Protects against XSS, SQL injection, and other security threats
 */

// Note: Install dompurify with: npm install dompurify isomorphic-dompurify @types/dompurify
// For now, using basic sanitization - replace with DOMPurify in production

export interface SanitizationConfig {
  allowedTags?: string[];
  allowedAttributes?: Record<string, string[]>;
  maxLength?: number;
}

/**
 * Sanitize HTML content to prevent XSS attacks
 */
export function sanitizeHTML(input: string, config: SanitizationConfig = {}): string {
  if (!input) return '';

  // Basic HTML entity encoding as fallback
  // TODO: Replace with DOMPurify.sanitize(input, config) when installed
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize user input for safe storage
 */
export function sanitizeInput(input: string, maxLength: number = 10000): string {
  if (!input) return '';

  // Trim whitespace
  let sanitized = input.trim();

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Limit length
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
}

/**
 * Sanitize SQL input to prevent SQL injection
 * IMPORTANT: This is a defense-in-depth measure. Always use parameterized queries
 * (prepared statements) as the primary defense against SQL injection.
 */
export function sanitizeSQL(input: string): string {
  if (!input) return '';

  // Remove dangerous SQL characters and keywords
  return input
    .replace(/['"`;\\]/g, '') // Remove quotes and special chars
    .replace(/--/g, '') // Remove SQL comments
    .replace(/\/\*/g, '') // Remove block comments start
    .replace(/\*\//g, '') // Remove block comments end
    .trim();
}

/**
 * Sanitize filename to prevent directory traversal
 */
export function sanitizeFilename(filename: string): string {
  if (!filename) return '';

  return filename
    .replace(/\.\./g, '') // Remove parent directory references
    .replace(/[/\\]/g, '') // Remove path separators
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special chars with underscore
    .substring(0, 255); // Limit length
}

/**
 * Sanitize email address
 */
export function sanitizeEmail(email: string): string {
  if (!email) return '';

  const sanitized = email.toLowerCase().trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(sanitized) ? sanitized : '';
}

/**
 * Sanitize URL to prevent malicious redirects
 */
export function sanitizeURL(url: string, allowedProtocols: string[] = ['http', 'https']): string {
  if (!url) return '';

  try {
    const parsed = new URL(url);
    const protocol = parsed.protocol.replace(':', '');

    if (!allowedProtocols.includes(protocol)) {
      return '';
    }

    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Sanitize JSON input
 */
export function sanitizeJSON(input: string): any | null {
  if (!input) return null;

  try {
    const parsed = JSON.parse(input);
    // Recursively sanitize string values
    return sanitizeJSONValues(parsed);
  } catch {
    return null;
  }
}

function sanitizeJSONValues(obj: any): any {
  if (typeof obj === 'string') {
    return sanitizeInput(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeJSONValues);
  }

  if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[sanitizeInput(key, 100)] = sanitizeJSONValues(value);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Validate and sanitize phone number
 */
export function sanitizePhoneNumber(phone: string): string {
  if (!phone) return '';

  // Remove all non-digit characters except +
  return phone.replace(/[^0-9+]/g, '').substring(0, 20);
}

/**
 * Rate limiting check
 */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now > record.resetAt) {
    const newRecord = {
      count: 1,
      resetAt: now + windowMs
    };
    rateLimitMap.set(identifier, newRecord);
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetAt: newRecord.resetAt
    };
  }

  if (record.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: record.resetAt
    };
  }

  record.count++;
  return {
    allowed: true,
    remaining: maxRequests - record.count,
    resetAt: record.resetAt
  };
}

/**
 * Clean rate limit records periodically
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitMap.entries()) {
    if (now > record.resetAt) {
      rateLimitMap.delete(key);
    }
  }
}, 60000); // Clean every minute

/**
 * Sanitize object for safe logging
 */
export function sanitizeForLogging(obj: any): any {
  const sensitive = ['password', 'token', 'secret', 'apiKey', 'creditCard'];

  if (typeof obj === 'string') {
    return obj.length > 100 ? obj.substring(0, 100) + '...' : obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeForLogging);
  }

  if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();
      if (sensitive.some(s => lowerKey.includes(s))) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = sanitizeForLogging(value);
      }
    }
    return sanitized;
  }

  return obj;
}
