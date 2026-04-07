import { AuthenticationError, UserInputError } from 'apollo-server-express';
import Notification from '../../models/Notification';
import { buildAuthUser } from '../auth/auth.model';

const requireAuth = (context: any) => {
  if (context?.authError) {
    throw new AuthenticationError('Invalid or expired token');
  }

  if (!context?.user) {
    throw new AuthenticationError('Authorization required');
  }
};

const formatNotification = (notification: any) => ({
  id: notification.id,
  userId: buildAuthUser(notification.userId),
  title: notification.title,
  message: notification.message,
  type: notification.type,
  actionUrl: notification.actionUrl,
  isRead: notification.isRead,
  createdAt: new Date(notification.createdAt).toISOString(),
});

const notificationResolvers = {
  Query: {
    myNotifications: async (_: any, __: any, context: any) => {
      requireAuth(context);

      const notifications = await Notification.find({ userId: context.user.id })
        .populate('userId')
        .sort({ createdAt: -1 })
        .limit(50);

      return notifications.map(formatNotification);
    },
    unreadNotificationCount: async (_: any, __: any, context: any) => {
      requireAuth(context);
      return Notification.countDocuments({ userId: context.user.id, isRead: false });
    },
  },
  Mutation: {
    markNotificationRead: async (_: any, { notificationId }: { notificationId: string }, context: any) => {
      requireAuth(context);

      const notification = await Notification.findOneAndDelete({
        _id: notificationId,
        userId: context.user.id,
      });

      if (!notification) {
        throw new UserInputError('Notification not found');
      }

      return true;
    },
    markAllNotificationsRead: async (_: any, __: any, context: any) => {
      requireAuth(context);
      await Notification.deleteMany({ userId: context.user.id });
      return true;
    },
  },
};

export default notificationResolvers;
