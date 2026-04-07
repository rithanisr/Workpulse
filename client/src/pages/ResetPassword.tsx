import React, { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { gql, useMutation } from '@apollo/client';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

const RESET_PASSWORD = gql`
  mutation ResetPassword($token: String!, $newPassword: String!) {
    resetPassword(token: $token, newPassword: $newPassword) {
      message
    }
  }
`;

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [resetPassword, { loading }] = useMutation(RESET_PASSWORD);

  const passwordChecks = useMemo(
    () => ({
      minLength: newPassword.trim().length >= 8,
      upper: /[A-Z]/.test(newPassword),
      lower: /[a-z]/.test(newPassword),
      number: /\d/.test(newPassword),
    }),
    [newPassword]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!token) {
      setError('Reset token is missing or invalid.');
      return;
    }
    if (!passwordChecks.minLength || !passwordChecks.upper || !passwordChecks.lower || !passwordChecks.number) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const response = await resetPassword({
        variables: {
          token,
          newPassword: newPassword.trim(),
        },
      });

      setSuccessMessage(response.data?.resetPassword?.message ?? 'Password reset successfully.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (mutationError: any) {
      setError(mutationError?.message || 'Failed to reset password.');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background:
          'radial-gradient(circle at top left, rgba(111,135,255,0.18) 0%, rgba(111,135,255,0) 34%), linear-gradient(135deg, #eef2fb 0%, #e3e8f6 100%)',
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 6,
            border: '1px solid rgba(27,39,79,0.08)',
            backgroundColor: 'rgba(255,255,255,0.9)',
            boxShadow: '0 22px 55px rgba(15, 23, 42, 0.1)',
          }}
        >
          <Stack spacing={3} component="form" onSubmit={handleSubmit}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#1b274f', mb: 1 }}>
                Reset Password
              </Typography>
              <Typography variant="body2" sx={{ color: '#66738f' }}>
                Choose a strong new password for your account.
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}
            {successMessage && <Alert severity="success">{successMessage}</Alert>}

            <TextField
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setNewPassword(event.target.value)}
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#f8faff',
                },
              }}
            />

            <TextField
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setConfirmPassword(event.target.value)}
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#f8faff',
                },
              }}
            />

            <Box
              sx={{
                borderRadius: 3,
                p: 2,
                backgroundColor: '#f6f8fe',
                border: '1px solid #e3e8f6',
              }}
            >
              <Typography variant="body2" sx={{ color: '#1b274f', fontWeight: 700, mb: 1 }}>
                Password requirements
              </Typography>
              <Typography variant="body2" sx={{ color: passwordChecks.minLength ? '#2e7d32' : '#66738f' }}>
                At least 8 characters
              </Typography>
              <Typography variant="body2" sx={{ color: passwordChecks.upper ? '#2e7d32' : '#66738f' }}>
                At least one uppercase letter
              </Typography>
              <Typography variant="body2" sx={{ color: passwordChecks.lower ? '#2e7d32' : '#66738f' }}>
                At least one lowercase letter
              </Typography>
              <Typography variant="body2" sx={{ color: passwordChecks.number ? '#2e7d32' : '#66738f' }}>
                At least one number
              </Typography>
            </Box>

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                py: 1.5,
                borderRadius: 999,
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </Button>

            <Typography variant="body2" sx={{ textAlign: 'center', color: '#66738f' }}>
              Return to{' '}
              <MuiLink component={Link} to="/login" underline="hover" sx={{ fontWeight: 700 }}>
                Login
              </MuiLink>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default ResetPassword;
