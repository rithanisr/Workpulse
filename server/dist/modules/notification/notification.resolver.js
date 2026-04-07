"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const Notification_1 = __importDefault(require("../../models/Notification"));
const auth_model_1 = require("../auth/auth.model");
const requireAuth = (context) => {
    if (context?.authError) {
        throw new apollo_server_express_1.AuthenticationError('Invalid or expired token');
    }
    if (!context?.user) {
        throw new apollo_server_express_1.AuthenticationError('Authorization required');
    }
};
const formatNotification = (notification) => ({
    id: notification.id,
    userId: (0, auth_model_1.buildAuthUser)(notification.userId),
    title: notification.title,
    message: notification.message,
    type: notification.type,
    actionUrl: notification.actionUrl,
    isRead: notification.isRead,
    createdAt: new Date(notification.createdAt).toISOString(),
});
const notificationResolvers = {
    Query: {
        myNotifications: async (_, __, context) => {
            requireAuth(context);
            const notifications = await Notification_1.default.find({ userId: context.user.id })
                .populate('userId')
                .sort({ createdAt: -1 })
                .limit(50);
            return notifications.map(formatNotification);
        },
        unreadNotificationCount: async (_, __, context) => {
            requireAuth(context);
            return Notification_1.default.countDocuments({ userId: context.user.id, isRead: false });
        },
    },
    Mutation: {
        markNotificationRead: async (_, { notificationId }, context) => {
            requireAuth(context);
            const notification = await Notification_1.default.findOneAndDelete({
                _id: notificationId,
                userId: context.user.id,
            });
            if (!notification) {
                throw new apollo_server_express_1.UserInputError('Notification not found');
            }
            return true;
        },
        markAllNotificationsRead: async (_, __, context) => {
            requireAuth(context);
            await Notification_1.default.deleteMany({ userId: context.user.id });
            return true;
        },
    },
};
exports.default = notificationResolvers;
