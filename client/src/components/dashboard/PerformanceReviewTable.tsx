import React from 'react';
import {
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { PerformanceReviewItem } from './dashboardTypes';

interface PerformanceReviewTableProps {
  reviews: PerformanceReviewItem[];
}

const formatReviewPeriod = (month: number, year: number) =>
  new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

const PerformanceReviewTable: React.FC<PerformanceReviewTableProps> = ({ reviews }) => {
  return (
    <TableContainer
      component={Paper}
      sx={{
        borderRadius: 4,
        border: '1px solid rgba(15, 23, 42, 0.05)',
        boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
      }}
    >
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Employee</TableCell>
            <TableCell>Reviewer</TableCell>
            <TableCell>Department</TableCell>
            <TableCell>Rating</TableCell>
            <TableCell>Period</TableCell>
            <TableCell>Feedback</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reviews.map((review) => (
            <TableRow key={review.id}>
              <TableCell>{review.employeeId?.name ?? 'Unknown'}</TableCell>
              <TableCell>{review.reviewerId?.name ?? 'Unknown'}</TableCell>
              <TableCell>{review.department}</TableCell>
              <TableCell>
                <Chip label={`${review.rating.toFixed(1)} / 5`} color="primary" size="small" variant="outlined" />
              </TableCell>
              <TableCell>{formatReviewPeriod(review.reviewMonth, review.reviewYear)}</TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ color: '#5d6a86' }}>
                  {review.feedbackComments}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
          {reviews.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} align="center">
                No performance reviews available yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default PerformanceReviewTable;
