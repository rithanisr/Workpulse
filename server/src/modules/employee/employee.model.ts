import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { ForbiddenError, UserInputError } from 'apollo-server-express';
import User from '../../models/User';
import { sendEmailSafely } from '../../services/emailService';
import { createNotification } from '../../services/notificationService';

export const ROLE = {
  Admin: 'Admin',
  HR: 'HR',
  Employee: 'Employee',
} as const;



const EMPLOYMENT_STATUS = ['Active', 'OnLeave', 'Resigned', 'Terminated'] as const;
const JOB_TYPES = ['Remote', 'Full-time', 'Part-time', 'Freelancer', 'Internship', 'Hybrid'] as const;
const SALARY_TYPES = ['Monthly', 'Yearly'] as const;

export const normalizeEmail = (email: string) => String(email || '').trim().toLowerCase();
export const resolveEmploymentStatus = (user: any): string => user.status ?? 'Active';
export const isActiveFromStatus = (status: string): boolean => status === 'Active' || status === 'OnLeave';
export const isManagerDesignation = (designation?: string | null) => {
  const text = String(designation ?? '').toLowerCase();

  return [
    'manager',
    'lead',
    'head',
    'supervisor'
  ].some(keyword => text.includes(keyword));
};

export const validateEmploymentStatus = (status: unknown): string => {
  if (typeof status !== 'string' || !EMPLOYMENT_STATUS.includes(status as (typeof EMPLOYMENT_STATUS)[number])) {
    throw new UserInputError('Invalid employment status');
  }

  return status;
};

const validateJobType = (jobType: unknown): string => {
  if (typeof jobType !== 'string' || !JOB_TYPES.includes(jobType as (typeof JOB_TYPES)[number])) {
    throw new UserInputError('Invalid job type');
  }

  return jobType;
};

const validateSalaryType = (salaryType: unknown): string => {
  if (typeof salaryType !== 'string' || !SALARY_TYPES.includes(salaryType as (typeof SALARY_TYPES)[number])) {
    throw new UserInputError('Invalid salary type');
  }

  return salaryType;
};

const normalizePhoneNumber = (value: unknown): string | undefined => {
  const trimmedValue = String(value ?? '').trim();
  return trimmedValue ? trimmedValue : undefined;
};

const validateIndianPhoneNumber = (value: unknown, fieldName = 'phoneNumber'): string => {
  const trimmedValue = String(value ?? '').trim();
  const normalizedDigits = trimmedValue.replace(/\D/g, '');
  const isValidIndianMobile =
    /^[6-9]\d{9}$/.test(normalizedDigits) ||
    /^91[6-9]\d{9}$/.test(normalizedDigits);

  if (!isValidIndianMobile) {
    throw new UserInputError(`${fieldName} must be a valid Indian mobile number`);
  }

  return trimmedValue;
};

export const validateObjectIdInput = (value: unknown, fieldName: string): string => {
  const trimmedValue = String(value ?? '').trim();
  if (!trimmedValue) {
    throw new UserInputError(`${fieldName} is required`);
  }

  if (!mongoose.Types.ObjectId.isValid(trimmedValue)) {
    throw new UserInputError(`${fieldName} must be a valid user id`);
  }

  return trimmedValue;
};

const validateReportingManager = async (reportingManagerId: unknown, designation?: string | null) => {
  const trimmedReportingManagerId = String(reportingManagerId ?? '').trim();
  const managerRequired = !isManagerDesignation(designation);

  if (!trimmedReportingManagerId) {
    if (managerRequired) {
      throw new UserInputError('reportingManagerId is required');
    }

    return undefined;
  }

  const validatedReportingManagerId = validateObjectIdInput(trimmedReportingManagerId, 'reportingManagerId');
  const manager = await User.findById(validatedReportingManagerId)
  .select('designation');

if (!manager) {
  throw new UserInputError('reportingManagerId is invalid');
}

// ✅ allow only Manager designation users
if (!isManagerDesignation(manager.designation)) {
  throw new UserInputError(
    'Reporting manager must have a Manager designation'
  );
}
  return validatedReportingManagerId;
};

export const dataFromUser = (user: any) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  employeeId: user.employeeId,
  phoneNumber: user.phoneNumber ?? user.mobileno,
  department: user.department ?? user.departmentId,
  designation: user.designation ?? user.desgination,
  joiningDate: user.joiningDate,
  address: user.address,
  bloodGroup: user.bloodGroup,
  country: user.country,
  state: user.state,
  city: user.city,
  jobType: user.jobType,
  profileImage: user.profileImage,
  salary: user.salary,
  salaryType: user.salaryType,
  reportingManagerId: user.reportingManagerId,
  status: resolveEmploymentStatus(user),
  mobileno: user.mobileno,
  desgination: user.desgination,
  departmentId: user.departmentId,
  jobRoleId: user.jobRoleId,
});

