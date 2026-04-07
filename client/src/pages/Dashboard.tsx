import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
} from '@mui/material';
import { Link } from 'react-router-dom';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation, useQuery, gql } from '@apollo/client';
import { DELETE_EMPLOYEE } from '../components/graphql';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { useAppSnackbar } from '../components/AppSnackbarProvider';

const GET_EMPLOYEES = gql`
  query GetEmployees($page: Int, $limit: Int, $search: String, $department: String) {
    getAll(page: $page, limit: $limit, search: $search, department: $department) {
      users {
        id
        employeeId
        name
        email
        phoneNumber
        designation
        department
        status
      }
      totalCount
      currentPage
      totalPages
    }
  }
`;

const GET_DEPARTMENT_OPTIONS = gql`
  query GetDepartmentOptions {
    getDashboardStats {
      departmentCounts {
        department
      }
    }
  }
`;

interface EmployeeData {
  id: string;
  employeeId?: string;
  name: string;
  email: string;
  phoneNumber?: string;
  designation?: string;
  department?: string;
  status?: 'Active' | 'OnLeave' | 'Resigned' | 'Terminated';
}

interface GetEmployeesResponse {
  getAll: {
    users: EmployeeData[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
  };
}

interface DepartmentOptionsResponse {
  getDashboardStats: {
    departmentCounts: Array<{
      department: string;
    }>;
  };
}

const Dashboard = () => {
  const role = localStorage.getItem('role') ?? 'Employee';
  const canDelete = role === 'Admin';
  const canFilter = role === 'Admin' || role === 'HR';
  const { showSnackbar } = useAppSnackbar();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeToDelete, setEmployeeToDelete] = useState<EmployeeData | null>(null);

  const { data, loading, error, refetch } = useQuery<GetEmployeesResponse>(GET_EMPLOYEES, {
    variables: {
      page: page + 1,
      limit: rowsPerPage,
      search: undefined,
      department: undefined,
    },
  });
  const { data: departmentData } = useQuery<DepartmentOptionsResponse>(GET_DEPARTMENT_OPTIONS, {
    skip: !canFilter,
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(0);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    refetch({
      page: page + 1,
      limit: rowsPerPage,
      search: debouncedSearch || undefined,
      department: department || undefined,
    });
  }, [page, rowsPerPage, debouncedSearch, department, refetch]);

  const [deleteEmployee] = useMutation(DELETE_EMPLOYEE, {
    onCompleted: () => {
      refetch({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        department: department || undefined,
      });
    },
  });

  const users = data?.getAll?.users ?? [];
  const totalCount = data?.getAll?.totalCount ?? 0;

  const departmentOptions = useMemo(() => {
    const uniqueDepartments = new Set(
      (departmentData?.getDashboardStats?.departmentCounts ?? [])
        .map((item) => item.department)
        .filter((value): value is string => Boolean(value))
    );

    return Array.from(uniqueDepartments).sort((a, b) => a.localeCompare(b));
  }, [departmentData]);

  const handleDelete = async (id: string) => {
    try {
      const { data } = await deleteEmployee({ variables: { id } });

      if (data?.deleteData?.success) {
        showSnackbar('Employee Deleted');
      }
    } catch (mutationError) {
      console.error('Error deleting employee:', mutationError);
    }
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <TableContainer component={Paper}>
      {canFilter && (
        <Box
          sx={{
            p: 2,
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <TextField
            label="Search by name or email"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            size="small"
            sx={{ minWidth: { xs: '100%', sm: 280 } }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 220 } }}>
            <InputLabel id="department-filter-label">Department</InputLabel>
            <Select
              labelId="department-filter-label"
              value={department}
              label="Department"
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">All Departments</MenuItem>
              {departmentOptions.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      )}

      <Table>
        <TableHead>
          <TableRow>
            <TableCell align="center">Employee ID</TableCell>
            <TableCell align="center">Name</TableCell>
            <TableCell align="center">Email</TableCell>
            <TableCell align="center">Phone Number</TableCell>
            <TableCell align="center">Designation</TableCell>
            <TableCell align="center">Status</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((employee, index) => (
            <TableRow key={employee.id}>
              <TableCell align="center">{employee.employeeId ?? page * rowsPerPage + index + 1}</TableCell>
              <TableCell align="center">{employee.name}</TableCell>
              <TableCell align="center">{employee.email}</TableCell>
              <TableCell align="center">{employee.phoneNumber}</TableCell>
              <TableCell align="center">{employee.designation}</TableCell>
              <TableCell align="center">{employee.status ?? 'Active'}</TableCell>
              <TableCell align="center">
                <IconButton
                  component={Link}
                  to={`/employees/${employee.id}`}
                  color="primary"
                  aria-label={`View ${employee.name}`}
                  sx={{ mr: 1 }}
                >
                  <VisibilityRoundedIcon />
                </IconButton>
                {canDelete && (
                  <IconButton
                    onClick={() => setEmployeeToDelete(employee)}
                    color="error"
                    aria-label={`Delete ${employee.name}`}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
      />
      <ConfirmationDialog
        open={Boolean(employeeToDelete)}
        actionLabel="delete"
        employeeId={employeeToDelete?.employeeId}
        employeeName={employeeToDelete?.name}
        onCancel={() => setEmployeeToDelete(null)}
        onConfirm={async () => {
          if (!employeeToDelete) return;
          const selectedEmployee = employeeToDelete;
          setEmployeeToDelete(null);
          await handleDelete(selectedEmployee.id);
        }}
      />
    </TableContainer>
  );
};

export default Dashboard;
