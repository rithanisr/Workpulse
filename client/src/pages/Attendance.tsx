import React, { useMemo } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { gql, useMutation, useQuery } from '@apollo/client';
import AppShell from '../components/AppShell';
import { useAppSnackbar } from '../components/AppSnackbarProvider';
import { formatTimeDisplay, getAttendancePolicy, getLateThresholdMinutes } from '../lib/systemSettings';

const MY_ATTENDANCE = gql`
  query MyAttendance {
    myAttendance {
      id
      date
      checkIn
      checkOut
      createdAt
      updatedAt
      userId {
        id
        name
        email
        role
      }
    }
  }
`;

const TEAM_ATTENDANCE = gql`
  query TeamAttendance {
    teamAttendance {
      id
      date
      checkIn
      checkOut
      createdAt
      updatedAt
      userId {
        id
        name
        email
        role
        employeeId
        designation
        departmentId
      }
    }
  }
`;

const CHECK_IN = gql`
  mutation CheckIn {
    checkIn {
      id
      date
      checkIn
      checkOut
    }
  }
`;

const CHECK_OUT = gql`
  mutation CheckOut {
    checkOut {
      id
      date
      checkIn
      checkOut
    }
  }
`;

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString() : '-');
const formatTime = (value?: string | null) => (value ? new Date(value).toLocaleTimeString() : '-');
const getMinutesFromDate = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  return date.getHours() * 60 + date.getMinutes();
};

const getPunctualityStatus = (checkIn: string | null | undefined, lateThresholdMinutes: number) => {
  const minutes = getMinutesFromDate(checkIn);

  if (minutes === null) {
    return {
      label: 'Not Marked',
      color: 'default' as const,
    };
  }

  if (minutes > lateThresholdMinutes) {
    return {
      label: 'Late',
      color: 'warning' as const,
    };
  }

  return {
    label: 'On Time',
    color: 'success' as const,
  };
};

