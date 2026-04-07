"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const AttendanceSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    checkIn: {
        type: Date,
    },
    checkOut: {
        type: Date,
    },
}, {
    timestamps: true,
});
AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
const Attendance = (0, mongoose_1.model)('attendance', AttendanceSchema);
exports.default = Attendance;
