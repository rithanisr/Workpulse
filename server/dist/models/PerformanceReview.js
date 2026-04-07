"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const PerformanceReviewSchema = new mongoose_1.Schema({
    employeeId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
        index: true,
    },
    reviewerId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    department: {
        type: String,
        required: true,
        trim: true,
    },
    designation: {
        type: String,
        required: true,
        trim: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    feedbackComments: {
        type: String,
        required: true,
        trim: true,
    },
    reviewMonth: {
        type: Number,
        required: true,
        min: 1,
        max: 12,
        index: true,
    },
    reviewYear: {
        type: Number,
        required: true,
        min: 2000,
        max: 9999,
        index: true,
    },
}, {
    timestamps: true,
});
PerformanceReviewSchema.index({ employeeId: 1, reviewYear: -1, reviewMonth: -1 });
PerformanceReviewSchema.index({ department: 1, reviewYear: -1, reviewMonth: -1 });
PerformanceReviewSchema.index({ reviewYear: -1, reviewMonth: -1, rating: -1 });
const PerformanceReview = (0, mongoose_1.model)('performance_review', PerformanceReviewSchema);
exports.default = PerformanceReview;
