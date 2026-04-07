import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppSnackbar } from '../AppSnackbarProvider';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import HowToRegRoundedIcon from '@mui/icons-material/HowToRegRounded';

interface DashboardQuickActionsProps {
  role: string;
}

const DashboardQuickActions: React.FC<DashboardQuickActionsProps> = ({ role }) => {
  const navigate = useNavigate();
  const { showSnackbar } = useAppSnackbar();

  const actions = [
    {
      label: 'Approve Leaves',
      visible: role === 'Admin' || role === 'HR',
      onClick: () => navigate('/leave/approvals'),
      icon: <EventAvailableRoundedIcon fontSize="small" />,
      accent: '#3554d1',
    },
    {
      label: 'View Attendance',
      visible: true,
      onClick: () => navigate('/attendance'),
      icon: <HowToRegRoundedIcon fontSize="small" />,
      accent: '#0f9d58',
    },
    {
      label: 'Add Announcement',
      visible: true,
      onClick: () => showSnackbar('Announcement module coming soon', 'info'),
      icon: <CampaignRoundedIcon fontSize="small" />,
      accent: '#f59e0b',
    },
  ].filter((item) => item.visible);

  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 4,
        height: '80%',
        border: '1px solid rgba(15, 23, 42, 0.05)',
        boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
        background: 'linear-gradient(180deg, #ffffff 0%, #fbfcff 100%)',
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 0.5 }}>
        Quick Actions
      </Typography>
      <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
        Fast access to the most common team workflows.
      </Typography>
      <Stack spacing={1.5}>
        {actions.map((action) => (
          <Button
            key={action.label}
            variant="outlined"
            onClick={action.onClick}
            sx={{
              justifyContent: 'space-between',
              borderRadius: 3,
              textTransform: 'none',
              fontWeight: 700,
              py: 1.25,
              px: 1.5,
              borderColor: `${action.accent}22`,
              color: '#1b274f',
              backgroundColor: `${action.accent}08`,
              '&:hover': {
                borderColor: `${action.accent}55`,
                backgroundColor: `${action.accent}12`,
              },
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  backgroundColor: `${action.accent}16`,
                  color: action.accent,
                }}
              >
                {action.icon}
              </Box>
              <Typography sx={{ fontWeight: 700, color: '#1b274f' }}>{action.label}</Typography>
            </Stack>
            <Typography sx={{ color: action.accent, fontWeight: 800 }}>Go</Typography>
          </Button>
        ))}
      </Stack>
    </Paper>
  );
};

export default DashboardQuickActions;
