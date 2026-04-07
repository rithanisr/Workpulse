import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ApolloError, ForbiddenError, UserInputError } from 'apollo-server-express';
import SystemState from '../../models/SystemState';
import User from '../../models/User';
import { sendEmailSafely } from '../../services/emailService';
import { createNotification } from '../../services/notificationService';
import { getJwtSecret } from '../../utils/jwt';

const resolveEmploymentStatus = (user: any) => user.status ?? 'Active';
const getClientUrl = () => process.env.CLIENT_URL ?? 'http://localhost:3000';

const getBootstrapRole = async (): Promise<'Admin' | 'Employee'> => {
  try {
    await SystemState.create({
      key: 'INITIAL_ADMIN_ASSIGNED',
      value: new Date().toISOString(),
    });
    return 'Admin';
  } catch (error: any) {
    if (error?.code === 11000) {
      return 'Employee';
    }
    throw error;
  }
};

export const buildAuthUser = (user: any) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  employeeId: user.employeeId,
  phoneNumber: user.phoneNumber ?? user.mobileno,
  department: user.department ?? user.departmentId,
  designation: user.designation ?? user.desgination,
  mobileno: user.mobileno,
  desgination: user.desgination,
  address: user.address,
  departmentId: user.departmentId,
  jobRoleId: user.jobRoleId,
  joiningDate: user.joiningDate,
  status: resolveEmploymentStatus(user),
  isActive: user.isActive,
});

export const findUserForProfile = async (id: string) =>
  User.findById(id).select('name email role employeeId phoneNumber department designation mobileno desgination address departmentId jobRoleId joiningDate status isActive');

export const loginUserAccount = async (loginInput: { email: string; password: string }) => {
  const { email, password } = loginInput || {};
  if (!email?.trim()) {
    throw new UserInputError('email is required');
  }
  if (!password) {
    throw new UserInputError('password is required');
  }

  const normalizedEmail = email.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new ApolloError('user not found');
  }

  if (resolveEmploymentStatus(user) === 'Terminated') {
    throw new ForbiddenError('This account has been terminated and cannot log in');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password.toString());
  if (!isPasswordValid) {
    throw new ApolloError('Invalid password');
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email },
    getJwtSecret(),
    { expiresIn: '2d' }
  );

  user.token = token;
  await user.save();
  await createNotification(
    user.id,
    'New Login Detected',
    `A new login was detected for your account on ${new Date().toLocaleString()}.`,
    { type: 'info', actionUrl: '/dashboard' }
  );

  return {
    message: 'Login Successfully',
    token,
    user: buildAuthUser(user),
  };
};

export const requestPasswordResetEmail = async (email: string) => {
  const normalizedEmail = String(email ?? '').trim().toLowerCase();
  if (!normalizedEmail) {
    throw new UserInputError('email is required');
  }

  const user = await User.findOne({ email: normalizedEmail }).select('name email');
  if (user) {
    const resetToken = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        purpose: 'password-reset',
      },
      getJwtSecret(),
      { expiresIn: '15m' }
    );

    const resetLink = `${getClientUrl()}/reset-password?token=${encodeURIComponent(resetToken)}`;

    await sendEmailSafely({
      to: user.email,
      subject: 'Reset your password',
      message: [
        `Hello ${user.name},`,
        '',
        'We received a request to reset your password.',
        `Reset Link: ${resetLink}`,
        '',
        'This link expires in 15 minutes.',
        'If you did not request this change, you can ignore this email.',
      ].join('\n'),
    });
  }

  return {
    message: 'If an account with that email exists, a password reset link has been sent.',
  };
};

export const resetPasswordWithToken = async (token: string, newPassword: string) => {
  const trimmedToken = String(token ?? '').trim();
  const trimmedPassword = String(newPassword ?? '').trim();

  if (!trimmedToken) {
    throw new UserInputError('token is required');
  }
  if (!trimmedPassword) {
    throw new UserInputError('newPassword is required');
  }
  if (trimmedPassword.length < 8) {
    throw new UserInputError('newPassword must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(trimmedPassword) || !/[a-z]/.test(trimmedPassword) || !/\d/.test(trimmedPassword)) {
    throw new UserInputError('newPassword must include uppercase, lowercase, and a number');
  }

  let decoded: any;
  try {
    decoded = jwt.verify(trimmedToken, getJwtSecret());
  } catch (error) {
    throw new UserInputError('Reset token is invalid or expired');
  }

  if (decoded?.purpose !== 'password-reset' || !decoded?.userId) {
    throw new UserInputError('Reset token is invalid or expired');
  }

  const user = await User.findById(decoded.userId).select('name email password');
  if (!user) {
    throw new UserInputError('Reset token is invalid or expired');
  }

  const isSamePassword = await bcrypt.compare(trimmedPassword, user.password.toString());
  if (isSamePassword) {
    throw new UserInputError('newPassword must be different from the current password');
  }

  user.password = await bcrypt.hash(trimmedPassword, 10);
  await user.save();

  await sendEmailSafely({
    to: user.email,
    subject: 'Password changed successfully',
    templateName: 'passwordChanged',
    templateData: {
      name: user.name,
    },
  });

  await createNotification(
    user.id,
    'Password Changed',
    'Your password was reset successfully.',
    { type: 'warning', actionUrl: `/employees/${user.id}` }
  );

  return {
    message: 'Password reset successfully',
  };
};
