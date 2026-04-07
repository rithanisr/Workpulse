import { AuthenticationError, ForbiddenError, UserInputError } from 'apollo-server-express';
import mongoose from 'mongoose';
import PerformanceReview from '../../models/PerformanceReview';
import User from '../../models/User';
import { createNotification } from '../../services/notificationService';
import { buildAuthUser } from '../auth/auth.model';
import { ROLE, isManagerDesignation } from '../employee/employee.model';

type AuthContext = {
  user?: {
    id: string;
    role: string;
  };
  authError?: unknown;
};

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const requireAuth = (context: AuthContext) => {
  if (context?.authError) {
    throw new AuthenticationError('Invalid or expired token');
  }

  if (!context?.user) {
    throw new AuthenticationError('Authorization required');
  }
};

const validateObjectId = (value: string, fieldName: string) => {
  const trimmedValue = String(value ?? '').trim();
  if (!trimmedValue) {
    throw new UserInputError(`${fieldName} is required`);
  }

  if (!mongoose.Types.ObjectId.isValid(trimmedValue)) {
    throw new UserInputError(`${fieldName} must be a valid id`);
  }

  return trimmedValue;
};

const resolveReviewMonth = (reviewMonth?: number, reviewYear?: number) => {
  const now = new Date();
  const month = Number.isInteger(reviewMonth) ? Number(reviewMonth) : now.getMonth() + 1;
  const year = Number.isInteger(reviewYear) ? Number(reviewYear) : now.getFullYear();

  if (month < 1 || month > 12) {
    throw new UserInputError('reviewMonth must be between 1 and 12');
  }

  if (year < 2000 || year > 9999) {
    throw new UserInputError('reviewYear must be valid');
  }

  return { reviewMonth: month, reviewYear: year };
};

const getReviewer = async (reviewerId: string) => {
  const reviewer = await User.findById(reviewerId).select('name role designation reportingManagerId');
  if (!reviewer) {
    throw new AuthenticationError('Reviewer account not found');
  }

  return reviewer;
};

const ensureReviewerCanAccessEmployee = async (reviewer: any, employee: any) => {
  if (reviewer.role === ROLE.Admin || reviewer.role === ROLE.HR) {
    return;
  }

  if (!isManagerDesignation(reviewer.designation)) {
    throw new ForbiddenError('Only Admin, HR, or managers can add performance reviews');
  }

  if (String(employee.reportingManagerId ?? '') !== reviewer.id) {
    throw new ForbiddenError('Managers can review only their direct reports');
  }
};

const ensureCanViewEmployeeReviews = async (employeeId: string, context: AuthContext) => {
  requireAuth(context);

  if (context.user?.role === ROLE.Admin || context.user?.role === ROLE.HR) {
    return;
  }

  if (context.user?.id === employeeId) {
    return;
  }

  const reviewer = await getReviewer(context.user!.id);
  if (!isManagerDesignation(reviewer.designation)) {
    throw new ForbiddenError('You do not have permission to view these performance reviews');
  }

  const employee = await User.findById(employeeId).select('reportingManagerId');
  if (!employee || String(employee.reportingManagerId ?? '') !== reviewer.id) {
    throw new ForbiddenError('Managers can view only their direct reports');
  }
};

export const buildPerformanceReview = (review: any) => ({
  id: review.id,
  employeeId: buildAuthUser(review.employeeId),
  reviewerId: buildAuthUser(review.reviewerId),
  department: review.department,
  designation: review.designation,
  rating: review.rating,
  feedbackComments: review.feedbackComments,
  reviewMonth: review.reviewMonth,
  reviewYear: review.reviewYear,
  createdAt: new Date(review.createdAt).toISOString(),
});

