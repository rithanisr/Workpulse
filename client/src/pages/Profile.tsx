import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeFormPage from '../components/EmployeeFormPage';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId') ?? undefined;

  useEffect(() => {
    if (!userId) {
      navigate('/');
    }
  }, [navigate, userId]);

  if (!userId) {
    return null;
  }

  return <EmployeeFormPage mode="view" employeeId={userId} />;
};

export default Profile;