export const employeeProjection =
  'name email role employeeId phoneNumber department designation joiningDate salary salaryType reportingManagerId status isActive address bloodGroup country state city jobType profileImage mobileno desgination departmentId jobRoleId';

export const getRole = (context: any): string | undefined => context?.user?.role;

const normalizeDepartment = (role: string, department?: string, departmentId?: string) =>
  role === ROLE.HR ? ROLE.HR : department ?? departmentId;

const ensureValidEmployeeId = async (employeeId: unknown, currentUserId?: string) => {
  const trimmedEmployeeId = String(employeeId ?? '').trim();
  if (!trimmedEmployeeId) {
    throw new UserInputError('employeeId is required');
  }

  const existingEmployee = await User.findOne({ employeeId: trimmedEmployeeId }).select('_id');
  if (existingEmployee && existingEmployee.id !== currentUserId) {
    throw new UserInputError('employeeId must be unique');
  }

  return trimmedEmployeeId;
};

const buildOptionalProfileFields = (data: any) => ({
  address: data?.address,
  bloodGroup: data?.bloodGroup,
  country: data?.country,
  state: data?.state,
  city: data?.city,
});

export const ensureAdminSafety = async (targetUserId: string, nextRole?: string, deleteUser?: boolean) => {
  const targetUser = await User.findById(targetUserId).select('role');
  if (!targetUser) {
    throw new UserInputError('User not found');
  }

  const isCurrentlyAdmin = targetUser.role === ROLE.Admin;
  const removesAdminRole = nextRole !== undefined && nextRole !== ROLE.Admin;

  if (!isCurrentlyAdmin) {
    return targetUser;
  }

  if (!deleteUser && !removesAdminRole) {
    return targetUser;
  }

  const adminCount = await User.countDocuments({ role: ROLE.Admin });
  if (adminCount <= 1) {
    throw new ForbiddenError('You cannot remove the last active admin account');
  }

  return targetUser;
};

export const getAllEmployees = async (args: { page?: number; limit?: number; search?: string; role?: string; department?: string }, context: any) => {
  const currentRole = getRole(context);
  const page = Math.max(1, Number(args?.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(args?.limit) || 10));
  const skip = (page - 1) * limit;
  const search = String(args?.search ?? '').trim();
  const roleFilter = String(args?.role ?? '').trim();
  const department = String(args?.department ?? '').trim();

  if (currentRole === ROLE.Employee) {
    const self = await User.findById(context.user.id).select(employeeProjection);

    return {
      users: self ? [dataFromUser(self)] : [],
      totalCount: self ? 1 : 0,
      currentPage: 1,
      totalPages: self ? 1 : 0,
    };
  }

  const filters: any = {};
  const allowedRoles = currentRole === ROLE.Admin ? [ROLE.Admin, ROLE.HR, ROLE.Employee] : [ROLE.Employee];

  if (roleFilter) {
    if (!allowedRoles.includes(roleFilter as (typeof allowedRoles)[number])) {
      throw new ForbiddenError('You do not have permission to filter by that role');
    }
    filters.role = roleFilter;
  } else if (currentRole === ROLE.HR) {
    filters.role = ROLE.Employee;
  }

  if (search) {
    filters.$and = [
      ...(filters.$and ?? []),
      {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { employeeId: { $regex: search, $options: 'i' } },
        ],
      },
    ];
  }

  if (department) {
    filters.$and = [
      ...(filters.$and ?? []),
      {
        $or: [{ department }, { departmentId: department }],
      },
    ];
  }

  const [users, totalCount] = await Promise.all([
    User.find(filters)
      .select(employeeProjection)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filters),
  ]);

  return {
    users: users.map(dataFromUser),
    totalCount,
    currentPage: page,
    totalPages: totalCount > 0 ? Math.ceil(totalCount / limit) : 0,
  };
};

export const getEmployeeById = async (id: string, context: any) => {
  const role = getRole(context);
  const isSelf = id === context.user.id;

  if (role === ROLE.Employee && !isSelf) {
    throw new ForbiddenError('You do not have permission to view this employee');
  }

  const user = await User.findById(id).select(employeeProjection);
  if (!user) {
    throw new Error('User not found');
  }

  if (role === ROLE.HR && !isSelf && user.role !== ROLE.Employee) {
    throw new ForbiddenError('HR can only view employee users');
  }

  return dataFromUser(user);
};

