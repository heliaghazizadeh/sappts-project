import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashboard';
import StudentTimetable from './components/StudentTimetable';
import StudentGradebook from './components/StudentGradebook';
import StudentMessages from './components/StudentMessages';
import AdminDashboard from './components/AdminDashboard';
import AdminUserManagement from './components/AdminUserManagement';
import AdminSettings from './components/AdminSettings';
import InstructorDashboard from './components/InstructorDashboard';
import InstructorGradeEntry from './components/InstructorGradeEntry';
import InstructorAttendance from './components/InstructorAttendance';
import AdvisorDashboard from './components/AdvisorDashboard';
import AdvisorStudents from './components/AdvisorStudents';
import AdvisorReports from './components/AdvisorReports';
import { getCurrentUser, logout as apiLogout } from './services/api';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    apiLogout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* Protected Routes - Redirect to login if not authenticated */}
        <Route
          path="/"
          element={
            user ? (
              user.role === 'STUDENT' ? (
                <StudentDashboard user={user} onLogout={handleLogout} />
              ) : user.role === 'ADMIN' ? (
                <AdminDashboard user={user} onLogout={handleLogout} />
              ) : user.role === 'INSTRUCTOR' ? (
                <InstructorDashboard user={user} onLogout={handleLogout} />
              ) : user.role === 'ADVISOR' ? (
                <AdvisorDashboard user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Admin Routes */}
        <Route
          path="/users"
          element={
            user && user.role === 'ADMIN' ? (
              <AdminUserManagement user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/settings"
          element={
            user && user.role === 'ADMIN' ? (
              <AdminSettings user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Student Routes */}
        <Route
          path="/timetable"
          element={
            user && user.role === 'STUDENT' ? (
              <StudentTimetable user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/gradebook"
          element={
            user && user.role === 'STUDENT' ? (
              <StudentGradebook user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/messages"
          element={
            user && user.role === 'STUDENT' ? (
              <StudentMessages user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Instructor Routes */}
        <Route
          path="/grades"
          element={
            user && user.role === 'INSTRUCTOR' ? (
              <InstructorGradeEntry user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/attendance"
          element={
            user && user.role === 'INSTRUCTOR' ? (
              <InstructorAttendance user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Advisor Routes */}
        <Route
          path="/students"
          element={
            user && user.role === 'ADVISOR' ? (
              <AdvisorStudents user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/reports"
          element={
            user && user.role === 'ADVISOR' ? (
              <AdvisorReports user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Catch all - redirect to home or login */}
        <Route
          path="*"
          element={<Navigate to={user ? "/" : "/login"} replace />}
        />
      </Routes>
    </Router>
  );
}

export default App;
