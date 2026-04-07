import React from 'react';
import { Badge, Box, Button, Chip, List, ListItemButton, ListItemText, Paper, Stack, Typography } from '@mui/material';
import { useMutation } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { gql } from '@apollo/client';
import { DashboardNotification } from './dashboardTypes';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

const MARK_NOTIFICATION_READ = gql`
  mutation MarkNotificationRead($notificationId: ID!) {
    markNotificationRead(notificationId: $notificationId)
  }
`;

interface DashboardNotificationPanelProps {
  notifications: DashboardNotification[];
  unreadCount: number;
  onRefresh: () => Promise<void>;
}

const typeColorMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  info: 'primary',
  success: 'success',
  warning: 'warning',
  alert: 'error',
};

const typeIconMap: Record<string, React.ReactNode> = {
  info: <InfoOutlinedIcon fontSize="small" />,
  success: <CelebrationRoundedIcon fontSize="small" />,
  warning: <WarningAmberRoundedIcon fontSize="small" />,
  alert: <ErrorOutlineRoundedIcon fontSize="small" />,
};

const typeAccentMap: Record<string, string> = {
  info: '#3554d1',
  success: '#0f9d58',
  warning: '#f59e0b',
  alert: '#ef4444',
};

const DashboardNotificationPanel: React.FC<DashboardNotificationPanelProps> = ({
  notifications,
  unreadCount,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const [markNotificationRead] = useMutation(MARK_NOTIFICATION_READ);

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
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              backgroundColor: '#eef2ff',
              color: '#3554d1',
            }}
          >
            <CampaignRoundedIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
              Activity & Notifications
            </Typography>
            <Typography variant="body2" sx={{ color: '#66738f' }}>
              Live updates that need attention or follow-up.
            </Typography>
          </Box>
        </Stack>
        <Badge badgeContent={unreadCount} color="error">
          <Chip label="Unread" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
        </Badge>
      </Stack>

      {notifications.length === 0 ? (
        <Typography variant="body2" sx={{ color: '#66738f' }}>
          No dashboard activity right now.
        </Typography>
      ) : (
        <List sx={{ maxHeight: 340, overflowY: 'auto', py: 0 }}>
          {notifications.map((notification) => (
            <ListItemButton
              key={notification.id}
              onClick={async () => {
                await markNotificationRead({ variables: { notificationId: notification.id } });
                await onRefresh();
                if (notification.actionUrl) {
                  navigate(notification.actionUrl);
                }
              }}
              sx={{
                borderRadius: 3,
                mb: 1,
                alignItems: 'flex-start',
                border: '1px solid rgba(15, 23, 42, 0.05)',
                backgroundColor: notification.isRead ? '#ffffff' : '#f6f8fe',
              }}
            >
              <ListItemText
                primary={
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 0.75 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        backgroundColor: `${typeAccentMap[notification.type] ?? '#3554d1'}14`,
                        color: typeAccentMap[notification.type] ?? '#3554d1',
                      }}
                    >
                      {typeIconMap[notification.type] ?? <InfoOutlinedIcon fontSize="small" />}
                    </Box>
                    <Typography sx={{ fontWeight: 700, color: '#1b274f' }}>{notification.title}</Typography>
                    <Chip
                      label={notification.type}
                      size="small"
                      color={typeColorMap[notification.type] ?? 'default'}
                      variant="outlined"
                    />
                  </Stack>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" sx={{ color: '#5d6a86', mb: 0.75 }}>
                      {notification.message}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#8b95ac' }}>
                      {new Date(notification.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                }
              />
            </ListItemButton>
          ))}
        </List>
      )}

      {notifications.length > 0 && (
        <Button
          variant="text"
          sx={{ mt: 1.5, textTransform: 'none', fontWeight: 700 }}
          onClick={onRefresh}
        >
          Refresh Activity
        </Button>
      )}
    </Paper>
  );
};

export default DashboardNotificationPanel;
