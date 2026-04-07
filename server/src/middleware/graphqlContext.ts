import { Request, Response } from 'express';
import { authMiddleware } from './auth';
import { AuthenticatedRequest } from '../types/auth';

export const createContext = async ({ req }: { req: AuthenticatedRequest }) => {
  await authMiddleware(req, {} as Response, () => { });
  return { user: req.user, authError: req.authError, req };
};
