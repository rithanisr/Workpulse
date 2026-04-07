import { Document, Model, Schema, Types, model } from 'mongoose';

export interface IPerformanceReview extends Document {
  employeeId: Types.ObjectId;
  reviewerId: Types.ObjectId;
  department: string;
  designation: string;
  rating: number;
  feedbackComments: string;
  reviewMonth: number;
  reviewYear: number;
  createdAt: Date;
  updatedAt: Date;
}

const PerformanceReviewSchema = new Schema<IPerformanceReview>(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
      index: true,
    },
    reviewerId: {
      type: Schema.Types.ObjectId,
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
  },
  {
    timestamps: true,
  }
);

PerformanceReviewSchema.index({ employeeId: 1, reviewYear: -1, reviewMonth: -1 });
PerformanceReviewSchema.index({ department: 1, reviewYear: -1, reviewMonth: -1 });
PerformanceReviewSchema.index({ reviewYear: -1, reviewMonth: -1, rating: -1 });

const PerformanceReview: Model<IPerformanceReview> = model<IPerformanceReview>(
  'performance_review',
  PerformanceReviewSchema
);

export default PerformanceReview;
