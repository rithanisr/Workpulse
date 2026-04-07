import React from 'react';
// import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './pages/Header';

import DashboardHome from './components/DashboardHome';
import Createemployee from './pages/Createemployee';
import ForgotPassword from './pages/ForgotPassword';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import Employees from './pages/Employees';
import Update from './pages/Update';
import EmployeeDetails from './pages/EmployeeDetails';
import Attendance from './pages/Attendance';
import LeaveList from './pages/LeaveList';
import LeaveApprovalDashboard from './pages/LeaveApprovalDashboard';
import Performance from './pages/Performance';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import { gql, useQuery } from "@apollo/client";

const HELLO_QUERY = gql`
  query {
    hello
  }
`;

const App: React.FC = () => {
    const { data, loading, error } = useQuery(HELLO_QUERY);

  return (
    <>
      {/* {loading && <p>Connecting to backend...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>} */}
     
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Header />} />
          <Route path='/login' element={<Login />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/reset-password' element={<ResetPassword />} />
          <Route path='/dashboard' element={<DashboardHome />} />
          <Route path='/attendance' element={<Attendance />} />
          <Route path='/employees' element={<Employees />} />
          <Route path='/employees/:id' element={<EmployeeDetails />} />
          <Route path='/createemployee' element={<Createemployee />} />
          <Route path='/update/:id' element={<Update />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/leave/my' element={<LeaveList />} />
          <Route path='/leave/approvals' element={<LeaveApprovalDashboard />} />
          <Route path='/performance' element={<Performance />} />
          <Route path='/settings' element={<Settings />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