export const createEmployeeUser = async (data: any) => {
  const {
    name,
    email,
    systemRole,
    temporaryPassword,
    password,
    phoneNumber,
    mobileno,
    department,
    departmentId,
    designation,
    desgination,
    joiningDate,
    employeeId,
    salary,
    salaryType,
    reportingManagerId,
    jobType,
  } = data || {};

  const tempPassword = temporaryPassword ?? password;
  if (!name) throw new UserInputError('name is required');
  if (!email) throw new UserInputError('email is required');
  if (!systemRole) throw new UserInputError('systemRole is required');
  if (!tempPassword) throw new UserInputError('temporaryPassword is required');
  if (!joiningDate) throw new UserInputError('joiningDate is required');

  const normalizedEmail = normalizeEmail(email);
  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) throw new UserInputError('A user with this email already exists');

  const encryptedPassword = await bcrypt.hash(String(tempPassword), 10);
  const targetRole: string = systemRole === ROLE.HR ? ROLE.HR : ROLE.Employee;
  if (systemRole !== ROLE.HR && systemRole !== ROLE.Employee) {
    throw new UserInputError('systemRole must be either HR or Employee');
  }

  const resolvedDepartment = normalizeDepartment(targetRole, department, departmentId);
  const resolvedDesignation = designation ?? desgination;
  const resolvedPhone = normalizePhoneNumber(phoneNumber ?? mobileno);
  const resolvedEmployeeId = await ensureValidEmployeeId(employeeId);
  const resolvedJobType = validateJobType(jobType);

  if (resolvedPhone !== undefined) {
    validateIndianPhoneNumber(resolvedPhone);
  }

  if (!resolvedDepartment) throw new UserInputError('department is required');
  if (!resolvedDesignation) throw new UserInputError('designation is required');

  const commonPayload = {
    name,
    email: normalizedEmail,
    password: encryptedPassword,
    employeeId: resolvedEmployeeId,
    phoneNumber: resolvedPhone,
    mobileno: resolvedPhone,
    department: resolvedDepartment,
    departmentId: resolvedDepartment,
    designation: resolvedDesignation,
    desgination: resolvedDesignation,
    jobRoleId: resolvedDesignation,
    joiningDate,
    jobType: resolvedJobType,
    ...buildOptionalProfileFields(data),
    status: 'Active',
    isActive: true,
  };

  if (targetRole === ROLE.HR) {
    const created = await User.create({
      ...commonPayload,
      role: ROLE.HR,
    });

    await createNotification(
      created.id,
      'Account Created',
      'Your account has been created by the administrator.',
      { type: 'success', actionUrl: '/dashboard' }
    );
    await sendEmailSafely({
      to: created.email,
      subject: 'Your Employee Management account has been created',
      templateName: 'accountCreated',
      templateData: {
        name: created.name,
        role: created.role,
        email: created.email,
        password: String(tempPassword),
      },
    });

    return dataFromUser(created);
  }

  if (salary === undefined || salary === null) throw new UserInputError('salary is required');
  if (Number(salary) <= 0) throw new UserInputError('salary must be greater than 0');
  const resolvedSalaryType = validateSalaryType(salaryType);

  const validatedReportingManagerId = await validateReportingManager(reportingManagerId, resolvedDesignation);

  const created = await User.create({
    ...commonPayload,
    role: ROLE.Employee,
    salary: Number(salary),
    salaryType: resolvedSalaryType,
    reportingManagerId: validatedReportingManagerId,
  });

  await createNotification(
    created.id,
    'Account Created',
    'Your account has been created by the administrator.',
    { type: 'success', actionUrl: '/dashboard' }
  );
  await sendEmailSafely({
    to: created.email,
    subject: 'Your Employee Management account has been created',
    templateName: 'accountCreated',
    templateData: {
      name: created.name,
      role: created.role,
      email: created.email,
      password: String(tempPassword),
    },
  });

  return dataFromUser(created);
};

