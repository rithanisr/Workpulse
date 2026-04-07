"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminAndHrUserIds = exports.getAdminUserIds = exports.notifyUsers = exports.createNotification = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Notification_1 = __importDefault(require("../models/Notification"));
const User_1 = __importDefault(require("../models/User"));
const getTodayRange = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end };
};
const createNotification = async (userId, title, message, options = {}) => {
    if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
        return null;
    }
    if (options.dedupeKey) {
        const { start, end } = getTodayRange();
        const existing = await Notification_1.default.findOne({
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
    return Notification_1.default.create({
        userId,
        title,
        message,
        type: options.type ?? 'info',
        actionUrl: options.actionUrl,
        isRead: false,
    });
};
exports.createNotification = createNotification;
const notifyUsers = async (userIds, title, message, options = {}) => {
    const uniqueUserIds = [...new Set(userIds.filter(Boolean))];
    return Promise.all(uniqueUserIds.map((userId) => (0, exports.createNotification)(userId, title, message, options)));
};
exports.notifyUsers = notifyUsers;
const getAdminUserIds = async () => {
    const admins = await User_1.default.find({ role: 'Admin' }).select('_id');
    return admins.map((user) => user.id);
};
exports.getAdminUserIds = getAdminUserIds;
const getAdminAndHrUserIds = async () => {
    const users = await User_1.default.find({ role: { $in: ['Admin', 'HR'] } }).select('_id');
    return users.map((user) => user.id);
};
exports.getAdminAndHrUserIds = getAdminAndHrUserIds;
