import { ApolloError, AuthenticationError, ForbiddenError } from 'apollo-server-express';
import {
  buildAuthUser,
  findUserForProfile,
  loginUserAccount,
  requestPasswordResetEmail,
  resetPasswordWithToken,
} from './auth.model';

const requireAuth = (context: any) => {
  if (context?.authError) {
    throw new AuthenticationError('Invalid or expired token');
  }

  if (!context?.user) {
    throw new AuthenticationError('Authorization required');
  }
};

const authResolvers = {
  Query: {
    hello: () => 'Hello World',
    getUser: async (_: any, { id }: { id: string }, context: any) => {
      requireAuth(context);

      const requesterRole = context.user.role;
      const isSelf = context.user.id === id;

      if (requesterRole === 'Employee' && !isSelf) {
        throw new ForbiddenError('Employees can only view their own profile');
      }

      const user = await findUserForProfile(id);
      if (!user) {
        throw new ApolloError('User not found');
      }

      return buildAuthUser(user);
    },
  },
  Mutation: {
   
    loginUser: async (_: any, { loginInput }: { loginInput: { email: string; password: string } }) =>
      loginUserAccount(loginInput),
    requestPasswordReset: async (_: any, { email }: { email: string }) =>
      requestPasswordResetEmail(email),
    resetPassword: async (_: any, { token, newPassword }: { token: string; newPassword: string }) =>
      resetPasswordWithToken(token, newPassword),
  },
};

export default authResolvers;
