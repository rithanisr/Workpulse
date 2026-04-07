import React, { ReactNode, useMemo, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  ListItem,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gql, useMutation, useQuery } from '@apollo/client';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import BeachAccessRoundedIcon from '@mui/icons-material/BeachAccessRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import AddTaskIcon from '@mui/icons-material/AddTask';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useAppSnackbar } from './AppSnackbarProvider';

type SystemRole = 'Admin' | 'HR' | 'Employee';

type MenuItemConfig = {
  label: string;
  icon: ReactNode;
  roles: SystemRole[];
  route?: string;
  hint?: string;
};

const DRAWER_WIDTH = 250;

const GET_MY_NOTIFICATIONS = gql`
  query MyNotifications {
    myNotifications {
      id
      title
      message
      type
      actionUrl
      isRead
      createdAt
    }
    unreadNotificationCount
  }
`;

const GET_MY_PROFILE_SUMMARY = gql`
  query GetMyProfileSummary($id: ID!) {
    getData(id: $id) {
      id
      name
      profileImage
    }
  }
`;

const MARK_NOTIFICATION_READ = gql`
  mutation MarkNotificationRead($notificationId: ID!) {
    markNotificationRead(notificationId: $notificationId)
  }
`;

const MARK_ALL_NOTIFICATIONS_READ = gql`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead
  }
`;

const menuItems: MenuItemConfig[] = [
  { label: 'Dashboard', icon: <DashboardRoundedIcon />, roles: ['Admin', 'HR', 'Employee'], route: '/dashboard' },
  { label: 'Employees', icon: <GroupsRoundedIcon />, roles: ['Admin', 'HR'], route: '/employees' },
  { label: 'Attendance', icon: <EventAvailableRoundedIcon />, roles: ['Admin', 'HR', 'Employee'], route: '/attendance' },
  { label: 'My Leaves', icon: <BeachAccessRoundedIcon />, roles: ['Employee'], route: '/leave/my' },
  { label: 'Leave Requests', icon: <BeachAccessRoundedIcon />, roles: ['Admin', 'HR'], route: '/leave/approvals' },
  { label: 'Performance', icon: <TrendingUpRoundedIcon />, roles: ['Admin', 'HR', 'Employee'], route: '/performance' },
  { label: 'Settings', icon: <SettingsRoundedIcon />, roles: ['Admin'], route: '/settings' },
];

