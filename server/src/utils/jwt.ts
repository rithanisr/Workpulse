import dotenv from 'dotenv';

dotenv.config();

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET ?? process.env.JWT_KEY;

  if (!secret) {
    throw new Error('Missing JWT_SECRET in environment');
  }

  return secret;
};
