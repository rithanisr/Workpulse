import {
  BestEmployeeOfMonthResponse,
  BestPerformerByDepartmentResponse,
  DepartmentPerformanceResponse,
  EmployeeReviewDashboardResponse,
} from './dashboardTypes';

const buildMonthLabel = (month: number, year: number) =>
  new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

export const getFallbackPerformanceOverview = (
  reviewMonth: number,
  reviewYear: number
): BestEmployeeOfMonthResponse & BestPerformerByDepartmentResponse & DepartmentPerformanceResponse => ({
  getBestEmployeeOfMonth: {
    employee: {
      id: 'demo-employee-of-month',
      name: 'Aarav Sharma',
      employeeId: 'EMP-DEMO-001',
      department: 'Engineering',
      designation: 'Senior Software Engineer',
      role: 'Employee',
    },
    averageRating: 4.8,
    reviewCount: 4,
    reviewMonth,
    reviewYear,
  },
  getBestPerformerByDepartment: [
    {
      department: 'Engineering',
      employee: {
        id: 'demo-eng-1',
        name: 'Aarav Sharma',
        employeeId: 'EMP-DEMO-001',
        department: 'Engineering',
        designation: 'Senior Software Engineer',
        role: 'Employee',
      },
      averageRating: 4.8,
      reviewCount: 4,
      reviewMonth,
      reviewYear,
    },
    {
      department: 'HR',
      employee: {
        id: 'demo-hr-1',
        name: 'Meena Iyer',
        employeeId: 'HR-DEMO-002',
        department: 'HR',
        designation: 'HR Manager',
        role: 'HR',
      },
      averageRating: 4.6,
      reviewCount: 3,
      reviewMonth,
      reviewYear,
    },
    {
      department: 'Sales',
      employee: {
        id: 'demo-sales-1',
        name: 'Ravi Kumar',
        employeeId: 'EMP-DEMO-003',
        department: 'Sales',
        designation: 'Sales Executive',
        role: 'Employee',
      },
      averageRating: 4.5,
      reviewCount: 3,
      reviewMonth,
      reviewYear,
    },
  ],
  getDepartmentPerformance: [
    { department: 'Engineering', averageRating: 4.4, reviewCount: 8 },
    { department: 'HR', averageRating: 4.2, reviewCount: 5 },
    { department: 'Sales', averageRating: 4.1, reviewCount: 6 },
    { department: 'Operations', averageRating: 3.9, reviewCount: 4 },
  ],
});

export const getFallbackEmployeePerformance = (
  employeeId: string,
  employeeName: string,
  reviewYear: number
): EmployeeReviewDashboardResponse => ({
  getEmployeeReviews: {
    reviews: [
      {
        id: 'demo-review-1',
        employeeId: {
          id: employeeId || 'demo-self',
          name: employeeName || 'Sample Employee',
          employeeId: 'EMP-DEMO-SELF',
          department: 'Engineering',
          designation: 'Software Engineer',
          role: 'Employee',
        },
        reviewerId: {
          id: 'demo-reviewer-1',
          name: 'Priya Nair',
          employeeId: 'HR-DEMO-010',
          department: 'HR',
          designation: 'HR Manager',
          role: 'HR',
        },
        department: 'Engineering',
        designation: 'Software Engineer',
        rating: 4.5,
        feedbackComments: 'Consistently delivers sprint tasks on time and collaborates well with the team.',
        reviewMonth: 1,
        reviewYear,
        createdAt: new Date(reviewYear, 0, 28).toISOString(),
      },
      {
        id: 'demo-review-2',
        employeeId: {
          id: employeeId || 'demo-self',
          name: employeeName || 'Sample Employee',
          employeeId: 'EMP-DEMO-SELF',
          department: 'Engineering',
          designation: 'Software Engineer',
          role: 'Employee',
        },
        reviewerId: {
          id: 'demo-reviewer-2',
          name: 'Rahul Menon',
          employeeId: 'EMP-DEMO-MGR',
          department: 'Engineering',
          designation: 'Engineering Manager',
          role: 'Employee',
        },
        department: 'Engineering',
        designation: 'Software Engineer',
        rating: 4.7,
        feedbackComments: 'Showed strong ownership in resolving production issues and improving code quality.',
        reviewMonth: 2,
        reviewYear,
        createdAt: new Date(reviewYear, 1, 27).toISOString(),
      },
    ],
    monthlyTrend: [
      { label: buildMonthLabel(1, reviewYear), month: 1, year: reviewYear, averageRating: 4.2, reviewCount: 1 },
      { label: buildMonthLabel(2, reviewYear), month: 2, year: reviewYear, averageRating: 4.5, reviewCount: 1 },
      { label: buildMonthLabel(3, reviewYear), month: 3, year: reviewYear, averageRating: 4.7, reviewCount: 1 },
    ],
    designationBreakdown: [
      { designation: 'Software Engineer', averageRating: 4.5, reviewCount: 2 },
      { designation: 'Developer', averageRating: 4.3, reviewCount: 1 },
    ],
  },
});
