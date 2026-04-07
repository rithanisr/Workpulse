"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordWithToken = exports.requestPasswordResetEmail = exports.loginUserAccount = exports.findUserForProfile = exports.buildAuthUser = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const apollo_server_express_1 = require("apollo-server-express");
const SystemState_1 = __importDefault(require("../../models/SystemState"));
const User_1 = __importDefault(require("../../models/User"));
const emailService_1 = require("../../services/emailService");
const notificationService_1 = require("../../services/notificationService");
const jwt_1 = require("../../utils/jwt");
const resolveEmploymentStatus = (user) => user.status ?? 'Active';
const getClientUrl = () => process.env.CLIENT_URL ?? 'http://localhost:3000';
const getBootstrapRole = async () => {
    try {
        await SystemState_1.default.create({
            key: 'INITIAL_ADMIN_ASSIGNED',
            value: new Date().toISOString(),
        });
        return 'Admin';
    }
    catch (error) {
        if (error?.code === 11000) {
            return 'Employee';
        }
        throw error;
    }
};
const buildAuthUser = (user) => ({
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
exports.buildAuthUser = buildAuthUser;
const findUserForProfile = async (id) => User_1.default.findById(id).select('name email role employeeId phoneNumber department designation mobileno desgination address departmentId jobRoleId joiningDate status isActive');
exports.findUserForProfile = findUserForProfile;
const loginUserAccount = async (loginInput) => {
    const { email, password } = loginInput || {};
    if (!email?.trim()) {
        throw new apollo_server_express_1.UserInputError('email is required');
    }
    if (!password) {
        throw new apollo_server_express_1.UserInputError('password is required');
    }
    const normalizedEmail = email.toLowerCase();
    const user = await User_1.default.findOne({ email: normalizedEmail });
    if (!user) {
        throw new apollo_server_express_1.ApolloError('user not found');
    }
    if (resolveEmploymentStatus(user) === 'Terminated') {
        throw new apollo_server_express_1.ForbiddenError('This account has been terminated and cannot log in');
    }
    const isPasswordValid = await bcryptjs_1.default.compare(password, user.password.toString());
    if (!isPasswordValid) {
        throw new apollo_server_express_1.ApolloError('Invalid password');
    }
    const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email }, (0, jwt_1.getJwtSecret)(), { expiresIn: '2d' });
    user.token = token;
    await user.save();
    await (0, notificationService_1.createNotification)(user.id, 'New Login Detected', `A new login was detected for your account on ${new Date().toLocaleString()}.`, { type: 'info', actionUrl: '/dashboard' });
    return {
        message: 'Login Successfully',
        token,
        user: (0, exports.buildAuthUser)(user),
    };
};
exports.loginUserAccount = loginUserAccount;
const requestPasswordResetEmail = async (email) => {
    const normalizedEmail = String(email ?? '').trim().toLowerCase();
    if (!normalizedEmail) {
        throw new apollo_server_express_1.UserInputError('email is required');
    }
    const user = await User_1.default.findOne({ email: normalizedEmail }).select('name email');
    if (user) {
        const resetToken = jsonwebtoken_1.default.sign({
            userId: user.id,
            email: user.email,
            purpose: 'password-reset',
        }, (0, jwt_1.getJwtSecret)(), { expiresIn: '15m' });
        const resetLink = `${getClientUrl()}/reset-password?token=${encodeURIComponent(resetToken)}`;
        await (0, emailService_1.sendEmailSafely)({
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
exports.requestPasswordResetEmail = requestPasswordResetEmail;
const resetPasswordWithToken = async (token, newPassword) => {
    const trimmedToken = String(token ?? '').trim();
    const trimmedPassword = String(newPassword ?? '').trim();
    if (!trimmedToken) {
        throw new apollo_server_express_1.UserInputError('token is required');
    }
    if (!trimmedPassword) {
        throw new apollo_server_express_1.UserInputError('newPassword is required');
    }
    if (trimmedPassword.length < 8) {
        throw new apollo_server_express_1.UserInputError('newPassword must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(trimmedPassword) || !/[a-z]/.test(trimmedPassword) || !/\d/.test(trimmedPassword)) {
        throw new apollo_server_express_1.UserInputError('newPassword must include uppercase, lowercase, and a number');
    }
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(trimmedToken, (0, jwt_1.getJwtSecret)());
    }
    catch (error) {
        throw new apollo_server_express_1.UserInputError('Reset token is invalid or expired');
    }
    if (decoded?.purpose !== 'password-reset' || !decoded?.userId) {
        throw new apollo_server_express_1.UserInputError('Reset token is invalid or expired');
    }
    const user = await User_1.default.findById(decoded.userId).select('name email password');
    if (!user) {
        throw new apollo_server_express_1.UserInputError('Reset token is invalid or expired');
    }
    const isSamePassword = await bcryptjs_1.default.compare(trimmedPassword, user.password.toString());
    if (isSamePassword) {
        throw new apollo_server_express_1.UserInputError('newPassword must be different from the current password');
    }
    user.password = await bcryptjs_1.default.hash(trimmedPassword, 10);
    await user.save();
    await (0, emailService_1.sendEmailSafely)({
        to: user.email,
        subject: 'Password changed successfully',
        templateName: 'passwordChanged',
        templateData: {
            name: user.name,
        },
    });
    await (0, notificationService_1.createNotification)(user.id, 'Password Changed', 'Your password was reset successfully.', { type: 'warning', actionUrl: `/employees/${user.id}` });
    return {
        message: 'Password reset successfully',
    };
};
exports.resetPasswordWithToken = resetPasswordWithToken;
