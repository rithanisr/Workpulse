"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEmployeeUser = exports.uploadEmployeeProfileImage = exports.updateOwnEmployeeProfile = exports.updateEmployeeUser = exports.createEmployeeUser = exports.getEmployeeById = exports.getAllEmployees = exports.ensureAdminSafety = exports.getRole = exports.employeeProjection = exports.dataFromUser = exports.validateObjectIdInput = exports.validateEmploymentStatus = exports.isManagerDesignation = exports.isActiveFromStatus = exports.resolveEmploymentStatus = exports.normalizeEmail = exports.ROLE = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const mongoose_1 = __importDefault(require("mongoose"));
const apollo_server_express_1 = require("apollo-server-express");
const User_1 = __importDefault(require("../../models/User"));
const emailService_1 = require("../../services/emailService");
const notificationService_1 = require("../../services/notificationService");
exports.ROLE = {
    Admin: 'Admin',
    HR: 'HR',
    Employee: 'Employee',
};
const EMPLOYMENT_STATUS = ['Active', 'OnLeave', 'Resigned', 'Terminated'];
const JOB_TYPES = ['Remote', 'Full-time', 'Part-time', 'Freelancer', 'Internship', 'Hybrid'];
const SALARY_TYPES = ['Monthly', 'Yearly'];
const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
exports.normalizeEmail = normalizeEmail;
const resolveEmploymentStatus = (user) => user.status ?? 'Active';
exports.resolveEmploymentStatus = resolveEmploymentStatus;
const isActiveFromStatus = (status) => status === 'Active' || status === 'OnLeave';
exports.isActiveFromStatus = isActiveFromStatus;
const isManagerDesignation = (designation) => {
    const text = String(designation ?? '').toLowerCase();
    return [
        'manager',
        'lead',
        'head',
        'supervisor'
    ].some(keyword => text.includes(keyword));
};
exports.isManagerDesignation = isManagerDesignation;
const validateEmploymentStatus = (status) => {
    if (typeof status !== 'string' || !EMPLOYMENT_STATUS.includes(status)) {
        throw new apollo_server_express_1.UserInputError('Invalid employment status');
    }
    return status;
};
exports.validateEmploymentStatus = validateEmploymentStatus;
const validateJobType = (jobType) => {
    if (typeof jobType !== 'string' || !JOB_TYPES.includes(jobType)) {
        throw new apollo_server_express_1.UserInputError('Invalid job type');
    }
    return jobType;
};
const validateSalaryType = (salaryType) => {
    if (typeof salaryType !== 'string' || !SALARY_TYPES.includes(salaryType)) {
        throw new apollo_server_express_1.UserInputError('Invalid salary type');
    }
    return salaryType;
};
const normalizePhoneNumber = (value) => {
    const trimmedValue = String(value ?? '').trim();
    return trimmedValue ? trimmedValue : undefined;
};
const validateIndianPhoneNumber = (value, fieldName = 'phoneNumber') => {
    const trimmedValue = String(value ?? '').trim();
    const normalizedDigits = trimmedValue.replace(/\D/g, '');
    const isValidIndianMobile = /^[6-9]\d{9}$/.test(normalizedDigits) ||
        /^91[6-9]\d{9}$/.test(normalizedDigits);
    if (!isValidIndianMobile) {
        throw new apollo_server_express_1.UserInputError(`${fieldName} must be a valid Indian mobile number`);
    }
    return trimmedValue;
};
const validateObjectIdInput = (value, fieldName) => {
    const trimmedValue = String(value ?? '').trim();
    if (!trimmedValue) {
        throw new apollo_server_express_1.UserInputError(`${fieldName} is required`);
    }
    if (!mongoose_1.default.Types.ObjectId.isValid(trimmedValue)) {
        throw new apollo_server_express_1.UserInputError(`${fieldName} must be a valid user id`);
    }
    return trimmedValue;
};
exports.validateObjectIdInput = validateObjectIdInput;
const validateReportingManager = async (reportingManagerId, designation) => {
    const trimmedReportingManagerId = String(reportingManagerId ?? '').trim();
    const managerRequired = !(0, exports.isManagerDesignation)(designation);
    if (!trimmedReportingManagerId) {
        if (managerRequired) {
            throw new apollo_server_express_1.UserInputError('reportingManagerId is required');
        }
        return undefined;
    }
    const validatedReportingManagerId = (0, exports.validateObjectIdInput)(trimmedReportingManagerId, 'reportingManagerId');
    const manager = await User_1.default.findById(validatedReportingManagerId)
        .select('designation');
    if (!manager) {
        throw new apollo_server_express_1.UserInputError('reportingManagerId is invalid');
    }
    // ✅ allow only Manager designation users
    if (!(0, exports.isManagerDesignation)(manager.designation)) {
        throw new apollo_server_express_1.UserInputError('Reporting manager must have a Manager designation');
    }
    return validatedReportingManagerId;
};
const dataFromUser = (user) => ({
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
    status: (0, exports.resolveEmploymentStatus)(user),
    mobileno: user.mobileno,
    desgination: user.desgination,
    departmentId: user.departmentId,
    jobRoleId: user.jobRoleId,
});
exports.dataFromUser = dataFromUser;
exports.employeeProjection = 'name email role employeeId phoneNumber department designation joiningDate salary salaryType reportingManagerId status isActive address bloodGroup country state city jobType profileImage mobileno desgination departmentId jobRoleId';
const getRole = (context) => context?.user?.role;
exports.getRole = getRole;
const normalizeDepartment = (role, department, departmentId) => role === exports.ROLE.HR ? exports.ROLE.HR : department ?? departmentId;
const ensureValidEmployeeId = async (employeeId, currentUserId) => {
    const trimmedEmployeeId = String(employeeId ?? '').trim();
    if (!trimmedEmployeeId) {
        throw new apollo_server_express_1.UserInputError('employeeId is required');
    }
    const existingEmployee = await User_1.default.findOne({ employeeId: trimmedEmployeeId }).select('_id');
    if (existingEmployee && existingEmployee.id !== currentUserId) {
        throw new apollo_server_express_1.UserInputError('employeeId must be unique');
    }
    return trimmedEmployeeId;
};
const buildOptionalProfileFields = (data) => ({
    address: data?.address,
    bloodGroup: data?.bloodGroup,
    country: data?.country,
    state: data?.state,
    city: data?.city,
});
const ensureAdminSafety = async (targetUserId, nextRole, deleteUser) => {
    const targetUser = await User_1.default.findById(targetUserId).select('role');
    if (!targetUser) {
        throw new apollo_server_express_1.UserInputError('User not found');
    }
    const isCurrentlyAdmin = targetUser.role === exports.ROLE.Admin;
    const removesAdminRole = nextRole !== undefined && nextRole !== exports.ROLE.Admin;
    if (!isCurrentlyAdmin) {
        return targetUser;
    }
    if (!deleteUser && !removesAdminRole) {
        return targetUser;
    }
    const adminCount = await User_1.default.countDocuments({ role: exports.ROLE.Admin });
    if (adminCount <= 1) {
        throw new apollo_server_express_1.ForbiddenError('You cannot remove the last active admin account');
    }
    return targetUser;
};
exports.ensureAdminSafety = ensureAdminSafety;
const getAllEmployees = async (args, context) => {
    const currentRole = (0, exports.getRole)(context);
    const page = Math.max(1, Number(args?.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(args?.limit) || 10));
    const skip = (page - 1) * limit;
    const search = String(args?.search ?? '').trim();
    const roleFilter = String(args?.role ?? '').trim();
    const department = String(args?.department ?? '').trim();
    if (currentRole === exports.ROLE.Employee) {
        const self = await User_1.default.findById(context.user.id).select(exports.employeeProjection);
        return {
            users: self ? [(0, exports.dataFromUser)(self)] : [],
            totalCount: self ? 1 : 0,
            currentPage: 1,
            totalPages: self ? 1 : 0,
        };
    }
    const filters = {};
    const allowedRoles = currentRole === exports.ROLE.Admin ? [exports.ROLE.Admin, exports.ROLE.HR, exports.ROLE.Employee] : [exports.ROLE.Employee];
    if (roleFilter) {
        if (!allowedRoles.includes(roleFilter)) {
            throw new apollo_server_express_1.ForbiddenError('You do not have permission to filter by that role');
        }
        filters.role = roleFilter;
    }
    else if (currentRole === exports.ROLE.HR) {
        filters.role = exports.ROLE.Employee;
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
        User_1.default.find(filters)
            .select(exports.employeeProjection)
            .sort({ _id: -1 })
            .skip(skip)
            .limit(limit),
        User_1.default.countDocuments(filters),
    ]);
    return {
        users: users.map(exports.dataFromUser),
        totalCount,
        currentPage: page,
        totalPages: totalCount > 0 ? Math.ceil(totalCount / limit) : 0,
    };
};
exports.getAllEmployees = getAllEmployees;
const getEmployeeById = async (id, context) => {
    const role = (0, exports.getRole)(context);
    const isSelf = id === context.user.id;
    if (role === exports.ROLE.Employee && !isSelf) {
        throw new apollo_server_express_1.ForbiddenError('You do not have permission to view this employee');
    }
    const user = await User_1.default.findById(id).select(exports.employeeProjection);
    if (!user) {
        throw new Error('User not found');
    }
    if (role === exports.ROLE.HR && !isSelf && user.role !== exports.ROLE.Employee) {
        throw new apollo_server_express_1.ForbiddenError('HR can only view employee users');
    }
    return (0, exports.dataFromUser)(user);
};
exports.getEmployeeById = getEmployeeById;
const createEmployeeUser = async (data) => {
    const { name, email, systemRole, temporaryPassword, password, phoneNumber, mobileno, department, departmentId, designation, desgination, joiningDate, employeeId, salary, salaryType, reportingManagerId, jobType, } = data || {};
    const tempPassword = temporaryPassword ?? password;
    if (!name)
        throw new apollo_server_express_1.UserInputError('name is required');
    if (!email)
        throw new apollo_server_express_1.UserInputError('email is required');
    if (!systemRole)
        throw new apollo_server_express_1.UserInputError('systemRole is required');
    if (!tempPassword)
        throw new apollo_server_express_1.UserInputError('temporaryPassword is required');
    if (!joiningDate)
        throw new apollo_server_express_1.UserInputError('joiningDate is required');
    const normalizedEmail = (0, exports.normalizeEmail)(email);
    const existingEmail = await User_1.default.findOne({ email: normalizedEmail });
    if (existingEmail)
        throw new apollo_server_express_1.UserInputError('A user with this email already exists');
    const encryptedPassword = await bcryptjs_1.default.hash(String(tempPassword), 10);
    const targetRole = systemRole === exports.ROLE.HR ? exports.ROLE.HR : exports.ROLE.Employee;
    if (systemRole !== exports.ROLE.HR && systemRole !== exports.ROLE.Employee) {
        throw new apollo_server_express_1.UserInputError('systemRole must be either HR or Employee');
    }
    const resolvedDepartment = normalizeDepartment(targetRole, department, departmentId);
    const resolvedDesignation = designation ?? desgination;
    const resolvedPhone = normalizePhoneNumber(phoneNumber ?? mobileno);
    const resolvedEmployeeId = await ensureValidEmployeeId(employeeId);
    const resolvedJobType = validateJobType(jobType);
    if (resolvedPhone !== undefined) {
        validateIndianPhoneNumber(resolvedPhone);
    }
    if (!resolvedDepartment)
        throw new apollo_server_express_1.UserInputError('department is required');
    if (!resolvedDesignation)
        throw new apollo_server_express_1.UserInputError('designation is required');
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
    if (targetRole === exports.ROLE.HR) {
        const created = await User_1.default.create({
            ...commonPayload,
            role: exports.ROLE.HR,
        });
        await (0, notificationService_1.createNotification)(created.id, 'Account Created', 'Your account has been created by the administrator.', { type: 'success', actionUrl: '/dashboard' });
        await (0, emailService_1.sendEmailSafely)({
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
        return (0, exports.dataFromUser)(created);
    }
    if (salary === undefined || salary === null)
        throw new apollo_server_express_1.UserInputError('salary is required');
    if (Number(salary) <= 0)
        throw new apollo_server_express_1.UserInputError('salary must be greater than 0');
    const resolvedSalaryType = validateSalaryType(salaryType);
    const validatedReportingManagerId = await validateReportingManager(reportingManagerId, resolvedDesignation);
    const created = await User_1.default.create({
        ...commonPayload,
        role: exports.ROLE.Employee,
        salary: Number(salary),
        salaryType: resolvedSalaryType,
        reportingManagerId: validatedReportingManagerId,
    });
    await (0, notificationService_1.createNotification)(created.id, 'Account Created', 'Your account has been created by the administrator.', { type: 'success', actionUrl: '/dashboard' });
    await (0, emailService_1.sendEmailSafely)({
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
    return (0, exports.dataFromUser)(created);
};
exports.createEmployeeUser = createEmployeeUser;
const updateEmployeeUser = async (id, data, contextRole) => {
    const targetUser = await User_1.default.findById(id).select('role employeeId salaryType department designation reportingManagerId isActive');
    if (!targetUser)
        throw new apollo_server_express_1.UserInputError('User not found');
    const update = {};
    const nextRole = contextRole === exports.ROLE.Admin ? data?.role ?? targetUser.role : targetUser.role;
    if (contextRole === exports.ROLE.HR) {
        if (targetUser.role !== exports.ROLE.Employee) {
            throw new apollo_server_express_1.ForbiddenError('HR can only update employee users');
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
                throw new apollo_server_express_1.ForbiddenError(`HR cannot update field: ${key}`);
            }
        }
    }
    else if (contextRole !== exports.ROLE.Admin) {
        throw new apollo_server_express_1.ForbiddenError('Invalid role');
    }
    if (data?.name !== undefined && contextRole === exports.ROLE.Admin)
        update.name = data.name;
    if (data?.email !== undefined && contextRole === exports.ROLE.Admin) {
        const normalized = (0, exports.normalizeEmail)(data.email);
        if (!normalized)
            throw new apollo_server_express_1.UserInputError('email is required');
        const existingEmail = await User_1.default.findOne({ email: normalized }).select('_id');
        if (existingEmail && existingEmail.id !== id) {
            throw new apollo_server_express_1.UserInputError('A user with this email already exists');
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
    }
    else if (nextRole === exports.ROLE.HR) {
        update.department = exports.ROLE.HR;
        update.departmentId = exports.ROLE.HR;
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
    if (contextRole === exports.ROLE.Admin) {
        if (data?.salary !== undefined) {
            if (data.salary === null || Number(data.salary) <= 0) {
                throw new apollo_server_express_1.UserInputError('salary must be greater than 0');
            }
            update.salary = Number(data.salary);
        }
        if (data?.salaryType !== undefined) {
            update.salaryType = validateSalaryType(data.salaryType);
        }
        if (data?.reportingManagerId !== undefined) {
            if (data.reportingManagerId === null || data.reportingManagerId === '') {
                update.reportingManagerId = undefined;
            }
            else {
                update.reportingManagerId = await validateReportingManager(data.reportingManagerId, resolvedDesignation ?? targetUser.designation);
            }
        }
        if (data?.role !== undefined) {
            if (data.role !== exports.ROLE.Admin && data.role !== exports.ROLE.HR && data.role !== exports.ROLE.Employee) {
                throw new apollo_server_express_1.UserInputError('Invalid role');
            }
            await (0, exports.ensureAdminSafety)(id, data.role, false);
            update.role = data.role;
        }
    }
    if (data?.status !== undefined) {
        const nextStatus = (0, exports.validateEmploymentStatus)(data.status);
        update.status = nextStatus;
        update.isActive = (0, exports.isActiveFromStatus)(nextStatus);
    }
    else if (contextRole === exports.ROLE.Admin && data?.isActive !== undefined) {
        update.isActive = data.isActive;
        update.status = data.isActive ? 'Active' : 'Terminated';
    }
    if (data?.address !== undefined)
        update.address = data.address;
    if (data?.bloodGroup !== undefined)
        update.bloodGroup = data.bloodGroup;
    if (data?.country !== undefined)
        update.country = data.country;
    if (data?.state !== undefined)
        update.state = data.state;
    if (data?.city !== undefined)
        update.city = data.city;
    const effectiveEmployeeId = update.employeeId ?? targetUser.employeeId;
    if ((nextRole === exports.ROLE.HR || nextRole === exports.ROLE.Employee) && !effectiveEmployeeId) {
        throw new apollo_server_express_1.UserInputError('employeeId is required');
    }
    const effectiveDesignation = update.designation ?? targetUser.designation;
    const effectiveReportingManagerId = data?.reportingManagerId !== undefined
        ? update.reportingManagerId
        : targetUser.reportingManagerId;
    if (nextRole === exports.ROLE.Employee && !effectiveDesignation) {
        throw new apollo_server_express_1.UserInputError('designation is required');
    }
    if (nextRole === exports.ROLE.Employee && effectiveDesignation) {
        await validateReportingManager(effectiveReportingManagerId, effectiveDesignation);
    }
    const effectiveSalary = update.salary ?? (targetUser.role === exports.ROLE.Employee ? undefined : undefined);
    const requiresSalaryType = nextRole === exports.ROLE.Employee && (update.salary !== undefined || data?.salaryType !== undefined || targetUser.salaryType);
    if (requiresSalaryType && !update.salaryType && data?.salaryType === undefined && !targetUser.salaryType) {
        throw new apollo_server_express_1.UserInputError('salaryType is required');
    }
    void effectiveSalary;
    const updated = await User_1.default.findOneAndUpdate({ _id: id }, update, { new: true }).select(exports.employeeProjection);
    if (!updated)
        throw new apollo_server_express_1.UserInputError(`User with ID ${id} not found`);
    if (data?.department !== undefined || data?.departmentId !== undefined || data?.designation !== undefined || data?.desgination !== undefined) {
        await (0, notificationService_1.createNotification)(updated.id, 'Profile Updated', 'Your department or designation was updated.', { type: 'info', actionUrl: `/employees/${updated.id}` });
    }
    if (data?.role !== undefined && data.role !== targetUser.role) {
        await (0, notificationService_1.createNotification)(updated.id, 'Role Updated', `Your role has been changed to ${data.role}.`, { type: 'warning', actionUrl: `/employees/${updated.id}` });
    }
    if (data?.status !== undefined || data?.isActive !== undefined) {
        await (0, notificationService_1.createNotification)(updated.id, update.isActive === false ? 'Account Deactivated' : 'Account Status Updated', update.isActive === false
            ? 'Your account has been deactivated.'
            : 'Your account status has been updated.', { type: update.isActive === false ? 'alert' : 'info', actionUrl: `/employees/${updated.id}` });
    }
    return (0, exports.dataFromUser)(updated);
};
exports.updateEmployeeUser = updateEmployeeUser;
const updateOwnEmployeeProfile = async (userId, input) => {
    const update = {};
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
        if (!input.password)
            throw new apollo_server_express_1.UserInputError('password cannot be empty');
        update.password = await bcryptjs_1.default.hash(String(input.password), 10);
    }
    const updated = await User_1.default.findOneAndUpdate({ _id: userId }, update, { new: true }).select(exports.employeeProjection);
    if (!updated)
        throw new apollo_server_express_1.UserInputError('User not found');
    await (0, notificationService_1.createNotification)(updated.id, 'Profile Updated', 'Your employee profile has been updated successfully.', { type: 'success', actionUrl: `/employees/${updated.id}` });
    if (input?.password !== undefined) {
        await (0, emailService_1.sendEmailSafely)({
            to: updated.email,
            subject: 'Password changed successfully',
            templateName: 'passwordChanged',
            templateData: {
                name: updated.name,
            },
        });
        await (0, notificationService_1.createNotification)(updated.id, 'Password Changed', 'Your password was changed successfully.', { type: 'warning', actionUrl: `/employees/${updated.id}` });
    }
    return (0, exports.dataFromUser)(updated);
};
exports.updateOwnEmployeeProfile = updateOwnEmployeeProfile;
const uploadEmployeeProfileImage = async (userId, imageUrl) => {
    const updatedUser = await User_1.default.findByIdAndUpdate(userId, { profileImage: imageUrl }, { new: true }).select(exports.employeeProjection);
    if (!updatedUser) {
        throw new apollo_server_express_1.UserInputError('User not found');
    }
    return {
        message: 'Profile image uploaded successfully',
        profileImage: imageUrl,
        user: (0, exports.dataFromUser)(updatedUser),
    };
};
exports.uploadEmployeeProfileImage = uploadEmployeeProfileImage;
const deleteEmployeeUser = async (id) => {
    await (0, exports.ensureAdminSafety)(id, undefined, true);
    const deleted = await User_1.default.findByIdAndDelete(id);
    if (!deleted) {
        throw new Error(`User with ID ${id} not found or you do not have permission to delete it`);
    }
    return {
        success: true,
        message: `Employee with ID ${id} deleted successfully`,
    };
};
exports.deleteEmployeeUser = deleteEmployeeUser;
