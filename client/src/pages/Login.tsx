import React, { useState, FormEvent, ChangeEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import { gql, useMutation } from "@apollo/client";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import { useAppSnackbar } from "../components/AppSnackbarProvider";

const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    loginUser(loginInput: { email: $email, password: $password }) {
      token
      user {
        id
        email
        name
        role
      }
    }
  }
`;

const featureCards = [
  {
    title: "Live Workforce View",
    description:
      "Monitor employees, HR activities, and updates in real time from a unified workspace.",
    icon: <PeopleAltRoundedIcon />,
  },
  {
    title: "Role Based Access",
    description:
      "Secure role-based access ensures Admin, HR, and Employees see only what they need.",
    icon: <LockRoundedIcon />,
  },
  {
    title: "Operational Overview",
    description:
      "Gain operational insights with integrated dashboards and employee analytics.",
    icon: <TrendingUpRoundedIcon />,
  },
];

export default function Login() {
  const navigate = useNavigate();
  const { showSnackbar } = useAppSnackbar();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [loginUser] = useMutation(LOGIN_MUTATION, {
    onCompleted: (data) => {
      if (data.loginUser.token) {
        localStorage.setItem("token", data.loginUser.token);
        localStorage.setItem("userId", data.loginUser.user.id);
        localStorage.setItem("userName", data.loginUser.user.name);
        localStorage.setItem("role", data.loginUser.user.role);
        showSnackbar("User Login");
        navigate("/dashboard");
      }
    },
    onError: (mutationError) => {
      setError(mutationError.message || "Failed to login");
      setIsLoading(false);
    },
  });

  const isValidEmail = (value: string): boolean => /\S+@\S+\.\S+/.test(value);
  const isValidPassword = (value: string): boolean => value.length >= 6;

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setFieldErrors((prev) => ({ ...prev, email: undefined }));
  };
  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setFieldErrors((prev) => ({ ...prev, password: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    const nextFieldErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      nextFieldErrors.email = "Email is required.";
    } else if (!isValidEmail(email)) {
      nextFieldErrors.email = "Please enter a valid email address.";
    }

    if (!password.trim()) {
      nextFieldErrors.password = "Password is required.";
    } else if (!isValidPassword(password)) {
      nextFieldErrors.password = "Password must be at least 6 characters long.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError("Please correct the highlighted fields before continuing.");
      setIsLoading(false);
      return;
    }

    try {
      await loginUser({
        variables: { email: email.trim(), password: password.trim() },
      });
    } catch (err) {
      console.error("Login failed:", err);
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "80vh",

        py: { xs: 3, md: 10 },
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4} alignItems="stretch">
          <Grid item xs={12} lg={7}>
            <Paper
              elevation={0}
              sx={{
                height: "100%",
                p: { xs: 3, md: 5 },
                borderRadius: 6,
                color: "#f4f7ff",
                overflow: "hidden",
                position: "relative",
                background: "linear-gradient(180deg, #111b43 0%, #1c2758 100%)",
                boxShadow: "0 28px 70px rgba(17, 27, 67, 0.28)",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(circle at top right, rgba(111,135,255,0.24) 0%, rgba(111,135,255,0) 28%)",
                  pointerEvents: "none",
                }}
              />
              <Stack spacing={3} sx={{ position: "relative", zIndex: 1 }}>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 400,
                    letterSpacing: "-0.05em",
                    maxWidth: 760,
                  }}
                >
                  Manage Your Workpulse from One Smart Dashboard.
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: "rgba(244,247,255,0.78)", maxWidth: 560 }}
                >
                  Access employees, analytics, approvals, and profile management
                  in a single workspace designed for Admin, HR, and Employees.
                </Typography>

                <Grid container spacing={2}>
                  {featureCards.map((item) => (
                    <Grid item xs={12} md={4} key={item.title}>
                      <Box
                        sx={{
                          height: "100%",
                          p: 2.5,
                          borderRadius: 4,
                          border: "1px solid rgba(255,255,255,0.1)",
                          backgroundColor: "rgba(255,255,255,0.04)",
                          backdropFilter: "blur(10px)",
                        }}
                      >
                        <Box
                          sx={{
                            width: 46,
                            height: 46,
                            borderRadius: 2.5,
                            display: "grid",
                            placeItems: "center",
                            mb: 1.5,
                            backgroundColor: "rgba(111, 135, 255, 0.18)",
                            color: "#b9c6ff",
                          }}
                        >
                          {item.icon}
                        </Box>
                        <Typography sx={{ fontWeight: 700, mb: 1 }}>
                          {item.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "rgba(244,247,255,0.72)" }}
                        >
                          {item.description}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} lg={5}>
            <Paper
              elevation={0}
              sx={{
                height: "100%",
                p: { xs: 3, md: 4 },
                borderRadius: 6,
                border: "1px solid rgba(27,39,79,0.08)",
                backgroundColor: "rgba(255,255,255,0.88)",
                backdropFilter: "blur(12px)",
                boxShadow: "0 22px 55px rgba(15, 23, 42, 0.1)",
              }}
            >
              <Stack spacing={3} component="form" onSubmit={handleSubmit}>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 800, color: "#1b274f", mb: 1 }}
                  >
                    Welcome Back 👋
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#66738f" }}>
                    Sign in to access your workpulse dashboard.
                  </Typography>
                </Box>

                {error && <Alert severity="error">{error}</Alert>}

                <TextField
                  required
                  id="email"
                  type="email"
                  name="email"
                  label="Email Address"
                  placeholder="you@example.com"
                  value={email}
                  onChange={handleEmailChange}
                  fullWidth
                  variant="outlined"
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email || " "}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8faff",
                    },
                  }}
                />

                <TextField
                  required
                  id="password"
                  type={showPassword ? "text" : "password"}
                  label="Password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={handlePasswordChange}
                  fullWidth
                  variant="outlined"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password || " "}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8faff",
                    },
                  }}
                />

                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", mt: -1 }}
                >
                  <MuiLink
                    component={Link}
                    to="/forgot-password"
                    underline="hover"
                    sx={{ fontWeight: 700 }}
                  >
                    Forgot Password?
                  </MuiLink>
                </Box>

                <Button
                  variant="contained"
                  type="submit"
                  fullWidth
                  disableElevation
                  disableRipple
                  disabled={isLoading}
                  sx={{
                    py: 1.5,
                    borderRadius: 999,
                    textTransform: "none",
                    fontSize: "1rem",
                    fontWeight: 700,
                    background:
                      "linear-gradient(135deg, #5878ff 0%, #3554d1 100%)",
                    boxShadow: "0 14px 28px rgba(53, 84, 209, 0.28)",
                  }}
                >
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
                <Typography
                  variant="caption"
                  align="center"
                  sx={{
                    display: "block",
                    color: "#7a869a",
                    mt: 1,
                    fontWeight: 500,
                  }}
                >
                  Secure • Fast • Role-Based Access
                </Typography>

                <Box
                  sx={{
                    borderRadius: 4,
                    p: 2.5,
                    backgroundColor: "#f6f8fe",
                    border: "1px solid #e3e8f6",
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <TaskAltRoundedIcon sx={{ color: "#5a7bff", mt: 0.25 }} />
                    <Box>
                      <Typography
                        sx={{ fontWeight: 700, color: "#1b274f", mb: 0.5 }}
                      >
                        Secure access
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#66738f" }}>
                        Your data is protected with secure authentication and
                        role-based access control.
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