export const updateEmployeeUser = async (id: string, data: any, contextRole: string) => {
  const targetUser = await User.findById(id).select('role employeeId salaryType department designation reportingManagerId isActive');
  if (!targetUser) throw new UserInputError('User not found');

  const update: any = {};
  const nextRole = contextRole === ROLE.Admin ? data?.role ?? targetUser.role : targetUser.role;

  if (contextRole === ROLE.HR) {
    if (targetUser.role !== ROLE.Employee) {
      throw new ForbiddenError('HR can only update employee users');
    }

    const disallowedKeys = [
      'name',
      'email',
      'salary',
      'salaryType',
      'reportingManagerId',
      'role',
      'isActive',
      'profileImage',
      'password',
      'temporaryPassword',
      'systemRole',
    ];
    for (const key of disallowedKeys) {
      if (data?.[key] !== undefined) {
        throw new ForbiddenError(`HR cannot update field: ${key}`);
      }
    }
  } else if (contextRole !== ROLE.Admin) {
    throw new ForbiddenError('Invalid role');
  }

  if (data?.name !== undefined && contextRole === ROLE.Admin) update.name = data.name;

  if (data?.email !== undefined && contextRole === ROLE.Admin) {
    const normalized = normalizeEmail(data.email);
    if (!normalized) throw new UserInputError('email is required');
    const existingEmail = await User.findOne({ email: normalized }).select('_id');
    if (existingEmail && existingEmail.id !== id) {
      throw new UserInputError('A user with this email already exists');
    }
    update.email = normalized;
  }

  const resolvedDepartment = data?.department !== undefined || data?.departmentId !== undefined
    ? normalizeDepartment(nextRole, data?.department, data?.departmentId)
    : undefined;
  const resolvedDesignation = data?.designation ?? data?.desgination;
  const resolvedPhone = normalizePhoneNumber(data?.phoneNumber ?? data?.mobileno);

  if (resolvedDepartment !== undefined) {
    update.department = resolvedDepartment;
    update.departmentId = resolvedDepartment;
  } else if (nextRole === ROLE.HR) {
    update.department = ROLE.HR;
    update.departmentId = ROLE.HR;
  }
  if (resolvedDesignation !== undefined) {
    update.designation = resolvedDesignation;
    update.desgination = resolvedDesignation;
    update.jobRoleId = resolvedDesignation;
  }
  if (data?.joiningDate !== undefined) {
    update.joiningDate = data.joiningDate;
  }
  if (resolvedPhone !== undefined) {
    validateIndianPhoneNumber(resolvedPhone);
    update.phoneNumber = resolvedPhone;
    update.mobileno = resolvedPhone;
  }
  if (data?.employeeId !== undefined) {
    update.employeeId = await ensureValidEmployeeId(data.employeeId, id);
  }
  if (data?.jobType !== undefined) {
    update.jobType = validateJobType(data.jobType);
  }

  if (contextRole === ROLE.Admin) {
    if (data?.salary !== undefined) {
      if (data.salary === null || Number(data.salary) <= 0) {
        throw new UserInputError('salary must be greater than 0');
      }
      update.salary = Number(data.salary);
    }
    if (data?.salaryType !== undefined) {
      update.salaryType = validateSalaryType(data.salaryType);
    }
    if (data?.reportingManagerId !== undefined) {
      if (data.reportingManagerId === null || data.reportingManagerId === '') {
        update.reportingManagerId = undefined;
      } else {
        update.reportingManagerId = await validateReportingManager(data.reportingManagerId, resolvedDesignation ?? targetUser.designation);
      }
    }
    if (data?.role !== undefined) {
      if (data.role !== ROLE.Admin && data.role !== ROLE.HR && data.role !== ROLE.Employee) {
        throw new UserInputError('Invalid role');
      }
      await ensureAdminSafety(id, data.role, false);
      update.role = data.role;
    }
  }

  if (data?.status !== undefined) {
    const nextStatus = validateEmploymentStatus(data.status);
    update.status = nextStatus;
    update.isActive = isActiveFromStatus(nextStatus);
  } else if (contextRole === ROLE.Admin && data?.isActive !== undefined) {
    update.isActive = data.isActive;
    update.status = data.isActive ? 'Active' : 'Terminated';
  }

  if (data?.address !== undefined) update.address = data.address;
  if (data?.bloodGroup !== undefined) update.bloodGroup = data.bloodGroup;
  if (data?.country !== undefined) update.country = data.country;
  if (data?.state !== undefined) update.state = data.state;
  if (data?.city !== undefined) update.city = data.city;

  const effectiveEmployeeId = update.employeeId ?? targetUser.employeeId;
  if ((nextRole === ROLE.HR || nextRole === ROLE.Employee) && !effectiveEmployeeId) {
    throw new UserInputError('employeeId is required');
  }

  const effectiveDesignation = update.designation ?? targetUser.designation;
  const effectiveReportingManagerId = data?.reportingManagerId !== undefined
    ? update.reportingManagerId
    : targetUser.reportingManagerId;

  if (nextRole === ROLE.Employee && !effectiveDesignation) {
    throw new UserInputError('designation is required');
  }

  if (nextRole === ROLE.Employee && effectiveDesignation) {
    await validateReportingManager(effectiveReportingManagerId, effectiveDesignation);
  }

  const effectiveSalary = update.salary ?? (targetUser.role === ROLE.Employee ? undefined : undefined);
  const requiresSalaryType = nextRole === ROLE.Employee && (update.salary !== undefined || data?.salaryType !== undefined || targetUser.salaryType);
  if (requiresSalaryType && !update.salaryType && data?.salaryType === undefined && !targetUser.salaryType) {
    throw new UserInputError('salaryType is required');
  }
  void effectiveSalary;

  const updated = await User.findOneAndUpdate({ _id: id }, update, { new: true }).select(employeeProjection);
  if (!updated) throw new UserInputError(`User with ID ${id} not found`);

  if (data?.department !== undefined || data?.departmentId !== undefined || data?.designation !== undefined || data?.desgination !== undefined) {
    await createNotification(
      updated.id,
      'Profile Updated',
      'Your department or designation was updated.',
      { type: 'info', actionUrl: `/employees/${updated.id}` }
    );
  }

  if (data?.role !== undefined && data.role !== targetUser.role) {
    await createNotification(
      updated.id,
      'Role Updated',
      `Your role has been changed to ${data.role}.`,
      { type: 'warning', actionUrl: `/employees/${updated.id}` }
    );
  }

  if (data?.status !== undefined || data?.isActive !== undefined) {
    await createNotification(
      updated.id,
      update.isActive === false ? 'Account Deactivated' : 'Account Status Updated',
      update.isActive === false
        ? 'Your account has been deactivated.'
        : 'Your account status has been updated.',
      { type: update.isActive === false ? 'alert' : 'info', actionUrl: `/employees/${updated.id}` }
    );
  }

  return dataFromUser(updated);
};

