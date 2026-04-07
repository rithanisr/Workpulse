  import React from 'react';
  import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
  import { AvailabilityItem } from './dashboardTypes';

  interface DashboardAvailabilityWidgetProps {
    items: AvailabilityItem[];
  }

  const DashboardAvailabilityWidget: React.FC<DashboardAvailabilityWidgetProps> = ({ items }) => {
    return (
      <Paper
        sx={{
          p: 3,
          borderRadius: 4,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid rgba(15, 23, 42, 0.05)',
          boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
          background: 'linear-gradient(180deg, #ffffff 0%, #fbfcff 100%)',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
          Team Availability
        </Typography>
        <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
          Department-wise availability snapshot for today's planning.
        </Typography>

        {items.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#66738f' }}>
            No department availability data.
          </Typography>
        ) : (
          <Stack spacing={1.5}
            sx={{
    flex: 1,
    overflowY: 'auto',
    maxHeight: 400, 
    pr: 1,
  }}
          >
            {items.map((item) => {
              const total = item.present + item.onLeave + item.absent;
              const presentRatio = total > 0 ? item.present / total : 0;

              return (
                <Paper
                  key={item.department}
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    borderColor: 'rgba(15, 23, 42, 0.08)',
                    backgroundColor: '#f9fbff',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography sx={{ fontWeight: 700, color: '#1b274f' }}>{item.department}</Typography>
                    {presentRatio < 0.5 && <Chip size="small" color="warning" label="Low Availability" />}
                  </Stack>
                  <Box
                    sx={{
                      height: 8,
                      borderRadius: 999,
                      backgroundColor: '#ebf0fb',
                      overflow: 'hidden',
                      mb: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: `${Math.max(presentRatio * 100, 4)}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: 'linear-gradient(90deg, #3554d1 0%, #6d83eb 100%)',
                      }}
                    />
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip size="small" color="success" variant="outlined" label={`Present ${item.present}`} />
                    <Chip size="small" color="warning" variant="outlined" label={`Leave ${item.onLeave}`} />
                    <Chip size="small" color="error" variant="outlined" label={`Absent ${item.absent}`} />
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Paper>
    );
  };

  export default DashboardAvailabilityWidget;
