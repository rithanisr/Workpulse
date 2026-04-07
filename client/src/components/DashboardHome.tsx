import React, { useEffect } from 'react';
import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery, gql } from '@apollo/client';
import DashboardStats from './DashboardStats';
import AppShell from './AppShell';

const GET_USER = gql`
  query GetUser($id: ID!) {
    getUser(id: $id) {
      name
      email
    }
  }
`;

const DashboardHome: React.FC = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  const { data, loading, error } = useQuery(GET_USER, {
    variables: { id: userId },
    skip: !userId,
  });

  useEffect(() => {
    if (!userId) {
      navigate('/');
    }
  }, [userId, navigate]);

  return (
    <AppShell
      title="Overview"
      subtitle={`Welcome back, ${userName || (data && data.getUser ? data.getUser.name : 'User')}`}
    >
      {loading && <h4>Loading...</h4>}
      {error && <h4 style={{ color: 'red' }}>Error: {error.message}</h4>}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DashboardStats />
      </Box>
    </AppShell>
  );
};

export default DashboardHome;
