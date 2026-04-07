"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const auth_model_1 = require("./auth.model");
const requireAuth = (context) => {
    if (context?.authError) {
        throw new apollo_server_express_1.AuthenticationError('Invalid or expired token');
    }
    if (!context?.user) {
        throw new apollo_server_express_1.AuthenticationError('Authorization required');
    }
};
const authResolvers = {
    Query: {
        hello: () => 'Hello World',
        getUser: async (_, { id }, context) => {
            requireAuth(context);
            const requesterRole = context.user.role;
            const isSelf = context.user.id === id;
            if (requesterRole === 'Employee' && !isSelf) {
                throw new apollo_server_express_1.ForbiddenError('Employees can only view their own profile');
            }
            const user = await (0, auth_model_1.findUserForProfile)(id);
            if (!user) {
                throw new apollo_server_express_1.ApolloError('User not found');
            }
            return (0, auth_model_1.buildAuthUser)(user);
        },
    },
    Mutation: {
        loginUser: async (_, { loginInput }) => (0, auth_model_1.loginUserAccount)(loginInput),
        requestPasswordReset: async (_, { email }) => (0, auth_model_1.requestPasswordResetEmail)(email),
        resetPassword: async (_, { token, newPassword }) => (0, auth_model_1.resetPasswordWithToken)(token, newPassword),
    },
};
exports.default = authResolvers;
