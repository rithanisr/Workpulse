import React from 'react';
import { useParams } from 'react-router-dom';
import EmployeeFormPage from '../components/EmployeeFormPage';

const EmployeeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <EmployeeFormPage mode="view" employeeId={id} />;
};

export default EmployeeDetails;
