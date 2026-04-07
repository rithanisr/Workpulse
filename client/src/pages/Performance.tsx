import React, { useEffect, useMemo, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import {
  Alert,
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AppShell from '../components/AppShell';
import { useAppSnackbar } from '../components/AppSnackbarProvider';
import DashboardPerformanceCharts from '../components/dashboard/DashboardPerformanceCharts';
import DashboardPerformanceSpotlight from '../components/dashboard/DashboardPerformanceSpotlight';
import PerformanceReviewTable from '../components/dashboard/PerformanceReviewTable';
import {
  getFallbackEmployeePerformance,
  getFallbackPerformanceOverview,
} from '../components/dashboard/performanceFallback';
import {
  BestEmployeeOfMonthResponse,
  BestPerformerByDepartmentResponse,
  DepartmentPerformanceResponse,
  EmployeeDirectoryResponse,
  EmployeeReviewDashboardResponse,
} from '../components/dashboard/dashboardTypes';

const GET_PERFORMANCE_OVERVIEW = gql`
  query GetPerformanceOverview($reviewMonth: Int, $reviewYear: Int) {
    getBestEmployeeOfMonth(reviewMonth: $reviewMonth, reviewYear: $reviewYear) {
      employee {
        id
        name
        employeeId
        department
        designation
        role
      }
      averageRating
      reviewCount
      reviewMonth
      reviewYear
    }
    getBestPerformerByDepartment(reviewMonth: $reviewMonth, reviewYear: $reviewYear) {
      department
      averageRating
      reviewCount
      reviewMonth
      reviewYear
      employee {
        id
        name
        employeeId
        department
        designation
        role
      }
    }
    getDepartmentPerformance(reviewMonth: $reviewMonth, reviewYear: $reviewYear) {
      department
      averageRating
      reviewCount
    }
  }
`;

const GET_EMPLOYEE_REVIEWS = gql`
  query GetEmployeeReviews($employeeId: ID!) {
    getEmployeeReviews(employeeId: $employeeId) {
      reviews {
        id
        department
        designation
        rating
        feedbackComments
        reviewMonth
        reviewYear
        createdAt
        employeeId {
          id
          name
          employeeId
          department
          designation
          role
        }
        reviewerId {
          id
          name
          employeeId
          department
          designation
          role
        }
      }
      monthlyTrend {
        label
        month
        year
        averageRating
        reviewCount
      }
      designationBreakdown {
        designation
        averageRating
        reviewCount
      }
    }
  }
`;

const GET_EMPLOYEE_DIRECTORY = gql`
  query GetEmployeeDirectory {
    getAll(page: 1, limit: 500, role: "Employee") {
      users {
        id
        name
        employeeId
        department
        designation
      }
    }
  }
`;

const GET_MY_PROFILE = gql`
  query GetMyProfile($id: ID!) {
    getData(id: $id) {
      id
      name
      designation
    }
  }
`;

const ADD_PERFORMANCE_REVIEW = gql`
  mutation AddPerformanceReview($input: AddPerformanceReviewInput!) {
    addPerformanceReview(input: $input) {
      id
      rating
      feedbackComments
      reviewMonth
      reviewYear
      employeeId {
        id
        name
      }
      reviewerId {
        id
        name
      }
    }
  }
`;

const currentDate = new Date();

const Performance: React.FC = () => {
  const role = localStorage.getItem('role') ?? 'Employee';
  const userId = localStorage.getItem('userId') ?? '';
  const { showSnackbar } = useAppSnackbar();

  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [reviewMonth, setReviewMonth] = useState(currentDate.getMonth() + 1);
  const [reviewYear, setReviewYear] = useState(currentDate.getFullYear());
  const [rating, setRating] = useState('5');
  const [feedbackComments, setFeedbackComments] = useState('');
  const [formEmployeeId, setFormEmployeeId] = useState('');

  const overviewQuery = useQuery<
    BestEmployeeOfMonthResponse & BestPerformerByDepartmentResponse & DepartmentPerformanceResponse
  >(GET_PERFORMANCE_OVERVIEW, {
    variables: { reviewMonth, reviewYear },
    skip: !userId,
  });

  const myProfileQuery = useQuery(GET_MY_PROFILE, {
    variables: { id: userId },
    skip: !userId,
  });

  const employeeDirectoryQuery = useQuery<EmployeeDirectoryResponse>(GET_EMPLOYEE_DIRECTORY, {
    skip: !userId,
  });

  const employeeReviewQuery = useQuery<EmployeeReviewDashboardResponse>(GET_EMPLOYEE_REVIEWS, {
    variables: { employeeId: role === 'Employee' ? userId : selectedEmployeeId },
    skip: !userId || (role !== 'Employee' && !selectedEmployeeId),
  });

  const [addPerformanceReview, { loading: addReviewLoading }] = useMutation(ADD_PERFORMANCE_REVIEW);

  const employees = employeeDirectoryQuery.data?.getAll?.users ?? [];
  const isManager = useMemo(
    () =>
      String(myProfileQuery.data?.getData?.designation ?? '')
        .toLowerCase()
        .includes('manager'),
    [myProfileQuery.data]
  );
  const canReview = role === 'Admin' || role === 'HR' || isManager;

  useEffect(() => {
    if (employees.length > 0 && !formEmployeeId && canReview) {
      setFormEmployeeId(employees[0].id);
    }

    if (role !== 'Employee' && employees.length > 0 && !selectedEmployeeId) {
      setSelectedEmployeeId(employees[0].id);
    }
  }, [canReview, employees, formEmployeeId, role, selectedEmployeeId]);

  const isLoading =
    overviewQuery.loading ||
    employeeDirectoryQuery.loading ||
    myProfileQuery.loading ||
    employeeReviewQuery.loading;

  const error =
    overviewQuery.error ||
    employeeDirectoryQuery.error ||
    myProfileQuery.error ||
    employeeReviewQuery.error;

  const reviews = employeeReviewQuery.data?.getEmployeeReviews?.reviews ?? [];
  const monthlyTrend = employeeReviewQuery.data?.getEmployeeReviews?.monthlyTrend ?? [];
  const designationBreakdown = employeeReviewQuery.data?.getEmployeeReviews?.designationBreakdown ?? [];
  const fallbackOverview = useMemo(
    () => getFallbackPerformanceOverview(reviewMonth, reviewYear),
    [reviewMonth, reviewYear]
  );
  const fallbackEmployeeReviews = useMemo(
    () =>
      getFallbackEmployeePerformance(
        role === 'Employee' ? userId : selectedEmployeeId || 'demo-employee',
        localStorage.getItem('userName') ?? 'Sample Employee',
        reviewYear
      ).getEmployeeReviews,
    [reviewYear, role, selectedEmployeeId, userId]
  );
  const hasOverviewData =
    Boolean(overviewQuery.data?.getBestEmployeeOfMonth?.employee) ||
    (overviewQuery.data?.getBestPerformerByDepartment?.length ?? 0) > 0 ||
    (overviewQuery.data?.getDepartmentPerformance?.length ?? 0) > 0;
  const resolvedOverview = hasOverviewData ? overviewQuery.data ?? fallbackOverview : fallbackOverview;
  const resolvedEmployeeReviews =
    reviews.length > 0 || monthlyTrend.length > 0 || designationBreakdown.length > 0
      ? {
        reviews,
        monthlyTrend,
        designationBreakdown,
      }
      : fallbackEmployeeReviews;

  const handleAddReview = async () => {
    const employeeId = formEmployeeId || selectedEmployeeId;
    if (!employeeId || !feedbackComments.trim()) {
      showSnackbar('Employee and feedback are required', 'warning');
      return;
    }

    await addPerformanceReview({
      variables: {
        input: {
          employeeId,
          rating: Number(rating),
          feedbackComments: feedbackComments.trim(),
          reviewMonth,
          reviewYear,
        },
      },
    });

    showSnackbar('Performance review added', 'success');
    setFeedbackComments('');
    setRating('5');
    setSelectedEmployeeId(employeeId);

    await Promise.all([
      overviewQuery.refetch({ reviewMonth, reviewYear }),
      employeeReviewQuery.refetch({ employeeId }),
    ]);
  };

  return (
    <AppShell
      title="Performance"
      subtitle={
        role === 'Employee'
          ? 'Track your performance insights and recognition'
          : 'Review, monitor, and recognize team performance'
      }
    >
      <Stack spacing={3}>
        {isLoading && (
          <Stack spacing={2}>
            <Skeleton variant="rounded" height={260} />
            <Skeleton variant="rounded" height={360} />
          </Stack>
        )}

        {error && <Alert severity="error">{error.message}</Alert>}

        {!isLoading && !error && (
          <>
            {/* <DashboardPerformanceSpotlight
              bestEmployee={resolvedOverview.getBestEmployeeOfMonth}
              departmentBestPerformers={resolvedOverview.getBestPerformerByDepartment}
            />

            <DashboardPerformanceCharts
              departmentPerformance={resolvedOverview.getDepartmentPerformance}
              monthlyTrend={resolvedEmployeeReviews.monthlyTrend}
              designationBreakdown={resolvedEmployeeReviews.designationBreakdown}
              isEmployeeView={role === 'Employee'}
            /> */}

            {canReview && (
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: '1px solid rgba(15, 23, 42, 0.05)',
                  boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
                }}
              >
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
                      Add Performance Review
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#66738f' }}>
                      Admin, HR, and managers can submit monthly performance reviews.
                    </Typography>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel id="review-employee-label">Employee</InputLabel>
                        <Select
                          labelId="review-employee-label"
                          value={formEmployeeId}
                          label="Employee"
                          onChange={(event) => {
                            setFormEmployeeId(event.target.value);
                            setSelectedEmployeeId(event.target.value);
                          }}
                        >
                          {employees.map((employee) => (
                            <MenuItem key={employee.id} value={employee.id}>
                              {employee.name} {employee.employeeId ? `(${employee.employeeId})` : ''}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Rating"
                        inputProps={{ min: 1, max: 5, step: 0.1 }}
                        value={rating}
                        onChange={(event) => setRating(event.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel id="review-month-label">Review Month</InputLabel>
                        <Select
                          labelId="review-month-label"
                          value={String(reviewMonth)}
                          label="Review Month"
                          onChange={(event) => setReviewMonth(Number(event.target.value))}
                        >
                          {Array.from({ length: 12 }).map((_, index) => (
                            <MenuItem key={index + 1} value={String(index + 1)}>
                              {new Date(2026, index, 1).toLocaleDateString(undefined, { month: 'long' })}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Review Year"
                        value={reviewYear}
                        onChange={(event) => setReviewYear(Number(event.target.value))}
                      />
                    </Grid>
                    <Grid item xs={12} md={9}>
                      <TextField
                        fullWidth
                        multiline
                        minRows={4}
                        label="Feedback Comments"
                        value={feedbackComments}
                        onChange={(event) => setFeedbackComments(event.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} md={12}>
                      <Button
                        variant="contained"
                        onClick={handleAddReview}
                        disabled={addReviewLoading}
                        sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
                      >
                        {addReviewLoading ? 'Saving Review...' : 'Add Performance Review'}
                      </Button>
                    </Grid>
                  </Grid>
                </Stack>
              </Paper>
            )}

            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 1.5 }}>
                {role === 'Employee' ? 'My Reviews' : 'Selected Employee Reviews'}
              </Typography>
              <PerformanceReviewTable reviews={resolvedEmployeeReviews.reviews} />
            </Box>
          </>
        )}
      </Stack>
    </AppShell>
  );
};

export default Performance;
