import React from 'react';
import { Avatar, Box, Chip, Paper, Stack, Typography } from '@mui/material';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import {
  DepartmentBestPerformer,
  PerformanceUserSummary,
} from './dashboardTypes';

interface DashboardPerformanceSpotlightProps {
  bestEmployee: {
    employee: PerformanceUserSummary | null;
    averageRating: number;
    reviewCount: number;
    reviewMonth: number;
    reviewYear: number;
  };
  departmentBestPerformers: DepartmentBestPerformer[];
}

const formatReviewPeriod = (month: number, year: number) =>
  new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

const DashboardPerformanceSpotlight: React.FC<DashboardPerformanceSpotlightProps> = ({
  bestEmployee,
  departmentBestPerformers,
}) => {
  const topPerformer = bestEmployee.employee;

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
      <Stack spacing={3}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between">
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
              Performance Spotlight
            </Typography>
            <Typography variant="body2" sx={{ color: '#66738f' }}>
              Employee of the month and best performers by department.
            </Typography>
          </Box>
          <Chip
            icon={<EmojiEventsRoundedIcon />}
            label={formatReviewPeriod(bestEmployee.reviewMonth, bestEmployee.reviewYear)}
            color="primary"
            variant="outlined"
          />
        </Stack>

        <Box
          sx={{
            p: 2.5,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #2f4ed2 0%, #6f87ff 100%)',
            color: '#ffffff',
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
            <Avatar sx={{ width: 54, height: 54, bgcolor: 'rgba(255,255,255,0.16)' }}>
              <EmojiEventsRoundedIcon />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.78)', letterSpacing: '0.08em' }}>
                Employee of the Month
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {topPerformer?.name ?? 'No reviews yet'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.86)' }}>
                {topPerformer?.designation ?? 'Awaiting completed reviews'}
              </Typography>
            </Box>
            <Stack alignItems={{ xs: 'flex-start', sm: 'flex-end' }}>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {bestEmployee.averageRating.toFixed(2)}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)' }}>
                Avg. Rating • {bestEmployee.reviewCount} reviews
              </Typography>
            </Stack>
          </Stack>
        </Box>

        <Stack spacing={1.25}>
          {departmentBestPerformers.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#66738f' }}>
              No department performance reviews available yet.
            </Typography>
          ) : (
            departmentBestPerformers.map((performer) => (
              <Paper
                key={performer.department}
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  borderColor: 'rgba(53, 84, 209, 0.12)',
                  backgroundColor: '#f9fbff',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
                  <Box>
                    <Typography sx={{ fontWeight: 700, color: '#1b274f' }}>{performer.department}</Typography>
                    <Typography variant="body2" sx={{ color: '#66738f' }}>
                      Best Performer: {performer.employee?.name ?? 'Not available'}
                    </Typography>
                  </Box>
                  <Chip
                    icon={<StarRoundedIcon />}
                    label={`${performer.averageRating.toFixed(2)} / 5`}
                    color="success"
                    variant="outlined"
                  />
                </Stack>
              </Paper>
            ))
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default DashboardPerformanceSpotlight;
