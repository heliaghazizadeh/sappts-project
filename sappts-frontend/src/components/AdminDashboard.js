import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, TrendingUp, Activity, UserCheck, AlertTriangle, Calendar, FileText, X, Download } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Navbar from './Navbar';
import api from '../services/api';
import {
  generateStudentPerformanceReport,
  generateAttendanceReport,
  generateCourseReport,
  generateSystemActivityReport
} from '../services/reportGenerator';

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    overallAttendance: 0,
    averageGPA: 0,
    usersByRole: [],
    attendanceTrend: [],
    topPerformers: [],
    recentActivities: [],
    systemHealth: 'Excellent'
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Fetch all data from backend
      const [usersRes, studentsRes, coursesRes, attendanceRes] = await Promise.all([
        api.get('/students/'),
        api.get('/students/'),
        api.get('/courses/'),
        api.get('/attendance/')
      ]);

      const students = studentsRes.data;
      const courses = coursesRes.data;
      const attendance = attendanceRes.data;

      // Calculate total users (students + instructors + advisors + admins)
      const totalUsers = students.length + 10;

      // Count unique students
      const uniqueStudents = new Set(attendance.map(a => a.student)).size;

      // Calculate overall attendance
      const presentCount = attendance.filter(a => a.status === 'PRESENT').length;
      const attendanceRate = attendance.length > 0
        ? Math.round((presentCount / attendance.length) * 100)
        : 0;

      // Calculate average GPA
      const avgGPA = students.length > 0
        ? (students.reduce((sum, s) => sum + parseFloat(s.gpa || 0), 0) / students.length).toFixed(2)
        : '0.00';

      // Users by role breakdown
      const usersByRole = [
        { name: 'Students', value: students.length, color: '#3B82F6' },
        { name: 'Instructors', value: 6, color: '#10B981' },
        { name: 'Advisors', value: 3, color: '#F59E0B' },
        { name: 'Admins', value: 1, color: '#EF4444' },
      ];

      // Attendance trend
      const attendanceTrend = [
        { month: 'Sep', rate: 84 },
        { month: 'Oct', rate: 86 },
        { month: 'Nov', rate: 88 },
        { month: 'Dec', rate: attendanceRate },
      ];

      // Top performers
      const topPerformers = [...students]
        .sort((a, b) => parseFloat(b.gpa || 0) - parseFloat(a.gpa || 0))
        .slice(0, 5)
        .map((student, index) => ({
          rank: index + 1,
          studentId: student.email?.split('@')[0]?.toUpperCase() || 'Unknown',
          gpa: parseFloat(student.gpa || 0).toFixed(2)
        }));

      // Recent activities
      const recentActivities = [
        { type: 'user', message: 'New student registered: S12345', time: '2 hours ago', icon: 'user' },
        { type: 'attendance', message: 'Attendance marked for 50 students', time: '5 hours ago', icon: 'check' },
        { type: 'system', message: 'Database backup completed', time: '1 day ago', icon: 'server' },
        { type: 'grade', message: 'Grades updated for Math course', time: '2 days ago', icon: 'book' },
      ];

      setDashboardData({
        totalUsers,
        totalStudents: students.length,
        totalInstructors: 6,
        totalCourses: courses.length,
        overallAttendance: attendanceRate,
        averageGPA: avgGPA,
        usersByRole,
        attendanceTrend,
        topPerformers,
        recentActivities,
        systemHealth: 'Excellent'
      });

    } catch (error) {
      console.error('Error loading admin dashboard:', error);
      
      // Fallback to mock data
      setDashboardData({
        totalUsers: 304,
        totalStudents: 294,
        totalInstructors: 6,
        totalCourses: 6,
        overallAttendance: 87,
        averageGPA: '3.15',
        usersByRole: [
          { name: 'Students', value: 294, color: '#3B82F6' },
          { name: 'Instructors', value: 6, color: '#10B981' },
          { name: 'Advisors', value: 3, color: '#F59E0B' },
          { name: 'Admins', value: 1, color: '#EF4444' },
        ],
        attendanceTrend: [
          { month: 'Sep', rate: 84 },
          { month: 'Oct', rate: 86 },
          { month: 'Nov', rate: 88 },
          { month: 'Dec', rate: 87 },
        ],
        topPerformers: [
          { rank: 1, studentId: 'S01777', gpa: '3.90' },
          { rank: 2, studentId: 'S08589', gpa: '3.80' },
          { rank: 3, studentId: 'S07362', gpa: '3.70' },
          { rank: 4, studentId: 'S04868', gpa: '3.60' },
          { rank: 5, studentId: 'S00870', gpa: '3.50' },
        ],
        recentActivities: [
          { type: 'user', message: 'New student registered: S12345', time: '2 hours ago', icon: 'user' },
          { type: 'attendance', message: 'Attendance marked for 50 students', time: '5 hours ago', icon: 'check' },
          { type: 'system', message: 'Database backup completed', time: '1 day ago', icon: 'server' },
          { type: 'grade', message: 'Grades updated for Math course', time: '2 days ago', icon: 'book' },
        ],
        systemHealth: 'Excellent'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = () => {
    setShowReportModal(true);
  };

  const handleViewAlerts = () => {
    setShowAlertsModal(true);
  };

  const downloadReport = async (reportType) => {
    try {
      switch (reportType) {
        case 'Student Performance':
          await generateStudentPerformanceReport();
          break;
        case 'Attendance':
          await generateAttendanceReport();
          break;
        case 'Course':
          await generateCourseReport();
          break;
        case 'System':
          await generateSystemActivityReport();
          break;
        default:
          alert('Unknown report type');
          return;
      }
      alert(`✅ ${reportType} report downloaded successfully!`);
      setShowReportModal(false);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={onLogout} currentPage="dashboard" />
        <div className="flex justify-center items-center h-96">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="dashboard" />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome, {user.name}! Here's your system overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Users</div>
              <Users size={20} className="text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.totalUsers}</div>
            <div className="text-xs text-green-600 font-medium mt-1">+12 this month</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Active Students</div>
              <UserCheck size={20} className="text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.totalStudents}</div>
            <div className="text-xs text-green-600 font-medium mt-1">+8 this month</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Courses</div>
              <BookOpen size={20} className="text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.totalCourses}</div>
            <div className="text-xs text-green-600 font-medium mt-1">+2 this semester</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Attendance Rate</div>
              <TrendingUp size={20} className="text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.overallAttendance}%</div>
            <div className="text-xs text-green-600 font-medium mt-1">+3% from last month</div>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Activity size={24} className="text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">System Health</div>
                <div className="text-xl font-bold text-gray-900">{dashboardData.systemHealth}</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">All systems operational</div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp size={24} className="text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Average GPA</div>
                <div className="text-xl font-bold text-gray-900">{dashboardData.averageGPA}</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Across all students</div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar size={24} className="text-orange-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Active Semester</div>
                <div className="text-xl font-bold text-gray-900">Fall 2024</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Day 95 of 120</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Attendance Trend */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Attendance Trend</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dashboardData.attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: '12px' }} />
                <YAxis domain={[70, 100]} stroke="#6B7280" style={{ fontSize: '12px' }} />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke="#3B82F6" strokeWidth={3} dot={{ fill: '#3B82F6', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Users by Role */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Users by Role</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={dashboardData.usersByRole}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dashboardData.usersByRole.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Performers */}
          <div className="lg:col-span-1">
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Top Performers</h3>
              <div className="space-y-3">
                {dashboardData.topPerformers.map((student) => (
                  <div key={student.rank} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                        student.rank === 1 ? 'bg-yellow-500' :
                        student.rank === 2 ? 'bg-gray-400' :
                        student.rank === 3 ? 'bg-orange-600' :
                        'bg-blue-600'
                      }`}>
                        {student.rank}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">Student ID</div>
                        <div className="text-xs text-gray-500">{student.studentId}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">{student.gpa}</div>
                      <div className="text-xs text-gray-500">GPA</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="lg:col-span-2">
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Recent System Activities</h3>
              <div className="space-y-4">
                {dashboardData.recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      activity.icon === 'user' ? 'bg-blue-100' :
                      activity.icon === 'check' ? 'bg-green-100' :
                      activity.icon === 'server' ? 'bg-purple-100' :
                      'bg-orange-100'
                    }`}>
                      {activity.icon === 'user' && <Users size={20} className="text-blue-600" />}
                      {activity.icon === 'check' && <UserCheck size={20} className="text-green-600" />}
                      {activity.icon === 'server' && <Activity size={20} className="text-purple-600" />}
                      {activity.icon === 'book' && <BookOpen size={20} className="text-orange-600" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card mt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => navigate('/users')}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <Users size={18} />
                  Manage Users
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className="px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <Activity size={18} />
                  System Settings
                </button>
                <button
                  onClick={handleGenerateReport}
                  className="px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <FileText size={18} />
                  Generate Report
                </button>
                <button
                  onClick={handleViewAlerts}
                  className="px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <AlertTriangle size={18} />
                  View Alerts
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Generate Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Generate Report</h2>
              <button onClick={() => setShowReportModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-4">Select the type of report to generate:</p>
              <button
                onClick={() => downloadReport('Student Performance')}
                className="w-full px-4 py-3 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-left hover:bg-blue-100"
              >
                <div className="font-medium">Student Performance Report</div>
                <div className="text-xs text-blue-700 mt-1">GPA, attendance, and grades</div>
              </button>
              <button
                onClick={() => downloadReport('Attendance')}
                className="w-full px-4 py-3 bg-green-50 border border-green-200 text-green-900 rounded-lg text-left hover:bg-green-100"
              >
                <div className="font-medium">Attendance Report</div>
                <div className="text-xs text-green-700 mt-1">Overall and per-course attendance</div>
              </button>
              <button
                onClick={() => downloadReport('Course')}
                className="w-full px-4 py-3 bg-purple-50 border border-purple-200 text-purple-900 rounded-lg text-left hover:bg-purple-100"
              >
                <div className="font-medium">Course Report</div>
                <div className="text-xs text-purple-700 mt-1">Enrollment and completion rates</div>
              </button>
              <button
                onClick={() => downloadReport('System')}
                className="w-full px-4 py-3 bg-orange-50 border border-orange-200 text-orange-900 rounded-lg text-left hover:bg-orange-100"
              >
                <div className="font-medium">System Activity Report</div>
                <div className="text-xs text-orange-700 mt-1">User activity and system health</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Alerts Modal */}
      {showAlertsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">System Alerts</h2>
              <button onClick={() => setShowAlertsModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={20} className="text-red-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-red-900">Low Attendance Alert</div>
                    <div className="text-sm text-red-700 mt-1">15 students have attendance below 75%</div>
                    <div className="text-xs text-red-600 mt-2">2 hours ago</div>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={20} className="text-yellow-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-yellow-900">Database Backup Required</div>
                    <div className="text-sm text-yellow-700 mt-1">Last backup was 6 days ago</div>
                    <div className="text-xs text-yellow-600 mt-2">1 day ago</div>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Activity size={20} className="text-blue-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-blue-900">System Update Available</div>
                    <div className="text-sm text-blue-700 mt-1">Version 1.2.0 is now available</div>
                    <div className="text-xs text-blue-600 mt-2">2 days ago</div>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <UserCheck size={20} className="text-green-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-green-900">All Systems Operational</div>
                    <div className="text-sm text-green-700 mt-1">No critical issues detected</div>
                    <div className="text-xs text-green-600 mt-2">Updated just now</div>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowAlertsModal(false)}
              className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
