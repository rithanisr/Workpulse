import React from 'react';
import { Button, Paper, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { PendingActionItem } from './dashboardTypes';

interface DashboardPendingActionsProps {
  items: PendingActionItem[];
}

const DashboardPendingActions: React.FC<DashboardPendingActionsProps> = ({ items }) => {
  const navigate = useNavigate();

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
        Pending Actions
      </Typography>
      <Typography variant="body2" sx={{ color: '#66738f', mb: 2 }}>
        Items that need immediate review from Admin or HR.
      </Typography>

      {items.length === 0 ? (
        <Typography variant="body2" sx={{ color: '#66738f' }}>
          No pending actions right now.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {items.map((item) => (
            <Paper
              key={item.id}
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
                borderColor: 'rgba(53, 84, 209, 0.12)',
                backgroundColor: '#f9fbff',
              }}
            >
              <Typography sx={{ fontWeight: 700, color: '#1b274f' }}>{item.employeeName}</Typography>
              <Typography variant="body2" sx={{ color: '#66738f', mb: 1.5 }}>
                {item.label}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate(item.actionUrl)}
                sx={{
                  borderRadius: 999,
                  textTransform: 'none',
                  fontWeight: 700,
                  borderColor: 'rgba(53, 84, 209, 0.3)',
                }}
              >
                Navigate
              </Button>
            </Paper>
          ))}
        </Stack>
      )}
    </Paper>
  );
};

export default DashboardPendingActions;