export const updateOwnEmployeeProfile = async (userId: string, input: any) => {
  const update: any = {};

  if (input?.phoneNumber !== undefined) {
    const validatedPhoneNumber = validateIndianPhoneNumber(input.phoneNumber);
    update.phoneNumber = validatedPhoneNumber;
    update.mobileno = validatedPhoneNumber;
  }

  if (input?.address !== undefined) {
    update.address = input.address;
  }
  if (input?.bloodGroup !== undefined) {
    update.bloodGroup = input.bloodGroup;
  }
  if (input?.country !== undefined) {
    update.country = input.country;
  }
  if (input?.state !== undefined) {
    update.state = input.state;
  }
  if (input?.city !== undefined) {
    update.city = input.city;
  }

  if (input?.profileImage !== undefined) {
    update.profileImage = input.profileImage;
  }

  if (input?.password !== undefined) {
    if (!input.password) throw new UserInputError('password cannot be empty');
    update.password = await bcrypt.hash(String(input.password), 10);
  }

  const updated = await User.findOneAndUpdate(
    { _id: userId },
    update,
    { new: true }
  ).select(employeeProjection);

  if (!updated) throw new UserInputError('User not found');

  await createNotification(
    updated.id,
    'Profile Updated',
    'Your employee profile has been updated successfully.',
    { type: 'success', actionUrl: `/employees/${updated.id}` }
  );

  if (input?.password !== undefined) {
    await sendEmailSafely({
      to: updated.email,
      subject: 'Password changed successfully',
      templateName: 'passwordChanged',
      templateData: {
        name: updated.name,
      },
    });
    await createNotification(
      updated.id,
      'Password Changed',
      'Your password was changed successfully.',
      { type: 'warning', actionUrl: `/employees/${updated.id}` }
    );
  }

  return dataFromUser(updated);
};

export const uploadEmployeeProfileImage = async (userId: string, imageUrl: string) => {
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { profileImage: imageUrl },
    { new: true }
  ).select(employeeProjection);

  if (!updatedUser) {
    throw new UserInputError('User not found');
  }

  return {
    message: 'Profile image uploaded successfully',
    profileImage: imageUrl,
    user: dataFromUser(updatedUser),
  };
};

export const deleteEmployeeUser = async (id: string) => {
  await ensureAdminSafety(id, undefined, true);

  const deleted = await User.findByIdAndDelete(id);
  if (!deleted) {
    throw new Error(`User with ID ${id} not found or you do not have permission to delete it`);
  }

  return {
    success: true,
    message: `Employee with ID ${id} deleted successfully`,
  };
};
