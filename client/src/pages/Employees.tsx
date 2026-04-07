import React from 'react';
import AppShell from '../components/AppShell';
import Dashboard from './Dashboard';

const Employees: React.FC = () => {
  return (
    <AppShell title="Employees" subtitle="Browse and manage employee records">
      <Dashboard />
    </AppShell>
  );
};

export default Employees;
