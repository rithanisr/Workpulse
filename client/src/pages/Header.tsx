import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import employees from '../image/employees.png';

const highlights = [
  { label: 'Dashboard Analytics', icon: <InsightsRoundedIcon /> },
  { label: 'Employee Records', icon: <GroupsRoundedIcon /> },
  { label: 'RBAC Security', icon: <ShieldRoundedIcon /> },
];

const Header: React.FC = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
       
        py: { xs: 3, md: 15 },
      }}
    >
      <Container maxWidth="xl">
        <Paper
          elevation={0}
          sx={{
            borderRadius: 6,
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)',
          }}
        >
          <Grid container>
            <Grid item xs={12} lg={5}>
              <Box
                sx={{
                  height: '100%',
                  p: { xs: 3, md: 5 },
                  color: '#f4f7ff',
                  background: 'linear-gradient(180deg, #111b43 0%, #1c2758 100%)',
                }}
              >
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: '-0.04em',
                    color: '#6f87ff',
                    mb: 4,
                  }}
                >
                  WorkPulse
                </Typography>

                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: '-0.05em',
                    lineHeight: 1.05,
                    mb: 2,
                    fontSize: { xs: '2.5rem', md: '3.4rem' },
                  }}
                >
                  Employee management that feels like a real control center.
                </Typography>

                <Typography variant="body1" sx={{ color: 'rgba(244,247,255,0.78)', maxWidth: 520, mb: 4 }}>
                  Manage employees, HR operations, analytics, and self-service updates in one role-based system with
                  a cleaner dashboard-inspired interface.
                </Typography>

                <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap sx={{ mb: 4 }}>
                  {highlights.map((item) => (
                    <Chip
                      key={item.label}
                      icon={item.icon}
                      label={item.label}
                      sx={{
                        px: 1,
                        color: '#eef3ff',
                        backgroundColor: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        '& .MuiChip-icon': {
                          color: '#a8b8ff',
                        },
                      }}
                    />
                  ))}
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    component={Link}
                    to="/login"
                    variant="contained"
                    startIcon={<LoginIcon />}
                    disableElevation
                    disableRipple
                    sx={{
                      borderRadius: 999,
                      px: 3,
                      py: 1.4,
                      textTransform: 'none',
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, #5878ff 0%, #3554d1 100%)',
                    }}
                  >
                    Login
                  </Button>
                  
                </Stack>
              </Box>
            </Grid>

            <Grid item xs={12} lg={7}>
              <Box
                sx={{
                  height: '100%',
                  p: { xs: 3, md: 5 },
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(244,247,255,0.9) 100%)',
                }}
              >
                <Box sx={{ width: '100%', maxWidth: 760 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2, md: 3 },
                      borderRadius: 5,
                      backgroundColor: '#ffffff',
                      border: '1px solid #e4e9f4',
                      boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    <Grid container spacing={3} alignItems="center">
                      <Grid item xs={12} md={6}>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1b274f', mb: 1.5 }}>
                          Welcome to your workspace
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#66738f', mb: 3 }}>
                          Built for Admin, HR, and Employee flows with the same polished dashboard language across the
                          whole system.
                        </Typography>

                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                            gap: 2,
                          }}
                        >
                          {[
                            { label: 'Employees', value: '223' },
                            { label: 'Departments', value: '12' },
                            { label: 'Active Today', value: '187' },
                            { label: 'HR Users', value: '14' },
                          ].map((item) => (
                            <Box
                              key={item.label}
                              sx={{
                                p: 2,
                                borderRadius: 3,
                                backgroundColor: '#f6f8fe',
                                border: '1px solid #e4e9f4',
                              }}
                            >
                              <Typography variant="body2" sx={{ color: '#6b7694' }}>
                                {item.label}
                              </Typography>
                              <Typography variant="h5" sx={{ fontWeight: 800, color: '#1b274f', mt: 0.5 }}>
                                {item.value}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Box
                          component="img"
                          src={employees}
                          alt="Employee Management"
                          sx={{
                            width: '100%',
                            height: 'auto',
                            objectFit: 'cover',
                            borderRadius: 4,
                            backgroundColor: '#eef2fb',
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

export default Header;
