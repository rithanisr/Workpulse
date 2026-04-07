import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';

interface ConfirmationDialogProps {
  open: boolean;
  actionLabel: 'edit' | 'delete';
  employeeId?: string;
  employeeName?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  actionLabel,
  employeeId,
  employeeName,
  onConfirm,
  onCancel,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
      BackdropProps={{
        sx: {
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(15, 23, 42, 0.24)',
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 800, color: '#1b274f' }}>
        Confirm {actionLabel === 'edit' ? 'Edit' : 'Delete'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1.5}>
          <Typography sx={{ color: '#44506b' }}>
            Are you sure you want to {actionLabel} the employee details ({employeeId || 'N/A'}) and {employeeName || 'this employee'}?
          </Typography>
          <Box
            sx={{
              px: 2,
              py: 1.5,
              borderRadius: 3,
              backgroundColor: '#f6f8fe',
              border: '1px solid #e4e9f4',
            }}
          >
            <Typography variant="body2" sx={{ color: '#5d6a86' }}>
              {actionLabel === 'edit'
                ? 'Selecting Yes will switch to edit mode.'
                : 'Selecting Yes will permanently delete this employee record.'}
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          onClick={onCancel}
          variant="outlined"
          sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
        >
          No
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color={actionLabel === 'delete' ? 'error' : 'primary'}
          sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
        >
          Yes
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
