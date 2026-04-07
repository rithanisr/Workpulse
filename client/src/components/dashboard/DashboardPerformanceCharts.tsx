import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DepartmentPerformanceStat,
  DesignationPerformancePoint,
  MonthlyPerformancePoint,
} from './dashboardTypes';

interface DashboardPerformanceChartsProps {
  departmentPerformance: DepartmentPerformanceStat[];
  monthlyTrend?: MonthlyPerformancePoint[];
  designationBreakdown?: DesignationPerformancePoint[];
  isEmployeeView?: boolean;
}

const DashboardPerformanceCharts: React.FC<DashboardPerformanceChartsProps> = ({
  departmentPerformance,
  monthlyTrend = [],
  designationBreakdown = [],
  isEmployeeView = false,
}) => {
  return (
    <Stack spacing={2}>
      <Paper
        sx={{
          p: 3,
          borderRadius: 4,
          border: '1px solid rgba(15, 23, 42, 0.05)',
          boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
          background: 'linear-gradient(180deg, #ffffff 0%, #fbfcff 100%)',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
          Department Performance
        </Typography>
        <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
          Average performance rating across departments for the selected month.
        </Typography>
        <Box sx={{ height: 300 }}>
          <ResponsiveContainer width="60%" height="100%">
            <BarChart data={departmentPerformance}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="department" />
              <YAxis domain={[0, 5]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="averageRating" name="Average Rating" fill="#3554d1" radius={[10, 10, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {isEmployeeView && (
        <Stack direction={{ xs: 'column', xl: 'row' }} spacing={2}>
          <Paper
            sx={{
              flex: 1,
              p: 3,
              borderRadius: 4,
              border: '1px solid rgba(15, 23, 42, 0.05)',
              boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
              background: 'linear-gradient(180deg, #ffffff 0%, #fbfcff 100%)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
              Monthly Performance Trend
            </Typography>
            <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
              Average rating over time for the logged-in employee.
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="averageRating"
                    name="Average Rating"
                    stroke="#0f9d58"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>

          <Paper
            sx={{
              flex: 1,
              p: 3,
              borderRadius: 4,
              border: '1px solid rgba(15, 23, 42, 0.05)',
              boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
              background: 'linear-gradient(180deg, #ffffff 0%, #fbfcff 100%)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
              Designation-wise Reviews
            </Typography>
            <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
              Average rating grouped by designation snapshots across reviews.
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="80%" height="100%">
                <BarChart data={designationBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="designation" />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="averageRating" name="Average Rating" fill="#f59e0b" radius={[10, 10, 0, 0]}  barSize={30}/>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Stack>
      )}
    </Stack>
  );
};

export default DashboardPerformanceCharts;
