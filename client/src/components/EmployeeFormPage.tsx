import React, { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import AppShell from './AppShell';
import ProfileImageUpload from './ProfileImageUpload';
import { ADD_EMPLOYEE, GET_EMPLOYEE, GET_USER_EMPLOYEES, UPDATE_EMPLOYEE, UPDATE_MY_PROFILE } from './Updateql';
import ConfirmationDialog from './ConfirmationDialog';
import { useAppSnackbar } from './AppSnackbarProvider';
import { getDepartmentDesignations } from '../lib/systemSettings';

type SystemRole = 'Admin' | 'HR' | 'Employee';
type EmploymentStatus = 'Active' | 'OnLeave' | 'Resigned' | 'Terminated';
type FormMode = 'add' | 'view' | 'edit';

interface EmployeeData {
  id: string;
  name: string;
  email: string;
  role: SystemRole;
  employeeId?: string;
  phoneNumber?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
  jobType?: string;
  salary?: number;
  salaryType?: string;
  reportingManagerId?: string;
  status?: EmploymentStatus;
  address?: string;
  bloodGroup?: string;
  country?: string;
  state?: string;
  city?: string;
  profileImage?: string;
}

interface EmployeeFormPageProps {
  mode: FormMode;
  employeeId?: string;
}

interface ManagerQueryResponse {
  getAll: {
    users: Array<{
      id: string;
      name: string;
      email: string;
      role: SystemRole;
      department?: string;
      designation?: string;
    }>;
  };
}

type FieldErrors = Partial<Record<
  'name' |
  'email' |
  'systemRole' |
  'phoneNumber' |
  'department' |
  'designation' |
  'joiningDate' |
  'employeeCode' |
  'jobType' |
  'salary' |
  'salaryType' |
  'reportingManagerId' |
  'temporaryPassword' |
  'address' |
  'bloodGroup' |
  'country' |
  'state' |
  'city' |
  'password',
  string
>>;

const isManagerDesignation = (value?: string | null) => {
  const text = String(value ?? '').toLowerCase();

  return [
    'manager',
    'lead',
    'head',
    'supervisor'
  ].some(role => text.includes(role));
};
const fieldStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 3,
    backgroundColor: '#f8faff',
  },
};

const readOnlyFieldStyles = {
  ...fieldStyles,
  '& .MuiInputBase-input.Mui-disabled': {
    WebkitTextFillColor: '#31405f',
  },
  '& .MuiInputLabel-root.Mui-disabled': {
    color: '#6b7694',
  },
};

const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const JOB_TYPE_OPTIONS = ['Remote', 'Full-time', 'Part-time', 'Freelancer', 'Internship', 'Hybrid'];
const SALARY_TYPE_OPTIONS = ['Monthly', 'Yearly'];
const SELF_SERVICE_FIELDS = ['phoneNumber', 'address', 'bloodGroup', 'country', 'state', 'city', 'profileImage', 'password'];

