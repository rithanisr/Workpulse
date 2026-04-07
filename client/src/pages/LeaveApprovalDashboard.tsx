import React from 'react';
import {
  Alert,
  Button,
  Chip,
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

const ALL_LEAVES = gql`
  query AllLeaves {
    allLeaves {
      id
      leaveType
      fromDate
      toDate
      reason
      status
      createdAt
      employeeId {
        id
        name
        email
        role
      }
    }
  }
`;

const APPROVE_LEAVE = gql`
  mutation ApproveLeave($leaveId: ID!) {
    approveLeave(leaveId: $leaveId) {
      id
      status
    }
  }
`;

const REJECT_LEAVE = gql`
  mutation RejectLeave($leaveId: ID!) {
    rejectLeave(leaveId: $leaveId) {
      id
      status
    }
  }
`;

const statusColorMap: Record<string, 'warning' | 'success' | 'error' | 'default'> = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'error',
};

const formatDate = (value: string) => new Date(value).toLocaleDateString();

const LeaveApprovalDashboard: React.FC = () => {
  const { showSnackbar } = useAppSnackbar();
  const { data, loading, error, refetch } = useQuery(ALL_LEAVES);
  const [approveLeave, { loading: approving }] = useMutation(APPROVE_LEAVE);
  const [rejectLeave, { loading: rejecting }] = useMutation(REJECT_LEAVE);

  const handleApprove = async (leaveId: string) => {
    await approveLeave({ variables: { leaveId } });
    showSnackbar('Leave Approved');
    await refetch();
  };

  const handleReject = async (leaveId: string) => {
    await rejectLeave({ variables: { leaveId } });
    showSnackbar('Leave Rejected');
    await refetch();
  };

  return (
    <AppShell title="Leave Requests" subtitle="Approve or reject employee leave requests">
      {loading && <Typography>Loading leave requests...</Typography>}
      {error && <Alert severity="error">{error.message}</Alert>}

      {!loading && !error && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Employee Name</TableCell>
                <TableCell>Leave Type</TableCell>
                <TableCell>From</TableCell>
                <TableCell>To</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(data?.allLeaves ?? []).map((leave: any) => (
                <TableRow key={leave.id}>
                  <TableCell>{leave.employeeId?.name ?? 'Unknown Employee'}</TableCell>
                  <TableCell>{leave.leaveType}</TableCell>
                  <TableCell>{formatDate(leave.fromDate)}</TableCell>
                  <TableCell>{formatDate(leave.toDate)}</TableCell>
                  <TableCell sx={{ maxWidth: 280 }}>{leave.reason}</TableCell>
                  <TableCell>
                    <Chip label={leave.status} color={statusColorMap[leave.status] ?? 'default'} size="small" />
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
                      <Button
                        variant="contained"
                        color="success"
                        disabled={leave.status === 'Approved' || approving || rejecting}
                        onClick={() => handleApprove(leave.id)}
                        sx={{ textTransform: 'none', borderRadius: 999 }}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        disabled={leave.status === 'Rejected' || approving || rejecting}
                        onClick={() => handleReject(leave.id)}
                        sx={{ textTransform: 'none', borderRadius: 999 }}
                      >
                        Reject
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {(data?.allLeaves ?? []).length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No leave requests available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </AppShell>
  );
};

export default LeaveApprovalDashboard;
