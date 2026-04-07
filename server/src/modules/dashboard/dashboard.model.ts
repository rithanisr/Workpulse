import User from '../../models/User';
import { ROLE } from '../employee/employee.model';

export const getDashboardStatsSummary = async () => {
  const [userCounts, employeeStatusCounts, departmentCounts] = await Promise.all([
    User.aggregate([
      {
        $facet: {
          totalUsers: [{ $count: 'count' }],
          totalEmployees: [{ $match: { role: ROLE.Employee } }, { $count: 'count' }],
          totalHR: [{ $match: { role: ROLE.HR } }, { $count: 'count' }],
        },
      },
    ]),
    User.aggregate([
      { $match: { role: ROLE.Employee } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    User.aggregate([
      { $match: { role: ROLE.Employee } },
      {
        $project: {
          department: {
            $ifNull: ['$department', '$departmentId'],
          },
        },
      },
      {
        $match: {
          department: { $nin: [null, ''] },
        },
      },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const counts = userCounts[0] ?? {};
  const activeEmployees = employeeStatusCounts
    .filter((item) => item._id === 'Active' || item._id === 'OnLeave')
    .reduce((sum, item) => sum + item.count, 0);
  const inactiveEmployees = employeeStatusCounts
    .filter((item) => item._id === 'Resigned' || item._id === 'Terminated')
    .reduce((sum, item) => sum + item.count, 0);

  return {
    totalUsers: counts.totalUsers?.[0]?.count ?? 0,
    totalEmployees: counts.totalEmployees?.[0]?.count ?? 0,
    totalHR: counts.totalHR?.[0]?.count ?? 0,
    activeEmployees,
    inactiveEmployees,
    departmentCounts: departmentCounts.map((item) => ({
      department: item._id,
      count: item.count,
    })),
  };
};