const isToday = (value?: string | null) => {
  if (!value) return false;
  const date = new Date(value);
  const today = new Date();

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

const Attendance: React.FC = () => {
  const role = localStorage.getItem('role') ?? 'Employee';
  const isEmployee = role === 'Employee';
  const { showSnackbar } = useAppSnackbar();
  const attendancePolicy = useMemo(() => getAttendancePolicy(), []);
  const lateThresholdMinutes = useMemo(() => getLateThresholdMinutes(), []);

  const {
    data: myAttendanceData,
    loading: myAttendanceLoading,
    error: myAttendanceError,
    refetch: refetchMyAttendance,
  } = useQuery(MY_ATTENDANCE, {
    skip: !isEmployee,
  });

  const {
    data: teamAttendanceData,
    loading: teamAttendanceLoading,
    error: teamAttendanceError,
    refetch: refetchTeamAttendance,
  } = useQuery(TEAM_ATTENDANCE, {
    skip: isEmployee,
  });

  const [runCheckIn, { loading: checkInLoading }] = useMutation(CHECK_IN);
  const [runCheckOut, { loading: checkOutLoading }] = useMutation(CHECK_OUT);

  const todayAttendance = useMemo(() => {
    if (!isEmployee) return null;
    return (myAttendanceData?.myAttendance ?? []).find((record: any) => isToday(record.date)) ?? null;
  }, [isEmployee, myAttendanceData]);

  const attendanceStatus = useMemo(() => {
    if (!todayAttendance?.checkIn) {
      return {
        label: 'Not Checked In',
        color: 'default' as const,
        description: 'You have not checked in today.',
      };
    }

    if (todayAttendance.checkIn && !todayAttendance.checkOut) {
      return {
        label: 'Checked In',
        color: 'warning' as const,
        description: `Checked in at ${formatTime(todayAttendance.checkIn)}.`,
      };
    }

    return {
      label: 'Checked Out',
      color: 'success' as const,
      description: `Checked in at ${formatTime(todayAttendance.checkIn)} and checked out at ${formatTime(todayAttendance.checkOut)}.`,
    };
  }, [todayAttendance]);

  const todayPunctuality = useMemo(
    () => getPunctualityStatus(todayAttendance?.checkIn, lateThresholdMinutes),
    [lateThresholdMinutes, todayAttendance]
  );

  const handleCheckIn = async () => {
    await runCheckIn();
    showSnackbar('Checked in successfully');
    await refetchMyAttendance();
  };

  const handleCheckOut = async () => {
    await runCheckOut();
    showSnackbar('Checked out successfully');
    await refetchMyAttendance();
  };

  const pageTitle = isEmployee ? 'Attendance' : 'Team Attendance';
  const subtitle = isEmployee
    ? 'Track your check-in and check-out activity'
    : `Monitor attendance activity across employees. Late after ${formatTimeDisplay(
        attendancePolicy.workStartTime
      )} + ${attendancePolicy.lateGraceMinutes} mins`;

  return (
    <AppShell title={pageTitle} subtitle={subtitle}>
      {isEmployee ? (
        <Stack spacing={3}>
          {myAttendanceLoading && <Typography>Loading attendance...</Typography>}
          {myAttendanceError && <Alert severity="error">{myAttendanceError.message}</Alert>}

          {!myAttendanceLoading && !myAttendanceError && (
            <>
              <Grid container spacing={3}>
                <Grid item xs={12} lg={5}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 5,
                      border: '1px solid #e4e9f4',
                      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    <Stack spacing={2}>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                        Today&apos;s Status
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Chip label={attendanceStatus.label} color={attendanceStatus.color} />
                        <Chip label={todayPunctuality.label} color={todayPunctuality.color} variant="outlined" />
                        <Typography variant="body2" sx={{ color: '#66738f' }}>
                          {attendanceStatus.description}
                        </Typography>
                      </Box>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                        <Button
                          variant="contained"
                          onClick={handleCheckIn}
                          disabled={Boolean(todayAttendance?.checkIn) || checkInLoading || checkOutLoading}
                          sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
                        >
                          {checkInLoading ? 'Checking In...' : 'Check In'}
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={handleCheckOut}
                          disabled={!todayAttendance?.checkIn || Boolean(todayAttendance?.checkOut) || checkInLoading || checkOutLoading}
                          sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
                        >
                          {checkOutLoading ? 'Checking Out...' : 'Check Out'}
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} lg={7}>
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 5,
                      border: '1px solid #e4e9f4',
                      boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    <Stack spacing={1}>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                        Today&apos;s Times
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#66738f' }}>
                        Check In: {formatTime(todayAttendance?.checkIn)}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#66738f' }}>
                        Check Out: {formatTime(todayAttendance?.checkOut)}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#66738f' }}>
                        Attendance Status: {todayPunctuality.label}
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Check In</TableCell>
                      <TableCell>Check Out</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Attendance Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(myAttendanceData?.myAttendance ?? []).map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{formatDate(record.date)}</TableCell>
                        <TableCell>{formatTime(record.checkIn)}</TableCell>
                        <TableCell>{formatTime(record.checkOut)}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={record.checkOut ? 'Checked Out' : record.checkIn ? 'Checked In' : 'Not Checked In'}
                            color={record.checkOut ? 'success' : record.checkIn ? 'warning' : 'default'}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={getPunctualityStatus(record.checkIn, lateThresholdMinutes).label}
                            color={getPunctualityStatus(record.checkIn, lateThresholdMinutes).color}
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {(myAttendanceData?.myAttendance ?? []).length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No attendance records found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </Stack>
      ) : (
        <Stack spacing={3}>
          {teamAttendanceLoading && <Typography>Loading team attendance...</Typography>}
          {teamAttendanceError && <Alert severity="error">{teamAttendanceError.message}</Alert>}

          {!teamAttendanceLoading && !teamAttendanceError && (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Employee</TableCell>
                    <TableCell>Employee ID</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Check In</TableCell>
                    <TableCell>Check Out</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Attendance Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(teamAttendanceData?.teamAttendance ?? []).map((record: any) => (
                    <TableRow key={record.id}>
                      <TableCell>{record.userId?.name ?? 'Unknown Employee'}</TableCell>
                      <TableCell>{record.userId?.employeeId ?? '-'}</TableCell>
                      <TableCell>{formatDate(record.date)}</TableCell>
                      <TableCell>{formatTime(record.checkIn)}</TableCell>
                      <TableCell>{formatTime(record.checkOut)}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={record.checkOut ? 'Checked Out' : record.checkIn ? 'Checked In' : 'Not Checked In'}
                          color={record.checkOut ? 'success' : record.checkIn ? 'warning' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getPunctualityStatus(record.checkIn, lateThresholdMinutes).label}
                          color={getPunctualityStatus(record.checkIn, lateThresholdMinutes).color}
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {(teamAttendanceData?.teamAttendance ?? []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No attendance records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      )}
    </AppShell>
  );
};

export default Attendance;
