import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DashboardAnalyticsPanelProps {
  presentToday: number;
  onLeaveToday: number;
  absentToday: number;
  weeklyTrend: Array<{ label: string; present: number; leave: number; absent: number }>;
}

const DashboardAnalyticsPanel: React.FC<DashboardAnalyticsPanelProps> = ({
  presentToday,
  onLeaveToday,
  absentToday,
  weeklyTrend,
}) => {
  const todayChartData = [
    { name: 'Present', value: presentToday, color: '#2e7d32' },
    { name: 'On Leave', value: onLeaveToday, color: '#ed6c02' },
    { name: 'Absent', value: absentToday, color: '#d32f2f' },
  ];

  return (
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
        Attendance Analytics
      </Typography>
      <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
        Visual summary of today's workforce status and the last 7 days.
      </Typography>

      <Stack spacing={3}>
        {/* <Box
          sx={{
            p: 2,
            borderRadius: 3,
            backgroundColor: '#f9fbff',
            border: '1px solid rgba(15, 23, 42, 0.05)',
          }}
        >
          <Typography variant="subtitle2" sx={{ color: '#66738f', mb: 1.5 }}>
            Present vs Leave vs Absent (Today)
          </Typography>
          <Box sx={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={todayChartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={94}
                  paddingAngle={3}
                >
                  {todayChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        </Box> */}

        <Box
          sx={{
            p: 2,
            borderRadius: 3,
            backgroundColor: '#f9fbff',
            border: '1px solid rgba(15, 23, 42, 0.05)',
          }}
        >
          <Typography variant="subtitle2" sx={{ color: '#66738f', mb: 1.5 }}>
            Weekly Attendance Trend (Last 7 Days)
          </Typography>
          <Box sx={{ width: '100%', height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend verticalAlign="top" />
                <Bar dataKey="present" name="Present" fill="#3554d1" radius={[8, 8, 0, 0]} />
                <Bar dataKey="leave" name="On Leave" fill="#ed6c02" radius={[8, 8, 0, 0]} />
                <Bar dataKey="absent" name="Absent" fill="#d32f2f" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
};

export default DashboardAnalyticsPanel;
