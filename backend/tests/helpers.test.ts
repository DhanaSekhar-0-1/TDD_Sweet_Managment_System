// tests/helpers.test.ts
import {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken,
  sanitizeUser,
  formatPrice,
  isValidEmail,
  isValidPassword,
} from '../src/utils/helpers';

describe('🛠️ Helper Functions Tests', () => {
  describe('Password Hashing', () => {
    const testPassword = 'TestPassword123!';
    let hashedPassword: string;

    it('should hash password', async () => {
      hashedPassword = await hashPassword(testPassword);
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(testPassword);
      expect(hashedPassword).toContain('$2b$'); // bcrypt format
    });

    it('should hash same password to different hashes', async () => {
      const hash1 = await hashPassword(testPassword);
      const hash2 = await hashPassword(testPassword);
      expect(hash1).not.toBe(hash2);
    });

    it('should compare password correctly', async () => {
      const result = await comparePassword(testPassword, hashedPassword);
      expect(result).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const result = await comparePassword('WrongPassword', hashedPassword);
      expect(result).toBe(false);
    });
  });

  describe('JWT Token', () => {
    const testPayload = {
      userId: 1,
      email: 'test@example.com',
      role: 'user' as const,
    };

    let token: string;

    it('should generate valid JWT token', () => {
      token = generateToken(testPayload);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT format: header.payload.signature
    });

    it('should verify valid token', () => {
      const decoded = verifyToken(token);
      expect(decoded.userId).toBe(testPayload.userId);
      expect(decoded.email).toBe(testPayload.email);
      expect(decoded.role).toBe(testPayload.role);
    });

    it('should throw error for invalid token', () => {
      expect(() => {
        verifyToken('invalid.token.here');
      }).toThrow();
    });

    it('should throw error for malformed token', () => {
      expect(() => {
        verifyToken('notavalidtoken');
      }).toThrow();
    });
  });

  describe('User Sanitization', () => {
    it('should remove password from user object', () => {
      const user = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedpassword',
        role: 'user',
      };

      const sanitized = sanitizeUser(user);
      expect(sanitized).toHaveProperty('id');
      expect(sanitized).toHaveProperty('email');
      expect(sanitized).toHaveProperty('role');
      expect(sanitized).not.toHaveProperty('password');
    });

    it('should keep all other properties', () => {
      const user = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedpassword',
        role: 'admin',
        created_at: new Date(),
      };

      const sanitized = sanitizeUser(user);
      expect(sanitized.id).toBe(user.id);
      expect(sanitized.email).toBe(user.email);
      expect(sanitized.role).toBe(user.role);
      expect(sanitized.created_at).toBe(user.created_at);
    });
  });

  describe('Price Formatting', () => {
    it('should format price to 2 decimal places', () => {
      expect(formatPrice(9.9)).toBe(9.9);
      expect(formatPrice(9.99)).toBe(9.99);
      expect(formatPrice(9.999)).toBe(10);
      expect(formatPrice(9.994)).toBe(9.99);
    });

    it('should handle integer prices', () => {
      expect(formatPrice(10)).toBe(10);
    });

    it('should handle zero', () => {
      expect(formatPrice(0)).toBe(0);
    });

    it('should round correctly', () => {
      expect(formatPrice(2.555)).toBe(2.56);
      expect(formatPrice(2.554)).toBe(2.55);
    });
  });

  describe('Email Validation', () => {
    it('should validate correct email formats', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@example.com')).toBe(true);
      expect(isValidEmail('user+tag@example.co.uk')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('invalid@.com')).toBe(false);
      expect(isValidEmail('invalid@example')).toBe(false);
    });

    it('should reject empty email', () => {
      expect(isValidEmail('')).toBe(false);
    });

    it('should reject emails with spaces', () => {
      expect(isValidEmail('invalid @example.com')).toBe(false);
      expect(isValidEmail('invalid@ example.com')).toBe(false);
    });
  });

  describe('Password Validation', () => {
    it('should accept valid passwords (6+ characters)', () => {
      expect(isValidPassword('Test123!')).toBe(true);
      expect(isValidPassword('123456')).toBe(true);
      expect(isValidPassword('abcdef')).toBe(true);
    });

    it('should reject short passwords', () => {
      expect(isValidPassword('12345')).toBe(false);
      expect(isValidPassword('abc')).toBe(false);
      expect(isValidPassword('')).toBe(false);
    });

    it('should accept exactly 6 characters', () => {
      expect(isValidPassword('123456')).toBe(true);
    });
  });
});