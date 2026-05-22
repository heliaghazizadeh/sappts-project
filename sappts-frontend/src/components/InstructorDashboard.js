import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { BookOpen, Users, ClipboardCheck, TrendingUp, BarChart } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getCourses, getStudents, getAttendance, getEnrollments } from '../services/api';

const InstructorDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    courses: [],
    totalStudents: 0,
    avgAttendance: 0,
    avgGPA: 0,
    recentActivity: [],
    attendanceBreakdown: []
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Fetch all data
      const [allCourses, allStudents, allAttendance, allEnrollments] = await Promise.all([
        getCourses(),
        getStudents(),
        getAttendance(),
        getEnrollments()
      ]);

      // Mock: Get instructor's courses (first 5 for demo)
      const instructorCourses = allCourses.slice(0, 5);
      const courseIds = instructorCourses.map(c => c.id);

      // Get enrollments for instructor's courses
      const courseEnrollments = allEnrollments.filter(e => courseIds.includes(e.course));

      // Count unique students across all courses
      const uniqueStudentIds = new Set(courseEnrollments.map(e => e.student));
      const totalStudents = uniqueStudentIds.size;

      // Get attendance records for instructor's courses
      const courseAttendance = allAttendance.filter(a => courseIds.includes(a.course));

      // Calculate average attendance
      const presentCount = courseAttendance.filter(a => a.status === 'PRESENT').length;
      const avgAttendance = courseAttendance.length > 0
        ? Math.round((presentCount / courseAttendance.length) * 100)
        : 0;

      // Calculate average GPA from students
      const avgGPA = allStudents.length > 0
        ? (allStudents.reduce((sum, s) => sum + parseFloat(s.gpa || 0), 0) / allStudents.length).toFixed(2)
        : '0.00';

      // Prepare courses with student counts
      const coursesWithData = instructorCourses.map(course => {
        const enrollments = courseEnrollments.filter(e => e.course === course.id);
        const courseAtts = courseAttendance.filter(a => a.course === course.id);
        return {
          ...course,
          studentCount: enrollments.length,
          recordCount: courseAtts.length
        };
      });

      // Recent activity (last 10 attendance records)
      const recentActivity = courseAttendance
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10)
        .map(att => {
          const course = allCourses.find(c => c.id === att.course);
          const student = allStudents.find(s => s.id === att.student);
          return {
            message: `Attendance marked for ${course?.course_name || 'Unknown Course'} - ${att.status}`,
            time: new Date(att.date).toLocaleDateString(),
            status: att.status
          };
        });

      // Attendance breakdown for pie chart
      const attendanceBreakdown = [
        {
          name: 'Present',
          value: courseAttendance.filter(a => a.status === 'PRESENT').length,
          color: '#10B981'
        },
        {
          name: 'Late',
          value: courseAttendance.filter(a => a.status === 'LATE').length,
          color: '#F59E0B'
        },
        {
          name: 'Absent',
          value: courseAttendance.filter(a => a.status === 'ABSENT').length,
          color: '#EF4444'
        },
        {
          name: 'Excused',
          value: courseAttendance.filter(a => a.status === 'EXCUSED').length,
          color: '#3B82F6'
        }
      ].filter(item => item.value > 0);

      setDashboardData({
        courses: coursesWithData,
        totalStudents,
        avgAttendance,
        avgGPA,
        recentActivity,
        attendanceBreakdown
      });

    } catch (error) {
      console.error('Error loading dashboard:', error);
      // Fallback to mock data
      setDashboardData({
        courses: [
          { id: 1, course_name: 'Introduction to Programming', course_code: 'CS101', studentCount: 35, recordCount: 140 },
          { id: 2, course_name: 'Data Structures', course_code: 'CS201', studentCount: 28, recordCount: 112 },
          { id: 3, course_name: 'Calculus I', course_code: 'MATH101', studentCount: 42, recordCount: 168 },
          { id: 4, course_name: 'Linear Algebra', course_code: 'MATH201', studentCount: 30, recordCount: 120 },
          { id: 5, course_name: 'Physics I', course_code: 'PHYS101', studentCount: 25, recordCount: 100 }
        ],
        totalStudents: 142,
        avgAttendance: 87,
        avgGPA: '3.45',
        recentActivity: [
          { message: 'Attendance marked for CS101 - LATE', time: '12/30/2025', status: 'LATE' },
          { message: 'Attendance marked for CS201 - LATE', time: '12/30/2025', status: 'LATE' },
          { message: 'Attendance marked for MATH101 - LATE', time: '12/30/2025', status: 'LATE' },
          { message: 'Attendance marked for CS101 - PRESENT', time: '12/29/2025', status: 'PRESENT' },
          { message: 'Attendance marked for CS201 - PRESENT', time: '12/29/2025', status: 'PRESENT' }
        ],
        attendanceBreakdown: [
          { name: 'Present', value: 60, color: '#10B981' },
          { name: 'Late', value: 40, color: '#F59E0B' }
        ]
      });
    } finally {
      setLoading(false);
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Instructor Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user.name}! Here's an overview of your classes.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">My Courses</div>
              <BookOpen size={20} className="text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.courses.length}</div>
            <div className="text-xs text-gray-500 mt-1">Active this semester</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Students</div>
              <Users size={20} className="text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.totalStudents}</div>
            <div className="text-xs text-gray-500 mt-1">Across all courses</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Avg Attendance</div>
              <ClipboardCheck size={20} className="text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.avgAttendance}%</div>
            <div className="text-xs text-green-600 font-medium mt-1">Overall rate</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Avg GPA</div>
              <TrendingUp size={20} className="text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardData.avgGPA}</div>
            <div className="text-xs text-gray-500 mt-1">All students</div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* My Courses - Takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">My Courses</h2>
              <div className="space-y-4">
                {dashboardData.courses.map((course) => (
                  <div key={course.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <BookOpen size={24} className="text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{course.course_code}</h3>
                          <p className="text-sm text-gray-600">{course.course_name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-600">Students</div>
                        <div className="text-xl font-bold text-gray-900">{course.studentCount}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">{course.recordCount}</span> attendance records
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate('/grades')}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Grade
                      </button>
                      <button
                        onClick={() => navigate('/attendance')}
                        className="flex-1 px-3 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Attendance Breakdown */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Attendance Status Breakdown</h3>
              {dashboardData.attendanceBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={dashboardData.attendanceBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {dashboardData.attendanceBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BarChart size={48} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No attendance data yet</p>
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {dashboardData.recentActivity.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      activity.status === 'PRESENT' ? 'bg-green-500' :
                      activity.status === 'LATE' ? 'bg-yellow-500' :
                      activity.status === 'ABSENT' ? 'bg-red-500' :
                      'bg-blue-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
                {dashboardData.recentActivity.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/attendance')}
                  className="w-full px-4 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <ClipboardCheck size={18} />
                  Mark Attendance
                </button>
                <button
                  onClick={() => navigate('/grades')}
                  className="w-full px-4 py-3 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <BookOpen size={18} />
                  Enter Grades
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InstructorDashboard;
