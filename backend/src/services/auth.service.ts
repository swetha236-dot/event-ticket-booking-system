import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User, { type UserRole } from '../models/user.model.js';

const PASSWORD_HASH_ROUNDS = 12;
const DEFAULT_JWT_EXPIRES_IN = '1h';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface UserRecord {
  _id: { toString(): string };
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Reads and validates the JWT signing secret from the environment.
 */
export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be set to a value of at least 32 bytes.');
  }

  return secret;
};

const getJwtExpiresIn = (): jwt.SignOptions['expiresIn'] => {
  const configured = process.env.JWT_EXPIRES_IN?.trim();
  const value = configured || DEFAULT_JWT_EXPIRES_IN;

  return (/^\d+$/.test(value)
    ? Number(value)
    : value) as jwt.SignOptions['expiresIn'];
};

const toPublicUser = (user: UserRecord): PublicUser => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role
});

const createAuthResult = (
  user: UserRecord,
  secret: string
): AuthResult => {
  const publicUser = toPublicUser(user);
  const token = jwt.sign({ sub: publicUser.id, role: publicUser.role }, secret, {
    algorithm: 'HS256',
    expiresIn: getJwtExpiresIn()
  });

  return {
    token,
    user: publicUser
  };
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 11000;

export const registerUser = async ({
  name,
  email,
  password
}: RegisterInput): Promise<AuthResult> => {
  const secret = getJwtSecret();
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);

  try {
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role: 'user'
    });

    return createAuthResult(user, secret);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AuthError('An account with this email already exists.', 409);
    }

    throw error;
  }
};

export const loginUser = async ({
  email,
  password
}: LoginInput): Promise<AuthResult> => {
  const secret = getJwtSecret();
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    '+passwordHash'
  );

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AuthError('Invalid email or password.', 401);
  }

  return createAuthResult(user, secret);
};

export const getCurrentUser = async (
  userId: string
): Promise<PublicUser | null> => {
  if (!mongoose.isValidObjectId(userId)) {
    return null;
  }

  const user = await User.findById(userId).select('name email role');

  if (!user) {
    return null;
  }

  return toPublicUser(user);
};