const EmployeeFormPage: React.FC<EmployeeFormPageProps> = ({ mode, employeeId }) => {
  const navigate = useNavigate();
  const { showSnackbar } = useAppSnackbar();
  const myRole = (localStorage.getItem('role') as SystemRole) ?? 'Employee';
  const myUserId = localStorage.getItem('userId');
  const isExistingEmployee = Boolean(employeeId);
  const isEmployeeEditor = myRole === 'Employee';
  const isHrEditor = myRole === 'HR';
  const isAdminEditor = myRole === 'Admin';

  const [pageMode, setPageMode] = useState<'view' | 'edit'>(mode === 'edit' ? 'edit' : 'view');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [systemRole, setSystemRole] = useState<SystemRole>('Employee');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [jobType, setJobType] = useState('');
  const [salary, setSalary] = useState('');
  const [salaryType, setSalaryType] = useState('');
  const [reportingManagerId, setReportingManagerId] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [status, setStatus] = useState<EmploymentStatus>('Active');
  const [address, setAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [password, setPassword] = useState('');
  const [showEditConfirmation, setShowEditConfirmation] = useState(false);

  const isTargetAManager = useMemo(() => isManagerDesignation(designation), [designation]);
  const departmentDesignations = useMemo(() => getDepartmentDesignations(), []);

  const { data, loading, error: fetchError } = useQuery(GET_EMPLOYEE, {
    variables: { id: employeeId },
    skip: !isExistingEmployee || !employeeId,
  });

  // Fetch HR and Admin users to find potential managers
 // Fetch ALL employees (we will filter managers in frontend)
const { data: employeesData } = useQuery<ManagerQueryResponse>(
  GET_USER_EMPLOYEES,
  {
    variables: { page: 1, limit: 1000 },
    skip: !(mode === 'add' || (isAdminEditor && pageMode === 'edit')),
  }
);

  const [addEmployee, { loading: addLoading }] = useMutation(ADD_EMPLOYEE);
  const [updateEmployee, { loading: updateLoading }] = useMutation(UPDATE_EMPLOYEE);
  const [updateMyProfile, { loading: selfLoading }] = useMutation(UPDATE_MY_PROFILE);

  useEffect(() => {
    if (mode === 'add' && myRole !== 'Admin') {
      navigate('/dashboard');
    }
  }, [mode, myRole, navigate]);

  useEffect(() => {
    if (!data?.getData) return;
    const user = data.getData as EmployeeData;
    setName(user.name ?? '');
    setEmail(user.email ?? '');
    setSystemRole(user.role ?? 'Employee');
    setPhoneNumber(user.phoneNumber ?? '');
    setDepartment(user.department ?? '');
    setDesignation(user.designation ?? '');
    setJoiningDate(user.joiningDate ?? '');
    setEmployeeCode(user.employeeId ?? '');
    setJobType(user.jobType ?? '');
    setSalary(user.salary !== undefined && user.salary !== null ? String(user.salary) : '');
    setSalaryType(user.salaryType ?? '');
    setReportingManagerId(user.reportingManagerId ?? '');
    setStatus(user.status ?? 'Active');
    setAddress(user.address ?? '');
    setBloodGroup(user.bloodGroup ?? '');
    setCountry(user.country ?? '');
    setState(user.state ?? '');
    setCity(user.city ?? '');
    setProfileImage(user.profileImage ?? '');
  }, [data]);

  useEffect(() => {
    if (systemRole === 'HR') {
      if (department !== 'HR') {
        setDepartment('HR');
      }
    }
  }, [department, systemRole]);

  useEffect(() => {
    const allowedDesignations = departmentDesignations[department] ?? [];
    if (designation && allowedDesignations.length > 0 && !allowedDesignations.includes(designation)) {
      setDesignation('');
    }
  }, [department, departmentDesignations, designation]);

  const isSelf = Boolean(myUserId && employeeId === myUserId);
  const canSelfManageProfile = isSelf && (isEmployeeEditor || isHrEditor || isAdminEditor);
  const targetRole = (data?.getData?.role as SystemRole | undefined) ?? systemRole;
  const isViewMode = mode !== 'add' && pageMode === 'view';

  const canEditExisting =
    isExistingEmployee &&
    ((isAdminEditor && pageMode === 'edit') ||
      (isHrEditor && targetRole === 'Employee' && pageMode === 'edit') ||
      (canSelfManageProfile && pageMode === 'edit'));

  const canEditField = (field: string) => {
    if (mode === 'add') return true;
    if (isViewMode || !canEditExisting) return false;

    if (canSelfManageProfile && SELF_SERVICE_FIELDS.includes(field)) {
      return true;
    }

    if (isAdminEditor) {
      return [
        'name',
        'email',
        'systemRole',
        'employeeCode',
        'phoneNumber',
        'department',
        'designation',
        'joiningDate',
        'jobType',
        'salary',
        'salaryType',
        'reportingManagerId',
        'status',
        'address',
        'bloodGroup',
        'country',
        'state',
        'city',
      ].includes(field);
    }

    if (isHrEditor) {
      return [
        'employeeCode',
        'phoneNumber',
        'department',
        'designation',
        'joiningDate',
        'jobType',
        'status',
        'address',
        'bloodGroup',
        'country',
        'state',
        'city',
      ].includes(field);
    }

    if (canSelfManageProfile) {
      return SELF_SERVICE_FIELDS.includes(field);
    }

    return false;
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const isValidEmail = (value: string) => /\S+@\S+\.\S+/.test(value.trim());
  const isValidPhoneNumber = (value: string) => {
    const normalizedDigits = value.replace(/\D/g, '');

    return /^[6-9]\d{9}$/.test(normalizedDigits) || /^91[6-9]\d{9}$/.test(normalizedDigits);
  };
  const isValidObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value.trim());
  const isFutureDate = (value: string) => {
    if (!value) return false;
    const inputDate = new Date(`${value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate > today;
  };

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phoneNumber.trim();
    const trimmedDepartment = department.trim();
    const trimmedDesignation = designation.trim();
    const trimmedEmployeeCode = employeeCode.trim();
    const trimmedJobType = jobType.trim();
    const trimmedSalaryType = salaryType.trim();
    const trimmedReportingManagerId = reportingManagerId.trim();
    const trimmedAddress = address.trim();
    const trimmedBloodGroup = bloodGroup.trim();
    const trimmedCountry = country.trim();
    const trimmedState = state.trim();
    const trimmedCity = city.trim();

    if (mode === 'add') {
      if (trimmedName.length < 2) errors.name = 'Name must be at least 2 characters.';
      if (!trimmedEmail) errors.email = 'Email is required.';
      else if (!isValidEmail(trimmedEmail)) errors.email = 'Enter a valid email address.';
      if (!systemRole) errors.systemRole = 'Select an account type.';
      if (!trimmedDepartment) errors.department = 'Department is required.';
      if (!trimmedDesignation) errors.designation = 'Designation is required.';
      if (!joiningDate) errors.joiningDate = 'Joining date is required.';
      else if (isFutureDate(joiningDate)) errors.joiningDate = 'Joining date cannot be in the future.';
      if (!trimmedEmployeeCode) errors.employeeCode = 'Employee ID is required.';
      if (!trimmedJobType) errors.jobType = 'Job type is required.';
      if (!temporaryPassword.trim()) errors.temporaryPassword = 'Temporary password is required.';
      else if (temporaryPassword.trim().length < 6) errors.temporaryPassword = 'Password must be at least 6 characters.';
      if (trimmedPhone && !isValidPhoneNumber(trimmedPhone)) errors.phoneNumber = 'Enter a valid Indian mobile number.';
      if (trimmedAddress && trimmedAddress.length < 5) errors.address = 'Address should be at least 5 characters.';
      if (trimmedCountry && trimmedCountry.length < 2) errors.country = 'Country should be at least 2 characters.';
      if (trimmedState && trimmedState.length < 2) errors.state = 'State should be at least 2 characters.';
      if (trimmedCity && trimmedCity.length < 2) errors.city = 'City should be at least 2 characters.';
      if (trimmedBloodGroup && !BLOOD_GROUP_OPTIONS.includes(trimmedBloodGroup)) {
        errors.bloodGroup = 'Select a valid blood group.';
      }

      if (systemRole === 'Employee') {
        if (!salary.trim()) errors.salary = 'Salary is required.';
        else if (Number(salary) <= 0) errors.salary = 'Salary must be greater than 0.';
        if (!trimmedSalaryType) errors.salaryType = 'Salary type is required.';
        
        // Logical update: Optional if target is a Manager
        if (!isTargetAManager && !trimmedReportingManagerId) {
          errors.reportingManagerId = 'Reporting manager ID is required.';
        } else if (trimmedReportingManagerId && !isValidObjectId(trimmedReportingManagerId)) {
          errors.reportingManagerId = 'Enter a valid manager user ID.';
        }
      }
    }

    if (mode !== 'add' && !isViewMode) {
      if (canEditField('name') && trimmedName.length < 2) errors.name = 'Name must be at least 2 characters.';
      if (canEditField('email')) {
        if (!trimmedEmail) errors.email = 'Email is required.';
        else if (!isValidEmail(trimmedEmail)) errors.email = 'Enter a valid email address.';
      }
      if (canEditField('phoneNumber') && trimmedPhone && !isValidPhoneNumber(trimmedPhone)) {
        errors.phoneNumber = 'Enter a valid Indian mobile number.';
      }
      if (canEditField('department') && !trimmedDepartment) errors.department = 'Department is required.';
      if (canEditField('designation') && !trimmedDesignation) errors.designation = 'Designation is required.';
      if (canEditField('joiningDate') && !joiningDate) errors.joiningDate = 'Joining date is required.';
      else if (canEditField('joiningDate') && isFutureDate(joiningDate)) errors.joiningDate = 'Joining date cannot be in the future.';
      if (canEditField('employeeCode') && !trimmedEmployeeCode) errors.employeeCode = 'Employee ID is required.';
      if (canEditField('jobType') && !trimmedJobType) errors.jobType = 'Job type is required.';
      if (canEditField('salary') && salary.trim() && Number(salary) <= 0) errors.salary = 'Salary must be greater than 0.';
      if (canEditField('salary') && salary.trim() && !trimmedSalaryType) errors.salaryType = 'Salary type is required.';
      
      // Logical update: Optional if target is a Manager
      if (canEditField('reportingManagerId')) {
          if (!isTargetAManager && !trimmedReportingManagerId) {
             errors.reportingManagerId = 'Reporting manager ID is required.';
          } else if (trimmedReportingManagerId && !isValidObjectId(trimmedReportingManagerId)) {
             errors.reportingManagerId = 'Enter a valid manager user ID.';
          }
      }

      if (canEditField('address') && trimmedAddress && trimmedAddress.length < 5) {
        errors.address = 'Address should be at least 5 characters.';
      }
      if (canEditField('bloodGroup') && trimmedBloodGroup && !BLOOD_GROUP_OPTIONS.includes(trimmedBloodGroup)) {
        errors.bloodGroup = 'Select a valid blood group.';
      }
      if (canEditField('country') && trimmedCountry && trimmedCountry.length < 2) {
        errors.country = 'Country should be at least 2 characters.';
      }
      if (canEditField('state') && trimmedState && trimmedState.length < 2) {
        errors.state = 'State should be at least 2 characters.';
      }
      if (canEditField('city') && trimmedCity && trimmedCity.length < 2) {
        errors.city = 'City should be at least 2 characters.';
      }
      if (canEditField('password') && password.trim() && password.trim().length < 6) {
        errors.password = 'Password must be at least 6 characters.';
      }
    }

    return errors;
  };

  const pageTitle = useMemo(() => {
    if (mode === 'add') return 'Add Employee';
    if (canSelfManageProfile) return 'My Profile';
    if (pageMode === 'view') return 'View Employee';
    return 'Edit Employee';
  }, [canSelfManageProfile, mode, pageMode]);

  const shellSubtitle = useMemo(() => {
    if (mode === 'add') return 'Create HR and employee accounts from the admin workspace';
    if (canSelfManageProfile && pageMode === 'view') return 'Review your profile details and keep your personal information up to date';
    if (canSelfManageProfile) return 'Update your personal information in your self-service workspace';
    if (pageMode === 'view') return 'Review employee information in a read-only workspace';
    return 'Update employee information with role-based edit permissions';
  }, [canSelfManageProfile, mode, pageMode]);

  const badgeLabel = useMemo(() => {
    if (mode === 'add') return systemRole === 'HR' ? 'HR Account Form' : 'Add Employee';
    if (canSelfManageProfile && pageMode === 'view') return 'My Profile';
    if (canSelfManageProfile) return 'Self Service Edit';
    if (pageMode === 'view') return 'Read Only Mode';
    if (isHrEditor) return 'HR Edit Mode';
    return 'Admin Edit Mode';
  }, [canSelfManageProfile, isHrEditor, mode, pageMode, systemRole]);

  const actionLoading = addLoading || updateLoading || selfLoading;
  const departmentOptions = useMemo(() => {
    if (systemRole === 'HR') {
      return ['HR'];
    }
    const baseOptions = Object.keys(departmentDesignations);
    if (department && !baseOptions.includes(department)) {
      return [...baseOptions, department];
    }
    return baseOptions;
  }, [department, departmentDesignations, systemRole]);

  const designationOptions = useMemo(() => {
    const mapped = department ? departmentDesignations[department] ?? [] : [];
    if (designation && !mapped.includes(designation)) {
      return [...mapped, designation];
    }
    return mapped;
  }, [department, departmentDesignations, designation]);

  // Logic to filter the dropdown by "Manager" designation
const reportingManagerOptions = useMemo(() => {
  const users = employeesData?.getAll?.users ?? [];

  return users
    .filter((user, index, array) => {
      const isManager = isManagerDesignation(user.designation);
      const sameDepartment = user.department === department;

      const isUnique =
        array.findIndex((item) => item.id === user.id) === index;

      return isManager && sameDepartment && user.id !== employeeId;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}, [employeesData, department, employeeId]);

  useEffect(() => {
    if (!reportingManagerId) {
      return;
    }

    const isKnownManager = reportingManagerOptions.some((manager) => manager.id === reportingManagerId);
    if (!isKnownManager) {
      setReportingManagerId('');
      clearFieldError('reportingManagerId');
    }
  }, [reportingManagerId, reportingManagerOptions]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const validationErrors = validateForm();
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setFormError('Please correct the highlighted fields before continuing.');
      return;
    }

    try {
      if (mode === 'add') {
        await addEmployee({
          variables: {
            data: {
              name: name.trim(),
              email: email.trim(),
              systemRole,
              phoneNumber: phoneNumber.trim() || undefined,
              department: department.trim(),
              designation: designation.trim(),
              joiningDate,
              employeeId: employeeCode.trim(),
              jobType: jobType.trim(),
              temporaryPassword: temporaryPassword.trim(),
              address: address.trim() || undefined,
              bloodGroup: bloodGroup.trim() || undefined,
              country: country.trim() || undefined,
              state: state.trim() || undefined,
              city: city.trim() || undefined,
              ...(systemRole === 'Employee'
                ? {
                    salary: salary === '' ? undefined : Number(salary),
                    salaryType: salaryType.trim() || undefined,
                    reportingManagerId: reportingManagerId.trim() || undefined,
                  }
                : {}),
            },
          },
        });
        showSnackbar('Employee Added');
        navigate('/employees');
        return;
      }

      if (isViewMode) return;
      if (!employeeId) throw new Error('Missing user id');

      if (canSelfManageProfile) {
        await updateMyProfile({
          variables: {
            input: {
              phoneNumber: phoneNumber.trim() || undefined,
              address: address.trim() || undefined,
              bloodGroup: bloodGroup.trim() || undefined,
              country: country.trim() || undefined,
              state: state.trim() || undefined,
              city: city.trim() || undefined,
              profileImage: profileImage || undefined,
              password: password.trim() || undefined,
            },
          },
        });
      } else {
        if (isHrEditor && targetRole !== 'Employee') {
          throw new Error('HR can only update employee users');
        }

        const payload: any = isAdminEditor
          ? {
              name: name.trim() || undefined,
              email: email.trim() || undefined,
              employeeId: employeeCode.trim() || undefined,
              department: department.trim() || undefined,
              designation: designation.trim() || undefined,
              jobType: jobType.trim() || undefined,
              salary: salary === '' ? undefined : Number(salary),
              salaryType: salaryType.trim() || undefined,
              role: systemRole,
              status,
              reportingManagerId: reportingManagerId.trim() || undefined,
              phoneNumber: phoneNumber.trim() || undefined,
              joiningDate: joiningDate || undefined,
              address: address.trim() || undefined,
              bloodGroup: bloodGroup.trim() || undefined,
              country: country.trim() || undefined,
              state: state.trim() || undefined,
              city: city.trim() || undefined,
            }
          : {
              employeeId: employeeCode.trim() || undefined,
              department: department.trim() || undefined,
              designation: designation.trim() || undefined,
              jobType: jobType.trim() || undefined,
              phoneNumber: phoneNumber.trim() || undefined,
              joiningDate: joiningDate || undefined,
              status,
              address: address.trim() || undefined,
              bloodGroup: bloodGroup.trim() || undefined,
              country: country.trim() || undefined,
              state: state.trim() || undefined,
              city: city.trim() || undefined,
            };

        await updateEmployee({
          variables: {
            id: employeeId,
            data: payload,
          },
        });
      }

      showSnackbar('Employee Updated');
      navigate(canSelfManageProfile ? '/profile' : '/employees');
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save employee data');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (fetchError) return <div>Error loading employee data.</div>;

  if (isExistingEmployee && isEmployeeEditor && !isSelf) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ p: 3 }}>
          <Alert severity="error">You can only view and update your own profile.</Alert>
        </Box>
      </Container>
    );
  }

  if (isExistingEmployee && isHrEditor && targetRole && targetRole !== 'Employee' && !isSelf) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ p: 3 }}>
          <Alert severity="error">HR can only view and update employee users.</Alert>
        </Box>
      </Container>
    );
  }

  const showRoleField = mode === 'add' || isAdminEditor;
  const showEmployeeSalaryFields = systemRole === 'Employee';
  const cancelRoute = mode === 'add' ? '/employees' : canSelfManageProfile ? '/profile' : isEmployeeEditor ? '/dashboard' : '/employees';

  return (
    <AppShell title={pageTitle} subtitle={shellSubtitle}>
      <Container maxWidth="lg">
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            border: '1px solid #e4e9f4',
            borderRadius: '28px',
            p: { xs: 2.5, md: 4 },
            boxShadow: '0 18px 45px rgba(15, 23, 42, 0.08)',
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(247,249,252,0.98) 100%)',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            sx={{ mb: 3 }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Chip
                label={badgeLabel}
                sx={{
                  borderRadius: 999,
                  fontWeight: 700,
                  color: '#3554d1',
                  backgroundColor: '#edf2ff',
                }}
              />
              {mode !== 'add' && isViewMode && (isAdminEditor || (isHrEditor && (targetRole === 'Employee' || isSelf)) || canSelfManageProfile) && (
                <Button
                  variant="contained"
                  onClick={() => setShowEditConfirmation(true)}
                  disableElevation
                  disableRipple
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #5878ff 0%, #3554d1 100%)',
                  }}
                >
                  Edit
                </Button>
              )}
            </Stack>
          </Stack>

          {formError && <Alert severity="error" sx={{ mb: 3 }}>{formError}</Alert>}

          <Grid container spacing={3}>
            <Grid item xs={12} lg={12}>
              <Stack spacing={3}>
                <Box
                  sx={{
                    p: 3,
                    borderRadius: 5,
                    backgroundColor: '#ffffff',
                    border: '1px solid #e7ebf5',
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 2.5 }}>
                    Basic Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Full Name"
                        value={name}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setName(e.target.value);
                          clearFieldError('name');
                        }}
                        required={mode === 'add'}
                        disabled={!canEditField('name')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.name)}
                        helperText={fieldErrors.name || ' '}
                        sx={canEditField('name') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Email Address"
                        value={email}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setEmail(e.target.value);
                          clearFieldError('email');
                        }}
                        required={mode === 'add'}
                        disabled={!canEditField('email')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.email)}
                        helperText={fieldErrors.email || ' '}
                        sx={canEditField('email') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    {showRoleField && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          select
                          label={mode === 'add' ? 'Account Type' : 'Role'}
                          value={systemRole}
                          onChange={(e) => {
                            setSystemRole(e.target.value as SystemRole);
                            clearFieldError('systemRole');
                            clearFieldError('employeeCode');
                            clearFieldError('jobType');
                            clearFieldError('salary');
                            clearFieldError('salaryType');
                            clearFieldError('reportingManagerId');
                            clearFieldError('department');
                            if (e.target.value === 'HR') {
                              setDepartment('HR');
                              setReportingManagerId('');
                              setSalary('');
                              setSalaryType('');
                            }
                          }}
                          disabled={!canEditField('systemRole')}
                          fullWidth
                          variant="outlined"
                          error={Boolean(fieldErrors.systemRole)}
                          helperText={fieldErrors.systemRole || ' '}
                          sx={canEditField('systemRole') ? fieldStyles : readOnlyFieldStyles}
                        >
                          {mode !== 'add' && <MenuItem value="Admin">Admin</MenuItem>}
                          <MenuItem value="HR">HR</MenuItem>
                          <MenuItem value="Employee">Employee</MenuItem>
                        </TextField>
                      </Grid>
                    )}
                    {mode === 'add' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Temporary Password"
                          type={showTemporaryPassword ? 'text' : 'password'}
                          value={temporaryPassword}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            setTemporaryPassword(e.target.value);
                            clearFieldError('temporaryPassword');
                          }}
                          required
                          fullWidth
                          variant="outlined"
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  aria-label={showTemporaryPassword ? 'Hide temporary password' : 'Show temporary password'}
                                  onClick={() => setShowTemporaryPassword((prev) => !prev)}
                                  edge="end"
                                >
                                  {showTemporaryPassword ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                          error={Boolean(fieldErrors.temporaryPassword)}
                          helperText={fieldErrors.temporaryPassword || ' '}
                          sx={fieldStyles}
                        />
                      </Grid>
                    )}
                    {mode !== 'add' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          select
                          label="Status"
                          value={status}
                          onChange={(e) => setStatus(e.target.value as EmploymentStatus)}
                          disabled={!canEditField('status')}
                          fullWidth
                          variant="outlined"
                          sx={canEditField('status') ? fieldStyles : readOnlyFieldStyles}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="OnLeave">On Leave</MenuItem>
                          <MenuItem value="Resigned">Resigned</MenuItem>
                          <MenuItem value="Terminated">Terminated</MenuItem>
                        </TextField>
                      </Grid>
                    )}
                  </Grid>
                </Box>

                <Box
                  sx={{
                    p: 3,
                    borderRadius: 5,
                    backgroundColor: '#ffffff',
                    border: '1px solid #e7ebf5',
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 2.5 }}>
                    Work Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Employee ID"
                        value={employeeCode}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setEmployeeCode(e.target.value);
                          clearFieldError('employeeCode');
                        }}
                        required
                        disabled={!canEditField('employeeCode')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.employeeCode)}
                        helperText={fieldErrors.employeeCode || ' '}
                        sx={canEditField('employeeCode') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Department"
                        value={department}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setDepartment(e.target.value);
                          setDesignation('');
                          clearFieldError('department');
                          clearFieldError('designation');
                        }}
                        required={mode === 'add'}
                        disabled={!canEditField('department')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.department)}
                        helperText={fieldErrors.department || ' '}
                        sx={canEditField('department') ? fieldStyles : readOnlyFieldStyles}
                      >
                        {departmentOptions.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Designation"
                        value={designation}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setDesignation(e.target.value);
                          clearFieldError('designation');
                        }}
                        required={mode === 'add'}
                        disabled={!canEditField('designation') || designationOptions.length === 0}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.designation)}
                        helperText={
                          fieldErrors.designation ||
                          (department ? ' ' : 'Select a department first.')
                        }
                        sx={canEditField('designation') ? fieldStyles : readOnlyFieldStyles}
                      >
                        {designationOptions.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Joining Date"
                        type="date"
                        value={joiningDate}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setJoiningDate(e.target.value);
                          clearFieldError('joiningDate');
                        }}
                        required={mode === 'add'}
                        disabled={!canEditField('joiningDate')}
                        fullWidth
                        variant="outlined"
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(fieldErrors.joiningDate)}
                        helperText={fieldErrors.joiningDate || ' '}
                        sx={canEditField('joiningDate') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Job Type"
                        value={jobType}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setJobType(e.target.value);
                          clearFieldError('jobType');
                        }}
                        required={mode === 'add'}
                        disabled={!canEditField('jobType')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.jobType)}
                        helperText={fieldErrors.jobType || ' '}
                        sx={canEditField('jobType') ? fieldStyles : readOnlyFieldStyles}
                      >
                        {JOB_TYPE_OPTIONS.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Salary"
                        type="number"
                        value={salary}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setSalary(e.target.value);
                          clearFieldError('salary');
                        }}
                        required={mode === 'add' && showEmployeeSalaryFields}
                        disabled={mode === 'add' ? !showEmployeeSalaryFields : !canEditField('salary')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.salary)}
                        helperText={fieldErrors.salary || ' '}
                        sx={mode === 'add'
                          ? showEmployeeSalaryFields
                            ? fieldStyles
                            : readOnlyFieldStyles
                          : canEditField('salary')
                            ? fieldStyles
                            : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Salary Type"
                        value={salaryType}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setSalaryType(e.target.value);
                          clearFieldError('salaryType');
                        }}
                        required={mode === 'add' && showEmployeeSalaryFields}
                        disabled={mode === 'add' ? !showEmployeeSalaryFields : !canEditField('salaryType')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.salaryType)}
                        helperText={fieldErrors.salaryType || ' '}
                        sx={mode === 'add'
                          ? showEmployeeSalaryFields
                            ? fieldStyles
                            : readOnlyFieldStyles
                          : canEditField('salaryType')
                            ? fieldStyles
                            : readOnlyFieldStyles}
                      >
                        {SALARY_TYPE_OPTIONS.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Reporting Manager"
                        value={reportingManagerId}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setReportingManagerId(e.target.value);
                          clearFieldError('reportingManagerId');
                        }}
                        // logic: mandatory only if current user is NOT a manager
                        required={mode === 'add' && showEmployeeSalaryFields && !isTargetAManager}
                        disabled={mode === 'add' ? !showEmployeeSalaryFields : !canEditField('reportingManagerId')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.reportingManagerId)}
                        helperText={
                          fieldErrors.reportingManagerId ||
                          (isTargetAManager ? 'Optional for Manager roles' : 'Choose an HR or Admin manager.')
                        }
                        sx={mode === 'add'
                          ? showEmployeeSalaryFields
                            ? fieldStyles
                            : readOnlyFieldStyles
                          : canEditField('reportingManagerId')
                            ? fieldStyles
                            : readOnlyFieldStyles}
                      >
                        {/* Optional: Add a clear option if the user is a manager */}
                        {isTargetAManager && (
                           <MenuItem value="">
                              <em>None (Self-Managed)</em>
                           </MenuItem>
                        )}
                        {reportingManagerOptions.map((manager) => (
                          <MenuItem key={manager.id} value={manager.id}>
                            <Stack direction="row" justifyContent="space-between" sx={{ width: '100%' }}>
                              <Typography variant="body2">{manager.name}</Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary', ml: 1 }}>
                                {manager.designation}
                              </Typography>
                            </Stack>
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </Grid>
                </Box>

                <Box
                  sx={{
                    p: 3,
                    borderRadius: 5,
                    backgroundColor: '#ffffff',
                    border: '1px solid #e7ebf5',
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 2.5 }}>
                    Personal Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Phone Number"
                        value={phoneNumber}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setPhoneNumber(e.target.value);
                          clearFieldError('phoneNumber');
                        }}
                        disabled={mode === 'add' ? false : !canEditField('phoneNumber')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.phoneNumber)}
                        helperText={fieldErrors.phoneNumber || ' '}
                        sx={mode === 'add'
                          ? fieldStyles
                          : canEditField('phoneNumber')
                            ? fieldStyles
                            : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Address"
                        value={address}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setAddress(e.target.value);
                          clearFieldError('address');
                        }}
                        disabled={!canEditField('address')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.address)}
                        helperText={fieldErrors.address || ' '}
                        sx={canEditField('address') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Blood Group"
                        value={bloodGroup}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setBloodGroup(e.target.value);
                          clearFieldError('bloodGroup');
                        }}
                        disabled={!canEditField('bloodGroup')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.bloodGroup)}
                        helperText={fieldErrors.bloodGroup || ' '}
                        sx={canEditField('bloodGroup') ? fieldStyles : readOnlyFieldStyles}
                      >
                        {BLOOD_GROUP_OPTIONS.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Country"
                        value={country}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setCountry(e.target.value);
                          clearFieldError('country');
                        }}
                        disabled={!canEditField('country')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.country)}
                        helperText={fieldErrors.country || ' '}
                        sx={canEditField('country') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="State"
                        value={state}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setState(e.target.value);
                          clearFieldError('state');
                        }}
                        disabled={!canEditField('state')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.state)}
                        helperText={fieldErrors.state || ' '}
                        sx={canEditField('state') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="City"
                        value={city}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          setCity(e.target.value);
                          clearFieldError('city');
                        }}
                        disabled={!canEditField('city')}
                        fullWidth
                        variant="outlined"
                        error={Boolean(fieldErrors.city)}
                        helperText={fieldErrors.city || ' '}
                        sx={canEditField('city') ? fieldStyles : readOnlyFieldStyles}
                      />
                    </Grid>
                    {mode !== 'add' && (
                      <>
                        <Grid item xs={12}>
                          <Box
                            sx={{
                              p: 2.5,
                              borderRadius: 4,
                              border: '1px solid #e4e9f4',
                              backgroundColor: '#f8faff',
                            }}
                          >
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1b274f', mb: 1.5 }}>
                              Profile Image
                            </Typography>
                            {canEditField('profileImage') ? (
                              <ProfileImageUpload currentImage={profileImage} onUploaded={(imageUrl) => setProfileImage(imageUrl)} />
                            ) : (
                              <Stack direction="row" spacing={2} alignItems="center">
                                <Avatar
                                  src={profileImage || undefined}
                                  sx={{ width: 72, height: 72, bgcolor: '#dbe4ff', color: '#3554d1' }}
                                >
                                  {name?.charAt(0)?.toUpperCase() || 'U'}
                                </Avatar>
                                <Typography variant="body2" sx={{ color: '#6b7694' }}>
                                  {profileImage ? 'Profile image is available.' : 'No profile image uploaded.'}
                                </Typography>
                              </Stack>
                            )}
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            label="New Password"
                            type="password"
                            value={password}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              setPassword(e.target.value);
                              clearFieldError('password');
                            }}
                            disabled={!canEditField('password')}
                            fullWidth
                            variant="outlined"
                            error={Boolean(fieldErrors.password)}
                            helperText={fieldErrors.password || ' '}
                            sx={canEditField('password') ? fieldStyles : readOnlyFieldStyles}
                          />
                        </Grid>
                      </>
                    )}
                  </Grid>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
                  {mode !== 'add' && !isViewMode && (
                    <Button
                      variant="outlined"
                      onClick={() => setPageMode('view')}
                      sx={{
                        minWidth: 140,
                        borderRadius: 999,
                        textTransform: 'none',
                        fontWeight: 700,
                      }}
                    >
                      Back To View
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    onClick={() => navigate(cancelRoute)}
                    sx={{
                      minWidth: 140,
                      borderRadius: 999,
                      textTransform: 'none',
                      fontWeight: 700,
                    }}
                  >
                    Cancel
                  </Button>
                  {(mode === 'add' || !isViewMode) && (
                    <Button
                      variant="contained"
                      type="submit"
                      disabled={actionLoading}
                      disableElevation
                      disableRipple
                      sx={{
                        minWidth: 180,
                        borderRadius: 999,
                        textTransform: 'none',
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, #5878ff 0%, #3554d1 100%)',
                        boxShadow: '0 14px 28px rgba(53, 84, 209, 0.24)',
                      }}
                    >
                      {mode === 'add' ? 'Add Employee' : actionLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Box>
        <ConfirmationDialog
          open={showEditConfirmation}
          actionLabel="edit"
          employeeId={employeeCode}
          employeeName={name}
          onCancel={() => setShowEditConfirmation(false)}
          onConfirm={() => {
            setShowEditConfirmation(false);
            setPageMode('edit');
          }}
        />
      </Container>
    </AppShell>
  );
};

export default EmployeeFormPage;
