import React, { ChangeEvent, FormEvent, useState } from 'react';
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
import { Link } from 'react-router-dom';

const REQUEST_PASSWORD_RESET = gql`
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email) {
      message
    }
  }
`;

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [requestPasswordReset, { loading }] = useMutation(REQUEST_PASSWORD_RESET);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Email is required.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    try {
      const response = await requestPasswordReset({
        variables: { email: trimmedEmail },
      });

      setSuccessMessage(response.data?.requestPasswordReset?.message ?? 'Password reset email sent.');
      setEmail('');
    } catch (mutationError: any) {
      setError(mutationError?.message || 'Failed to request password reset.');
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
                Forgot Password
              </Typography>
              <Typography variant="body2" sx={{ color: '#66738f' }}>
                Enter your email address and we&apos;ll send you a password reset link.
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}
            {successMessage && <Alert severity="success">{successMessage}</Alert>}

            <TextField
              label="Email Address"
              type="email"
              value={email}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  backgroundColor: '#f8faff',
                },
              }}
            />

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
              {loading ? 'Sending Link...' : 'Send Reset Link'}
            </Button>

            <Typography variant="body2" sx={{ textAlign: 'center', color: '#66738f' }}>
              Remembered your password?{' '}
              <MuiLink component={Link} to="/login" underline="hover" sx={{ fontWeight: 700 }}>
                Back to Login
              </MuiLink>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
