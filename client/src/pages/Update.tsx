import React from 'react';
import { useParams } from 'react-router-dom';
import EmployeeFormPage from '../components/EmployeeFormPage';

const Update: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <EmployeeFormPage mode="edit" employeeId={id} />;
};

export default Update;
