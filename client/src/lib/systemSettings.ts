export type AttendancePolicy = {
  workStartTime: string;
  lateGraceMinutes: number;
};

export type OrganizationProfile = {
  companyName: string;
  officeHours: string;
  timezone: string;
};

export type SystemSettings = {
  organization: OrganizationProfile;
  attendance: AttendancePolicy;
  leaveTypes: string[];
  departments: Record<string, string[]>;
};

export const DEFAULT_DEPARTMENT_DESIGNATIONS: Record<string, string[]> = {
  Engineering: [
    'Frontend Developer',
    'Backend Developer',
    'QA Engineer',
    'DevOps Engineer',
    'Junior Software Engineer (Full stack)',
    'Senior Software Engineer',
    'Intern',
    'Engineering Manager',
  ],
  HR: [
    'HR Executive',
    'HR Manager',
    'Recruiter',
    'Talent Acquisition Specialist',
    'HR Intern',
  ],
  Finance: [
    'Accountant',
    'Financial Analyst',
    'Payroll Specialist',
    'Finance Manager',
    'Accounts Executive',
  ],
  Marketing: [
    'Digital Marketer',
    'SEO Specialist',
    'Content Writer',
    'Marketing Manager',
    'Social Media Manager',
    'Product Marketing Manager',
  ],
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  organization: {
    companyName: 'WorkPulse',
    officeHours: '09:00 AM - 06:00 PM',
    timezone: 'Asia/Calcutta',
  },
  attendance: {
    workStartTime: '09:00',
    lateGraceMinutes: 10,
  },
  leaveTypes: ['Sick Leave', 'Casual Leave', 'Paid Leave', 'Emergency Leave', 'Work From Home'],
  departments: DEFAULT_DEPARTMENT_DESIGNATIONS,
};

const STORAGE_KEY = 'workpulse-system-settings';

const sanitizeText = (value: unknown, fallback: string) => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const sanitizeStringList = (value: unknown, fallback: string[]) => {
  if (!Array.isArray(value)) {
    return [...fallback];
  }

  const normalized = value
    .map((item) => String(item ?? '').trim())
    .filter(Boolean);

  return normalized.length > 0 ? Array.from(new Set(normalized)) : [...fallback];
};

const sanitizeDepartmentMap = (value: unknown) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ...DEFAULT_DEPARTMENT_DESIGNATIONS };
  }

  const entries = Object.entries(value as Record<string, unknown>)
    .map(([department, designations]) => {
      const normalizedDepartment = String(department ?? '').trim();
      const normalizedDesignations = sanitizeStringList(designations, []);
      return [normalizedDepartment, normalizedDesignations] as const;
    })
    .filter(([department, designations]) => department && designations.length > 0);

  return entries.length > 0
    ? Object.fromEntries(entries)
    : { ...DEFAULT_DEPARTMENT_DESIGNATIONS };
};

export const normalizeSystemSettings = (value: unknown): SystemSettings => {
  const source = value && typeof value === 'object' ? (value as Partial<SystemSettings>) : {};

  return {
    organization: {
      companyName: sanitizeText(source.organization?.companyName, DEFAULT_SYSTEM_SETTINGS.organization.companyName),
      officeHours: sanitizeText(source.organization?.officeHours, DEFAULT_SYSTEM_SETTINGS.organization.officeHours),
      timezone: sanitizeText(source.organization?.timezone, DEFAULT_SYSTEM_SETTINGS.organization.timezone),
    },
    attendance: {
      workStartTime: sanitizeText(source.attendance?.workStartTime, DEFAULT_SYSTEM_SETTINGS.attendance.workStartTime),
      lateGraceMinutes: Math.max(
        0,
        Number.isFinite(Number(source.attendance?.lateGraceMinutes))
          ? Number(source.attendance?.lateGraceMinutes)
          : DEFAULT_SYSTEM_SETTINGS.attendance.lateGraceMinutes
      ),
    },
    leaveTypes: sanitizeStringList(source.leaveTypes, DEFAULT_SYSTEM_SETTINGS.leaveTypes),
    departments: sanitizeDepartmentMap(source.departments),
  };
};

export const getSystemSettings = (): SystemSettings => {
  if (typeof window === 'undefined') {
    return DEFAULT_SYSTEM_SETTINGS;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_SYSTEM_SETTINGS;
    }

    return normalizeSystemSettings(JSON.parse(stored));
  } catch {
    return DEFAULT_SYSTEM_SETTINGS;
  }
};

export const saveSystemSettings = (settings: SystemSettings) => {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized = normalizeSystemSettings(settings);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent('workpulse-settings-updated', { detail: normalized }));
};

export const resetSystemSettings = () => {
  saveSystemSettings(DEFAULT_SYSTEM_SETTINGS);
};

export const getDepartmentDesignations = () => getSystemSettings().departments;

export const getDepartmentOptions = () => Object.keys(getDepartmentDesignations());

export const getLeaveTypes = () => getSystemSettings().leaveTypes;

export const getAttendancePolicy = () => getSystemSettings().attendance;

export const parseTimeToMinutes = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return 9 * 60;
  }

  return hours * 60 + minutes;
};

export const getLateThresholdMinutes = () => {
  const attendance = getAttendancePolicy();
  return parseTimeToMinutes(attendance.workStartTime) + attendance.lateGraceMinutes;
};

export const formatTimeDisplay = (value: string) => {
  const [rawHours, rawMinutes] = value.split(':').map(Number);

  if (!Number.isFinite(rawHours) || !Number.isFinite(rawMinutes)) {
    return value;
  }

  const suffix = rawHours >= 12 ? 'PM' : 'AM';
  const hours12 = rawHours % 12 || 12;

  return `${String(hours12).padStart(2, '0')}:${String(rawMinutes).padStart(2, '0')} ${suffix}`;
};
