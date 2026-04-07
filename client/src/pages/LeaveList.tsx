import React, { useState } from 'react';
import {
  Alert,
  Box,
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
import { gql, useQuery } from '@apollo/client';
import AppShell from '../components/AppShell';
import LeaveRequestDialog from '../components/LeaveRequestDialog';

const MY_LEAVES = gql`
  query MyLeaves {
    myLeaves {
      id
      leaveType
      fromDate
      toDate
      reason
      status
      createdAt
    }
  }
`;

const statusColorMap: Record<string, 'warning' | 'success' | 'error' | 'default'> = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'error',
};

const formatDate = (value: string) => new Date(value).toLocaleDateString();

const LeaveList: React.FC = () => {
  const [openApplyDialog, setOpenApplyDialog] = useState(false);
  const { data, loading, error, refetch } = useQuery(MY_LEAVES);

  return (
    <AppShell title="My Leaves" subtitle="Track your submitted leave requests">
      {loading && <Typography>Loading leave requests...</Typography>}
      {error && <Alert severity="error">{error.message}</Alert>}

      {!loading && !error && (
        <Stack spacing={2.5}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={() => setOpenApplyDialog(true)}
              sx={{
                borderRadius: 999,
                textTransform: 'none',
                fontWeight: 700,
                px: 2.5,
              }}
            >
              Apply Leave
            </Button>
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Leave Type</TableCell>
                  <TableCell>From</TableCell>
                  <TableCell>To</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Requested On</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data?.myLeaves ?? []).map((leave: any) => (
                  <TableRow key={leave.id}>
                    <TableCell>{leave.leaveType}</TableCell>
                    <TableCell>{formatDate(leave.fromDate)}</TableCell>
                    <TableCell>{formatDate(leave.toDate)}</TableCell>
                    <TableCell sx={{ maxWidth: 300 }}>{leave.reason}</TableCell>
                    <TableCell>
                      <Chip label={leave.status} color={statusColorMap[leave.status] ?? 'default'} size="small" />
                    </TableCell>
                    <TableCell>{formatDate(leave.createdAt)}</TableCell>
                  </TableRow>
                ))}
                {(data?.myLeaves ?? []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Box sx={{ py: 4, textAlign: 'center', color: '#66738f' }}>
                        No leave requests found.
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <LeaveRequestDialog
            open={openApplyDialog}
            onClose={() => setOpenApplyDialog(false)}
            onSuccess={async () => {
              await refetch();
            }}
          />
        </Stack>
      )}
    </AppShell>
  );
};

export default LeaveList;
