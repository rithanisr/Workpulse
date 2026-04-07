"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBestPerformerByDepartmentStats = exports.getBestEmployeeOfMonthStat = exports.getDepartmentPerformanceStats = exports.getEmployeeReviewDashboard = exports.addPerformanceReviewRecord = exports.buildPerformanceReview = exports.requireAuth = void 0;
const apollo_server_express_1 = require("apollo-server-express");
const mongoose_1 = __importDefault(require("mongoose"));
const PerformanceReview_1 = __importDefault(require("../../models/PerformanceReview"));
const User_1 = __importDefault(require("../../models/User"));
const notificationService_1 = require("../../services/notificationService");
const auth_model_1 = require("../auth/auth.model");
const employee_model_1 = require("../employee/employee.model");
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const requireAuth = (context) => {
    if (context?.authError) {
        throw new apollo_server_express_1.AuthenticationError('Invalid or expired token');
    }
    if (!context?.user) {
        throw new apollo_server_express_1.AuthenticationError('Authorization required');
    }
};
exports.requireAuth = requireAuth;
const validateObjectId = (value, fieldName) => {
    const trimmedValue = String(value ?? '').trim();
    if (!trimmedValue) {
        throw new apollo_server_express_1.UserInputError(`${fieldName} is required`);
    }
    if (!mongoose_1.default.Types.ObjectId.isValid(trimmedValue)) {
        throw new apollo_server_express_1.UserInputError(`${fieldName} must be a valid id`);
    }
    return trimmedValue;
};
const resolveReviewMonth = (reviewMonth, reviewYear) => {
    const now = new Date();
    const month = Number.isInteger(reviewMonth) ? Number(reviewMonth) : now.getMonth() + 1;
    const year = Number.isInteger(reviewYear) ? Number(reviewYear) : now.getFullYear();
    if (month < 1 || month > 12) {
        throw new apollo_server_express_1.UserInputError('reviewMonth must be between 1 and 12');
    }
    if (year < 2000 || year > 9999) {
        throw new apollo_server_express_1.UserInputError('reviewYear must be valid');
    }
    return { reviewMonth: month, reviewYear: year };
};
const getReviewer = async (reviewerId) => {
    const reviewer = await User_1.default.findById(reviewerId).select('name role designation reportingManagerId');
    if (!reviewer) {
        throw new apollo_server_express_1.AuthenticationError('Reviewer account not found');
    }
    return reviewer;
};
const ensureReviewerCanAccessEmployee = async (reviewer, employee) => {
    if (reviewer.role === employee_model_1.ROLE.Admin || reviewer.role === employee_model_1.ROLE.HR) {
        return;
    }
    if (!(0, employee_model_1.isManagerDesignation)(reviewer.designation)) {
        throw new apollo_server_express_1.ForbiddenError('Only Admin, HR, or managers can add performance reviews');
    }
    if (String(employee.reportingManagerId ?? '') !== reviewer.id) {
        throw new apollo_server_express_1.ForbiddenError('Managers can review only their direct reports');
    }
};
const ensureCanViewEmployeeReviews = async (employeeId, context) => {
    (0, exports.requireAuth)(context);
    if (context.user?.role === employee_model_1.ROLE.Admin || context.user?.role === employee_model_1.ROLE.HR) {
        return;
    }
    if (context.user?.id === employeeId) {
        return;
    }
    const reviewer = await getReviewer(context.user.id);
    if (!(0, employee_model_1.isManagerDesignation)(reviewer.designation)) {
        throw new apollo_server_express_1.ForbiddenError('You do not have permission to view these performance reviews');
    }
    const employee = await User_1.default.findById(employeeId).select('reportingManagerId');
    if (!employee || String(employee.reportingManagerId ?? '') !== reviewer.id) {
        throw new apollo_server_express_1.ForbiddenError('Managers can view only their direct reports');
    }
};
const buildPerformanceReview = (review) => ({
    id: review.id,
    employeeId: (0, auth_model_1.buildAuthUser)(review.employeeId),
    reviewerId: (0, auth_model_1.buildAuthUser)(review.reviewerId),
    department: review.department,
    designation: review.designation,
    rating: review.rating,
    feedbackComments: review.feedbackComments,
    reviewMonth: review.reviewMonth,
    reviewYear: review.reviewYear,
    createdAt: new Date(review.createdAt).toISOString(),
});
exports.buildPerformanceReview = buildPerformanceReview;
const addPerformanceReviewRecord = async (input, context) => {
    (0, exports.requireAuth)(context);
    const employeeId = validateObjectId(input.employeeId, 'employeeId');
    const rating = Number(input.rating);
    const feedbackComments = String(input.feedbackComments ?? '').trim();
    const { reviewMonth, reviewYear } = resolveReviewMonth(input.reviewMonth, input.reviewYear);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        throw new apollo_server_express_1.UserInputError('rating must be between 1 and 5');
    }
    if (!feedbackComments) {
        throw new apollo_server_express_1.UserInputError('feedbackComments is required');
    }
    const [reviewer, employee] = await Promise.all([
        getReviewer(context.user.id),
        User_1.default.findById(employeeId).select('name email role employeeId department departmentId designation desgination reportingManagerId status isActive'),
    ]);
    if (!employee || employee.role !== employee_model_1.ROLE.Employee) {
        throw new apollo_server_express_1.UserInputError('Target employee not found');
    }
    await ensureReviewerCanAccessEmployee(reviewer, employee);
    const review = await PerformanceReview_1.default.create({
        employeeId: employee.id,
        reviewerId: reviewer.id,
        department: employee.department ?? employee.departmentId ?? 'Unassigned',
        designation: employee.designation ?? employee.desgination ?? 'Unknown',
        rating,
        feedbackComments,
        reviewMonth,
        reviewYear,
    });
    await (0, notificationService_1.createNotification)(employee.id, 'Performance Review Added', `${reviewer.name} added your performance review for ${MONTH_LABELS[reviewMonth - 1]} ${reviewYear}.`, { type: 'info', actionUrl: '/performance' });
    const populatedReview = await PerformanceReview_1.default.findById(review.id)
        .populate('employeeId')
        .populate('reviewerId');
    if (!populatedReview) {
        throw new apollo_server_express_1.UserInputError('Failed to load created review');
    }
    return (0, exports.buildPerformanceReview)(populatedReview);
};
exports.addPerformanceReviewRecord = addPerformanceReviewRecord;
const buildMonthMatch = (reviewMonth, reviewYear) => {
    const resolved = resolveReviewMonth(reviewMonth, reviewYear);
    return {
        reviewMonth: resolved.reviewMonth,
        reviewYear: resolved.reviewYear,
    };
};
const roundAverage = (value) => Math.round(value * 100) / 100;
const getEmployeeReviewDashboard = async (employeeId, context) => {
    const validatedEmployeeId = validateObjectId(employeeId, 'employeeId');
    await ensureCanViewEmployeeReviews(validatedEmployeeId, context);
    const reviews = await PerformanceReview_1.default.find({ employeeId: validatedEmployeeId })
        .populate('employeeId')
        .populate('reviewerId')
        .sort({ reviewYear: -1, reviewMonth: -1, createdAt: -1 });
    const [monthlyTrend, designationBreakdown] = await Promise.all([
        PerformanceReview_1.default.aggregate([
            { $match: { employeeId: new mongoose_1.default.Types.ObjectId(validatedEmployeeId) } },
            {
                $group: {
                    _id: { reviewYear: '$reviewYear', reviewMonth: '$reviewMonth' },
                    averageRating: { $avg: '$rating' },
                    reviewCount: { $sum: 1 },
                },
            },
            { $sort: { '_id.reviewYear': 1, '_id.reviewMonth': 1 } },
            {
                $project: {
                    _id: 0,
                    year: '$_id.reviewYear',
                    month: '$_id.reviewMonth',
                    averageRating: { $round: ['$averageRating', 2] },
                    reviewCount: 1,
                },
            },
        ]),
        PerformanceReview_1.default.aggregate([
            { $match: { employeeId: new mongoose_1.default.Types.ObjectId(validatedEmployeeId) } },
            {
                $group: {
                    _id: '$designation',
                    averageRating: { $avg: '$rating' },
                    reviewCount: { $sum: 1 },
                },
            },
            { $sort: { averageRating: -1, _id: 1 } },
            {
                $project: {
                    _id: 0,
                    designation: '$_id',
                    averageRating: { $round: ['$averageRating', 2] },
                    reviewCount: 1,
                },
            },
        ]),
    ]);
    return {
        reviews: reviews.map(exports.buildPerformanceReview),
        monthlyTrend: monthlyTrend.map((item) => ({
            label: `${MONTH_LABELS[item.month - 1]} ${item.year}`,
            month: item.month,
            year: item.year,
            averageRating: roundAverage(item.averageRating),
            reviewCount: item.reviewCount,
        })),
        designationBreakdown: designationBreakdown.map((item) => ({
            designation: item.designation || 'Unassigned',
            averageRating: roundAverage(item.averageRating),
            reviewCount: item.reviewCount,
        })),
    };
};
exports.getEmployeeReviewDashboard = getEmployeeReviewDashboard;
const getDepartmentPerformanceStats = async (reviewMonth, reviewYear, context) => {
    (0, exports.requireAuth)(context ?? {});
    const match = buildMonthMatch(reviewMonth, reviewYear);
    const stats = await PerformanceReview_1.default.aggregate([
        { $match: match },
        {
            $group: {
                _id: '$department',
                averageRating: { $avg: '$rating' },
                reviewCount: { $sum: 1 },
            },
        },
        { $sort: { averageRating: -1, _id: 1 } },
        {
            $project: {
                _id: 0,
                department: { $ifNull: ['$_id', 'Unassigned'] },
                averageRating: { $round: ['$averageRating', 2] },
                reviewCount: 1,
            },
        },
    ]);
    return stats.map((item) => ({
        department: item.department,
        averageRating: roundAverage(item.averageRating),
        reviewCount: item.reviewCount,
    }));
};
exports.getDepartmentPerformanceStats = getDepartmentPerformanceStats;
const getBestEmployeeOfMonthStat = async (reviewMonth, reviewYear, context) => {
    (0, exports.requireAuth)(context ?? {});
    const match = buildMonthMatch(reviewMonth, reviewYear);
    const [result] = await PerformanceReview_1.default.aggregate([
        { $match: match },
        {
            $group: {
                _id: '$employeeId',
                averageRating: { $avg: '$rating' },
                reviewCount: { $sum: 1 },
            },
        },
        { $sort: { averageRating: -1, reviewCount: -1, _id: 1 } },
        { $limit: 1 },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'employee',
            },
        },
        {
            $project: {
                _id: 0,
                employee: { $arrayElemAt: ['$employee', 0] },
                averageRating: { $round: ['$averageRating', 2] },
                reviewCount: 1,
            },
        },
    ]);
    return {
        employee: result?.employee ? (0, auth_model_1.buildAuthUser)(result.employee) : null,
        averageRating: roundAverage(result?.averageRating ?? 0),
        reviewCount: result?.reviewCount ?? 0,
        reviewMonth: match.reviewMonth,
        reviewYear: match.reviewYear,
    };
};
exports.getBestEmployeeOfMonthStat = getBestEmployeeOfMonthStat;
const getBestPerformerByDepartmentStats = async (reviewMonth, reviewYear, context) => {
    (0, exports.requireAuth)(context ?? {});
    const match = buildMonthMatch(reviewMonth, reviewYear);
    const results = await PerformanceReview_1.default.aggregate([
        { $match: match },
        {
            $group: {
                _id: {
                    department: '$department',
                    employeeId: '$employeeId',
                },
                averageRating: { $avg: '$rating' },
                reviewCount: { $sum: 1 },
            },
        },
        { $sort: { '_id.department': 1, averageRating: -1, reviewCount: -1 } },
        {
            $group: {
                _id: '$_id.department',
                employeeId: { $first: '$_id.employeeId' },
                averageRating: { $first: '$averageRating' },
                reviewCount: { $first: '$reviewCount' },
            },
        },
        {
            $lookup: {
                from: 'users',
                localField: 'employeeId',
                foreignField: '_id',
                as: 'employee',
            },
        },
        {
            $project: {
                _id: 0,
                department: { $ifNull: ['$_id', 'Unassigned'] },
                employee: { $arrayElemAt: ['$employee', 0] },
                averageRating: { $round: ['$averageRating', 2] },
                reviewCount: 1,
            },
        },
        { $sort: { department: 1 } },
    ]);
    return results.map((item) => ({
        department: item.department,
        employee: item.employee ? (0, auth_model_1.buildAuthUser)(item.employee) : null,
        averageRating: roundAverage(item.averageRating),
        reviewCount: item.reviewCount,
        reviewMonth: match.reviewMonth,
        reviewYear: match.reviewYear,
    }));
};
exports.getBestPerformerByDepartmentStats = getBestPerformerByDepartmentStats;
