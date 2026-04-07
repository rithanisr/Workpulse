import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import AppShell from '../components/AppShell';
import { useAppSnackbar } from '../components/AppSnackbarProvider';
import {
  SystemSettings,
  formatTimeDisplay,
  getSystemSettings,
  normalizeSystemSettings,
  resetSystemSettings,
  saveSystemSettings,
} from '../lib/systemSettings';

type DepartmentDraft = {
  id: string;
  name: string;
  designationsText: string;
};

const createDepartmentDrafts = (settings: SystemSettings): DepartmentDraft[] =>
  Object.entries(settings.departments).map(([name, designations], index) => ({
    id: `${name}-${index}`,
    name,
    designationsText: designations.join('\n'),
  }));

const parseSettingsDraft = (
  settings: SystemSettings,
  leaveTypesText: string,
  departmentDrafts: DepartmentDraft[]
) => {
  const parsedDepartments = Object.fromEntries(
    departmentDrafts
      .map((department) => {
        const name = department.name.trim();
        const designations = department.designationsText
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean);

        return [name, designations] as const;
      })
      .filter(([name, designations]) => name && designations.length > 0)
  );

  return normalizeSystemSettings({
    ...settings,
    leaveTypes: leaveTypesText
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean),
    departments: parsedDepartments,
  });
};

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useAppSnackbar();
  const role = localStorage.getItem('role') ?? 'Employee';
  const isAdmin = role === 'Admin';

  const initialSettings = useMemo(() => getSystemSettings(), []);
  const [settings, setSettings] = useState<SystemSettings>(initialSettings);
  const [leaveTypesText, setLeaveTypesText] = useState(initialSettings.leaveTypes.join('\n'));
  const [departmentDrafts, setDepartmentDrafts] = useState<DepartmentDraft[]>(() =>
    createDepartmentDrafts(initialSettings)
  );
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
    }
  }, [isAdmin, navigate]);

  const departmentPreview = useMemo(
    () => parseSettingsDraft(settings, leaveTypesText, departmentDrafts),
    [departmentDrafts, leaveTypesText, settings]
  );

  if (!isAdmin) {
    return null;
  }

  const loadSavedSettings = () => {
    const saved = getSystemSettings();
    setSettings(saved);
    setLeaveTypesText(saved.leaveTypes.join('\n'));
    setDepartmentDrafts(createDepartmentDrafts(saved));
  };

  const handleEdit = () => {
    loadSavedSettings();
    setIsEditMode(true);
  };

  const handleCancel = () => {
    loadSavedSettings();
    setIsEditMode(false);
    showSnackbar('Edit cancelled', 'info');
  };

  const handleReset = () => {
    resetSystemSettings();
    loadSavedSettings();
    setIsEditMode(false);
    showSnackbar('Settings restored to defaults');
  };

  const handleSave = () => {
    const nextSettings = parseSettingsDraft(settings, leaveTypesText, departmentDrafts);
    saveSystemSettings(nextSettings);
    loadSavedSettings();
    setIsEditMode(false);
    showSnackbar('Settings saved successfully');
  };

  return (
    <AppShell title="Settings" subtitle="Configure company rules, attendance policy, and employee setup">
      <Stack spacing={3}>
        <Alert severity="info">
          These settings are stored on this client for now and immediately shape admin workflows like employee setup,
          leave options, and attendance thresholds.
        </Alert>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }}>
          <Chip
            label={isEditMode ? 'Edit Mode' : 'View Mode'}
            color={isEditMode ? 'primary' : 'default'}
            variant={isEditMode ? 'filled' : 'outlined'}
            sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            {!isEditMode ? (
              <Button
                variant="contained"
                startIcon={<EditRoundedIcon />}
                onClick={handleEdit}
                sx={{
                  borderRadius: 999,
                  textTransform: 'none',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #5878ff 0%, #3554d1 100%)',
                }}
              >
                Edit Settings
              </Button>
            ) : (
              <>
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={handleCancel}
                  sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
                >
                  Cancel
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<RestartAltRoundedIcon />}
                  onClick={handleReset}
                  sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
                >
                  Reset To Defaults
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveRoundedIcon />}
                  onClick={handleSave}
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #5878ff 0%, #3554d1 100%)',
                  }}
                >
                  Save Settings
                </Button>
              </>
            )}
          </Stack>
        </Stack>

        <Grid container spacing={3}>
          <Grid item xs={12} lg={6}>
            <Card sx={{ borderRadius: 4, height: '100%' }}>
              <CardContent>
                <Stack spacing={2.5}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                    Organization Profile
                  </Typography>
                  <TextField
                    label="Company Name"
                    value={settings.organization.companyName}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        organization: { ...current.organization, companyName: event.target.value },
                      }))
                    }
                    disabled={!isEditMode}
                    fullWidth
                  />
                  <TextField
                    label="Office Hours"
                    value={settings.organization.officeHours}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        organization: { ...current.organization, officeHours: event.target.value },
                      }))
                    }
                    disabled={!isEditMode}
                    fullWidth
                  />
                  <TextField
                    label="Timezone"
                    value={settings.organization.timezone}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        organization: { ...current.organization, timezone: event.target.value },
                      }))
                    }
                    disabled={!isEditMode}
                    fullWidth
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={6}>
            <Card sx={{ borderRadius: 4, height: '100%' }}>
              <CardContent>
                <Stack spacing={2.5}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                    Attendance Policy
                  </Typography>
                  <TextField
                    label="Work Start Time"
                    type="time"
                    value={settings.attendance.workStartTime}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        attendance: { ...current.attendance, workStartTime: event.target.value },
                      }))
                    }
                    disabled={!isEditMode}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    label="Late Grace Minutes"
                    type="number"
                    value={settings.attendance.lateGraceMinutes}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        attendance: {
                          ...current.attendance,
                          lateGraceMinutes: Math.max(0, Number(event.target.value) || 0),
                        },
                      }))
                    }
                    disabled={!isEditMode}
                    fullWidth
                    inputProps={{ min: 0 }}
                  />
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      backgroundColor: '#f8faff',
                      border: '1px solid rgba(15, 23, 42, 0.06)',
                    }}
                  >
                    <Typography variant="body2" sx={{ color: '#66738f' }}>
                      Employees are marked late after {formatTimeDisplay(settings.attendance.workStartTime)} plus{' '}
                      {settings.attendance.lateGraceMinutes} minutes of grace.
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack spacing={2.5}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                    Leave Types
                  </Typography>
                  <TextField
                    label="Leave Types"
                    value={leaveTypesText}
                    onChange={(event) => setLeaveTypesText(event.target.value)}
                    disabled={!isEditMode}
                    fullWidth
                    multiline
                    minRows={5}
                    helperText="Enter one leave type per line. These options appear in the employee leave request dialog."
                  />
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {departmentPreview.leaveTypes.map((leaveType) => (
                      <Chip key={leaveType} label={leaveType} />
                    ))}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card sx={{ borderRadius: 4 }}>
              <CardContent>
                <Stack spacing={2.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                        Departments And Designations
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#66738f', mt: 0.5 }}>
                        These values drive the department and designation dropdowns in employee management.
                      </Typography>
                    </Box>
                    <Button
                      variant="outlined"
                      startIcon={<AddRoundedIcon />}
                      disabled={!isEditMode}
                      onClick={() =>
                        setDepartmentDrafts((current) => [
                          ...current,
                          { id: `department-${Date.now()}`, name: '', designationsText: '' },
                        ])
                      }
                      sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 700 }}
                    >
                      Add Department
                    </Button>
                  </Stack>

                  <Grid container spacing={2}>
                    {departmentDrafts.map((department) => (
                      <Grid item xs={12} md={6} key={department.id}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            backgroundColor: '#f8faff',
                            border: '1px solid rgba(15, 23, 42, 0.06)',
                          }}
                        >
                          <Stack spacing={2}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Typography sx={{ fontWeight: 700, color: '#1b274f' }}>
                                {department.name.trim() || 'New Department'}
                              </Typography>
                              <Button
                                color="error"
                                disabled={!isEditMode}
                                onClick={() =>
                                  setDepartmentDrafts((current) =>
                                    current.filter((item) => item.id !== department.id)
                                  )
                                }
                                sx={{ textTransform: 'none' }}
                              >
                                Remove
                              </Button>
                            </Stack>
                            <TextField
                              label="Department Name"
                              value={department.name}
                              onChange={(event) =>
                                setDepartmentDrafts((current) =>
                                  current.map((item) =>
                                    item.id === department.id ? { ...item, name: event.target.value } : item
                                  )
                                )
                              }
                              disabled={!isEditMode}
                              fullWidth
                            />
                            <TextField
                              label="Designations"
                              value={department.designationsText}
                              onChange={(event) =>
                                setDepartmentDrafts((current) =>
                                  current.map((item) =>
                                    item.id === department.id
                                      ? { ...item, designationsText: event.target.value }
                                      : item
                                  )
                                )
                              }
                              disabled={!isEditMode}
                              fullWidth
                              multiline
                              minRows={5}
                              helperText="Enter one designation per line."
                            />
                          </Stack>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card sx={{ borderRadius: 4 }}>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
                Effective Preview
              </Typography>
              <Divider />
              <Typography variant="body2" sx={{ color: '#66738f' }}>
                {departmentPreview.organization.companyName} runs with office hours{' '}
                {departmentPreview.organization.officeHours} in {departmentPreview.organization.timezone}. The current
                configuration exposes {Object.keys(departmentPreview.departments).length} departments and{' '}
                {departmentPreview.leaveTypes.length} leave types.
              </Typography>
            </Stack>
          </CardContent>
        </Card>

      </Stack>
    </AppShell>
  );
};

export default Settings;
