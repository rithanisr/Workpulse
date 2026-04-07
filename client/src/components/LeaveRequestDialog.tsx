import React, { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { gql, useMutation } from '@apollo/client';
import { useAppSnackbar } from './AppSnackbarProvider';
import { getLeaveTypes } from '../lib/systemSettings';

const REQUEST_LEAVE = gql`
  mutation RequestLeave($input: LeaveInput!) {
    requestLeave(input: $input) {
      id
      leaveType
      status
    }
  }
`;

interface LeaveRequestDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}

const LeaveRequestDialog: React.FC<LeaveRequestDialogProps> = ({ open, onClose, onSuccess }) => {
  const { showSnackbar } = useAppSnackbar();
  const [leaveType, setLeaveType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');
  const leaveTypes = useMemo(() => getLeaveTypes(), []);

  const [requestLeave, { loading }] = useMutation(REQUEST_LEAVE);

  useEffect(() => {
    if (!open) {
      setLeaveType('');
      setFromDate('');
      setToDate('');
      setReason('');
      setFormError('');
    }
  }, [open]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

    if (!leaveType || !fromDate || !toDate || !reason.trim()) {
      setFormError('All leave fields are required.');
      return;
    }

    try {
      await requestLeave({
        variables: {
          input: {
            leaveType,
            fromDate,
            toDate,
            reason: reason.trim(),
          },
        },
      });

      showSnackbar('Leave Request Submitted');
      await onSuccess();
      onClose();
    } catch (error: any) {
      setFormError(error?.message || 'Failed to submit leave request');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      BackdropProps={{
        sx: {
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(15, 23, 42, 0.24)',
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: 5,
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#1b274f' }}>
          Apply Leave
        </Typography>
        <Typography variant="body2" sx={{ color: '#66738f', mt: 0.5 }}>
          Fill in the leave details and submit directly from this popup.
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
          <Stack spacing={3}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  label="Leave Type"
                  value={leaveType}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setLeaveType(event.target.value)}
                  fullWidth
                  required
                >
                  {leaveTypes.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="From Date"
                  type="date"
                  value={fromDate}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setFromDate(event.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="To Date"
                  type="date"
                  value={toDate}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setToDate(event.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Reason"
                  value={reason}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setReason(event.target.value)}
                  minRows={4}
                  multiline
                  fullWidth
                  required
                />
              </Grid>
            </Grid>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="flex-end">
              <Button
                onClick={onClose}
                variant="outlined"
                sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
              >
                {loading ? 'Submitting...' : 'Submit Leave Request'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default LeaveRequestDialog;
