import mongoose from 'mongoose';
import Notification, { NotificationType } from '../models/Notification';
import User from '../models/User';

type NotificationOptions = {
  type?: NotificationType;
  dedupeKey?: string;
  actionUrl?: string;
};

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

export const createNotification = async (
  userId: string,
  title: string,
  message: string,
  options: NotificationOptions = {}
) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return null;
  }

  if (options.dedupeKey) {
    const { start, end } = getTodayRange();
    const existing = await Notification.findOne({
      userId,
      title,
      message,
      createdAt: {
        $gte: start,
        $lt: end,
      },
    });

    if (existing) {
      return existing;
    }
  }

  return Notification.create({
    userId,
    title,
    message,
    type: options.type ?? 'info',
    actionUrl: options.actionUrl,
    isRead: false,
  });
};

export const notifyUsers = async (
  userIds: string[],
  title: string,
  message: string,
  options: NotificationOptions = {}
) => {
  const uniqueUserIds = [...new Set(userIds.filter(Boolean))];
  return Promise.all(uniqueUserIds.map((userId) => createNotification(userId, title, message, options)));
};

export const getAdminUserIds = async () => {
  const admins = await User.find({ role: 'Admin' }).select('_id');
  return admins.map((user) => user.id);
};

export const getAdminAndHrUserIds = async () => {
  const users = await User.find({ role: { $in: ['Admin', 'HR'] } }).select('_id');
  return users.map((user) => user.id);
};