interface AppShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const AppShell: React.FC<AppShellProps> = ({ title, subtitle, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<null | HTMLElement>(null);
  const { showSnackbar } = useAppSnackbar();

  const role = (localStorage.getItem('role') as SystemRole) ?? 'Employee';
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName') ?? 'User';
  const userInitial = userName.charAt(0).toUpperCase() || 'U';
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  const {
    data: notificationData,
    refetch: refetchNotifications,
  } = useQuery(GET_MY_NOTIFICATIONS, {
    skip: !isAuthenticated,
    pollInterval: 30000,
  });

  const { data: profileData } = useQuery(GET_MY_PROFILE_SUMMARY, {
    variables: { id: userId },
    skip: !isAuthenticated || !userId,
    fetchPolicy: 'cache-and-network',
  });

  const [markNotificationRead] = useMutation(MARK_NOTIFICATION_READ);
  const [markAllNotificationsRead] = useMutation(MARK_ALL_NOTIFICATIONS_READ);

  const visibleItems = useMemo(
    () => menuItems.filter((item) => item.roles.includes(role)),
    [role]
  );

  const unreadCount = notificationData?.unreadNotificationCount ?? 0;
  const notifications = notificationData?.myNotifications ?? [];
  const isNotificationMenuOpen = Boolean(notificationAnchorEl);
  const profileImage = profileData?.getData?.profileImage ?? '';
  const resolvedUserName = profileData?.getData?.name ?? userName;
  const resolvedUserInitial = resolvedUserName.charAt(0).toUpperCase() || userInitial;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('role');
    showSnackbar('User Logout');
    navigate('/');
  };

  const handleNotificationOpen = async (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchorEl(event.currentTarget);
    if (isAuthenticated) {
      await refetchNotifications();
    }
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const drawerContent = (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #111b43 0%, #1c2758 100%)',
        color: '#f4f7ff',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 3, py: 3 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: '#899dff',
          }}
        >
          WorkPulse
        </Typography>
      </Box>

      <List sx={{ px: 1.5 }}>
        {visibleItems.map((item) => {
          const selected = item.route ? location.pathname === item.route : false;
          const content = (
            <ListItemButton
              selected={selected}
              disabled={!item.route}
              component={item.route ? Link : 'button'}
              to={item.route || ''}
              sx={{
                borderRadius: 3,
                mb: 0.75,
                color: '#dfe6ff',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(111, 135, 255, 0.18)',
                  color: '#ffffff',
                },
                '&.Mui-selected:hover': {
                  backgroundColor: 'rgba(111, 135, 255, 0.24)',
                },
                '&.Mui-disabled': {
                  color: 'rgba(223, 230, 255, 0.55)',
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );

          return item.route ? (
            <Box key={item.label}>{content}</Box>
          ) : (
            <Tooltip key={item.label} title={item.hint ?? 'Coming soon'} placement="right">
              <Box>{content}</Box>
            </Tooltip>
          );
        })}
      </List>

      <Box sx={{ mt: 'auto', p: 2 }}>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 2 }} />
        <Button
          fullWidth
          variant="outlined"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            color: '#f4f7ff',
            borderColor: 'rgba(255,255,255,0.2)',
            borderRadius: 3,
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        height: '100vh',
        p: { xs: 1.5 },
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)',
          backgroundColor: '#f7f9fc',
        }}
      >
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              position: 'relative',
              width: DRAWER_WIDTH,
              border: 'none',
              height: '100vh',
              overflow: 'hidden',
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              border: 'none',
              height: '100vh',
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
          <Box
            sx={{
              px: { xs: 2, md: 4 },
              py: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(255,255,255,0.78)',
              backdropFilter: 'blur(10px)',
              borderBottom: '1px solid rgba(15, 23, 42, 0.06)',
              flexShrink: 0,
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <IconButton sx={{ display: { xs: 'inline-flex', md: 'none' } }} onClick={() => setMobileOpen(true)}>
                <MenuRoundedIcon />
              </IconButton>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#1b274f' }}>
                  {title}
                </Typography>
                {subtitle && (
                  <Typography variant="body2" sx={{ color: '#6b7694' }}>
                    {subtitle}
                  </Typography>
                )}
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              {role === 'Admin' && (
                <Button
                  component={Link}
                  to="/createemployee"
                  variant="contained"
                  startIcon={<AddTaskIcon />}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    borderRadius: 999,
                    textTransform: 'none',
                    px: 2,
                    background: 'linear-gradient(135deg, #5878ff 0%, #3554d1 100%)',
                  }}
                >
                  Add Employee
                </Button>
              )}
              {/* <IconButton sx={{ color: '#607090' }}>
                <SearchRoundedIcon />
              </IconButton> */}
              <IconButton sx={{ color: '#607090' }} onClick={handleNotificationOpen}>
                <Badge badgeContent={unreadCount} color="error">
                  <NotificationsNoneRoundedIcon />
                </Badge>
              </IconButton>
              <Tooltip title={role === 'HR' || role === 'Employee' ? 'Open my profile' : resolvedUserName}>
                <Avatar
                  src={profileImage || undefined}
                  onClick={() => {
                    if (role === 'HR' || role === 'Employee') {
                      navigate('/profile');
                    }
                  }}
                  sx={{
                    bgcolor: '#6f87ff',
                    width: 38,
                    height: 38,
                    cursor: role === 'HR' || role === 'Employee' ? 'pointer' : 'default',
                  }}
                >
                  {resolvedUserInitial}
                </Avatar>
              </Tooltip>
            </Stack>
          </Box>

          <Box sx={{ flex: 1, minHeight: 0, p: { xs: 2, md: 4 }, overflowY: 'auto', overflowX: 'hidden' }}>
            {children}
          </Box>
        </Box>
      </Box>
      <Menu
        anchorEl={notificationAnchorEl}
        open={isNotificationMenuOpen}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            width: 380,
            maxWidth: 'calc(100vw - 24px)',
            mt: 1,
            borderRadius: 4,
            overflow: 'hidden',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 800, color: '#1b274f' }}>Notifications</Typography>
          <Button
            size="small"
            onClick={async () => {
              await markAllNotificationsRead();
              await refetchNotifications();
            }}
            disabled={!notifications.length}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Mark all read
          </Button>
        </Box>
        <Divider />
        <List sx={{ py: 0, maxHeight: 420, overflowY: 'auto' }}>
          {notifications.length === 0 && (
            <ListItem>
              <ListItemText primary="No notifications yet." secondary="Your updates will appear here." />
            </ListItem>
          )}
          {notifications.map((notification: any) => (
            <ListItemButton
              key={notification.id}
              alignItems="flex-start"
              onClick={async () => {
                await markNotificationRead({ variables: { notificationId: notification.id } });
                await refetchNotifications();
                handleNotificationClose();
                if (notification.actionUrl) {
                  navigate(notification.actionUrl);
                }
              }}
              sx={{
                alignItems: 'flex-start',
                backgroundColor: notification.isRead ? '#ffffff' : '#f6f8fe',
              }}
            >
              <ListItemText
                primary={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography sx={{ fontWeight: notification.isRead ? 600 : 800, color: '#1b274f' }}>
                      {notification.title}
                    </Typography>
                    {!notification.isRead && <Badge color="primary" variant="dot" />}
                  </Stack>
                }
                secondary={
                  <Box sx={{ mt: 0.5 }}>
                    <Typography variant="body2" sx={{ color: '#5d6a86' }}>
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
      </Menu>
    </Box>
  );
};

export default AppShell;