export const addPerformanceReviewRecord = async (
  input: {
    employeeId: string;
    rating: number;
    feedbackComments: string;
    reviewMonth: number;
    reviewYear: number;
  },
  context: AuthContext
) => {
  requireAuth(context);

  const employeeId = validateObjectId(input.employeeId, 'employeeId');
  const rating = Number(input.rating);
  const feedbackComments = String(input.feedbackComments ?? '').trim();
  const { reviewMonth, reviewYear } = resolveReviewMonth(input.reviewMonth, input.reviewYear);

  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    throw new UserInputError('rating must be between 1 and 5');
  }

  if (!feedbackComments) {
    throw new UserInputError('feedbackComments is required');
  }

  const [reviewer, employee] = await Promise.all([
    getReviewer(context.user!.id),
    User.findById(employeeId).select(
      'name email role employeeId department departmentId designation desgination reportingManagerId status isActive'
    ),
  ]);

  if (!employee || employee.role !== ROLE.Employee) {
    throw new UserInputError('Target employee not found');
  }

  await ensureReviewerCanAccessEmployee(reviewer, employee);

  const review = await PerformanceReview.create({
    employeeId: employee.id,
    reviewerId: reviewer.id,
    department: employee.department ?? employee.departmentId ?? 'Unassigned',
    designation: employee.designation ?? employee.desgination ?? 'Unknown',
    rating,
    feedbackComments,
    reviewMonth,
    reviewYear,
  });

  await createNotification(
    employee.id,
    'Performance Review Added',
    `${reviewer.name} added your performance review for ${MONTH_LABELS[reviewMonth - 1]} ${reviewYear}.`,
    { type: 'info', actionUrl: '/performance' }
  );

  const populatedReview = await PerformanceReview.findById(review.id)
    .populate('employeeId')
    .populate('reviewerId');

  if (!populatedReview) {
    throw new UserInputError('Failed to load created review');
  }

  return buildPerformanceReview(populatedReview);
};

const buildMonthMatch = (reviewMonth?: number, reviewYear?: number) => {
  const resolved = resolveReviewMonth(reviewMonth, reviewYear);
  return {
    reviewMonth: resolved.reviewMonth,
    reviewYear: resolved.reviewYear,
  };
};

const roundAverage = (value: number) => Math.round(value * 100) / 100;

export const getEmployeeReviewDashboard = async (employeeId: string, context: AuthContext) => {
  const validatedEmployeeId = validateObjectId(employeeId, 'employeeId');
  await ensureCanViewEmployeeReviews(validatedEmployeeId, context);

  const reviews = await PerformanceReview.find({ employeeId: validatedEmployeeId })
    .populate('employeeId')
    .populate('reviewerId')
    .sort({ reviewYear: -1, reviewMonth: -1, createdAt: -1 });

  const [monthlyTrend, designationBreakdown] = await Promise.all([
    PerformanceReview.aggregate([
      { $match: { employeeId: new mongoose.Types.ObjectId(validatedEmployeeId) } },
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
    PerformanceReview.aggregate([
      { $match: { employeeId: new mongoose.Types.ObjectId(validatedEmployeeId) } },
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
    reviews: reviews.map(buildPerformanceReview),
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

export const getDepartmentPerformanceStats = async (
  reviewMonth?: number,
  reviewYear?: number,
  context?: AuthContext
) => {
  requireAuth(context ?? {});

  const match = buildMonthMatch(reviewMonth, reviewYear);
  const stats = await PerformanceReview.aggregate([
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

export const getBestEmployeeOfMonthStat = async (
  reviewMonth?: number,
  reviewYear?: number,
  context?: AuthContext
) => {
  requireAuth(context ?? {});

  const match = buildMonthMatch(reviewMonth, reviewYear);
  const [result] = await PerformanceReview.aggregate([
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
    employee: result?.employee ? buildAuthUser(result.employee) : null,
    averageRating: roundAverage(result?.averageRating ?? 0),
    reviewCount: result?.reviewCount ?? 0,
    reviewMonth: match.reviewMonth,
    reviewYear: match.reviewYear,
  };
};

export const getBestPerformerByDepartmentStats = async (
  reviewMonth?: number,
  reviewYear?: number,
  context?: AuthContext
) => {
  requireAuth(context ?? {});

  const match = buildMonthMatch(reviewMonth, reviewYear);
  const results = await PerformanceReview.aggregate([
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
    employee: item.employee ? buildAuthUser(item.employee) : null,
    averageRating: roundAverage(item.averageRating),
    reviewCount: item.reviewCount,
    reviewMonth: match.reviewMonth,
    reviewYear: match.reviewYear,
  }));
};
