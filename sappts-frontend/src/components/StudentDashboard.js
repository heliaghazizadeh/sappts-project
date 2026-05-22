import React, { useState, useEffect } from 'react';
import { TrendingUp, BookOpen } from 'lucide-react';
import Navbar from './Navbar';
import { getStudents, getCourses, getGrades, getAttendance } from '../services/api';

const StudentDashboard = ({ user, onLogout }) => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    gpa: '0.00',
    attendance: 0,
    courses: [],
    recentGrades: [],
    studentId: '',
    attendanceRecords: {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      le: 0,
      total: 0
    }
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      console.log('=== LOADING DASHBOARD DATA ===');
      console.log('User:', user);
      
      // Extract student ID from email
      const studentIdFromEmail = user.email.split('@')[0].toUpperCase();
      console.log('Student ID:', studentIdFromEmail);

      // Fetch all students - API returns plain array
      const allStudents = await getStudents();
      console.log('Total students:', allStudents.length);
      console.log('First student sample:', allStudents[0]);
      
      // Find this specific student - email is DIRECTLY on student object, not nested!
      const thisStudent = allStudents.find(s => s.email === user.email);

      console.log('This student:', thisStudent);

      if (!thisStudent) {
        console.error('Student profile not found for:', user.email);
        console.error('Available students:', allStudents.map(s => s.email));
        throw new Error('Student profile not found');
      }

      // Get GPA
      const studentGPA = thisStudent.gpa
        ? parseFloat(thisStudent.gpa).toFixed(2)
        : '0.00';
      
      console.log('Student GPA:', studentGPA);

      // Fetch ALL attendance records - API returns plain array
      const allAttendance = await getAttendance();
      console.log('Total attendance records in DB:', allAttendance.length);
      console.log('First attendance sample:', allAttendance[0]);

      // Filter attendance for THIS student
      // record.student contains the student's ID (primary key)
      const studentAttendance = allAttendance.filter(record => record.student === thisStudent.id);

      console.log('This student attendance records:', studentAttendance.length);
      console.log('Sample attendance record:', studentAttendance[0]);

      // Calculate attendance breakdown
      const attendanceBreakdown = {
        present: studentAttendance.filter(a => a.status === 'PRESENT').length,
        absent: studentAttendance.filter(a => a.status === 'ABSENT').length,
        late: studentAttendance.filter(a => a.status === 'LATE').length,
        excused: studentAttendance.filter(a => a.status === 'EXCUSED').length,
        le: studentAttendance.filter(a => a.status === 'LE').length,
        total: studentAttendance.length
      };

      console.log('Attendance breakdown:', attendanceBreakdown);

      // Calculate attendance percentage
      const attendancePercentage = attendanceBreakdown.total > 0
        ? Math.round((attendanceBreakdown.present / attendanceBreakdown.total) * 100)
        : 0;

      // Get unique courses
      const uniqueCourseIds = [...new Set(studentAttendance.map(a => a.course))];
      console.log('Unique course IDs:', uniqueCourseIds);
      
      // Fetch all courses - API returns plain array
      const allCourses = await getCourses();
      console.log('All courses:', allCourses.length);
      console.log('First course sample:', allCourses[0]);

      // Map courses with attendance data
      const coursesWithData = uniqueCourseIds.map(courseId => {
        const course = allCourses.find(c => c.id === courseId);
        const courseAttendance = studentAttendance.filter(a => a.course === courseId);
        const coursePresent = courseAttendance.filter(a => a.status === 'PRESENT').length;
        const courseTotal = courseAttendance.length;
        const courseAttendanceRate = courseTotal > 0
          ? Math.round((coursePresent / courseTotal) * 100)
          : 0;

        return {
          id: courseId,
          course_code: course?.course_code || 'Unknown',
          course_name: course?.course_name || 'Unknown Course',
          credits: course?.credits || 3,
          progress: courseAttendanceRate,
          attendanceCount: courseTotal
        };
      }).filter(c => c.id);

      console.log('Courses with data:', coursesWithData);

      // Fetch grades - API returns plain array
      const allGrades = await getGrades();
      const studentGrades = allGrades.filter(g => g.student === thisStudent.id);

      console.log('Student grades:', studentGrades.length);

      // Recent grades
      const recentGrades = studentGrades
        .sort((a, b) => new Date(b.graded_at) - new Date(a.graded_at))
        .slice(0, 4)
        .map(grade => {
          const course = allCourses.find(c => c.id === grade.course);
          return {
            course: course?.course_name || 'Unknown Course',
            assignment: grade.assignment_name || 'Assignment',
            grade: `${grade.grade}/${grade.max_grade}`,
            date: new Date(grade.graded_at).toLocaleDateString()
          };
        });

      const displayGrades = recentGrades.length > 0 ? recentGrades : [
        { course: 'No grades available', assignment: '-', grade: '-', date: '-' }
      ];

      setDashboardData({
        gpa: studentGPA,
        attendance: attendancePercentage,
        courses: coursesWithData,
        recentGrades: displayGrades,
        studentId: studentIdFromEmail,
        attendanceRecords: attendanceBreakdown
      });

      console.log('=== DASHBOARD DATA LOADED ===');
      console.log('Final data:', {
        gpa: studentGPA,
        attendance: attendancePercentage,
        coursesCount: coursesWithData.length,
        totalRecords: attendanceBreakdown.total
      });

    } catch (error) {
      console.error('=== ERROR LOADING DASHBOARD ===');
      console.error('Error:', error);
      console.error('Error details:', error.response?.data);
      
      setDashboardData({
        gpa: '0.00',
        attendance: 0,
        courses: [],
        recentGrades: [{
          course: `Error: ${error.message}`,
          assignment: 'Check console',
          grade: '-',
          date: '-'
        }],
        studentId: user.email.split('@')[0].toUpperCase(),
        attendanceRecords: {
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          le: 0,
          total: 0
        }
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
        {/* Welcome Section */}
        <div className="flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, Student!</h1>
            <p className="text-gray-600 mt-1">Student ID: {dashboardData.studentId} • Email: {user.email}</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* GPA Card */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-600">Current GPA</h3>
              <div className="flex items-center gap-1 text-blue-600 text-sm font-medium">
                <TrendingUp size={16} />
              </div>
            </div>
            <div className="text-4xl font-bold text-gray-900">{dashboardData.gpa}</div>
            <div className="text-xs text-gray-500 mt-2">
              {dashboardData.attendanceRecords.total > 0
                ? `Based on ${dashboardData.attendanceRecords.total} records`
                : 'No data available'
              }
            </div>
          </div>

          {/* Attendance Card */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-600 mb-4">Attendance</h3>
            <div className="text-4xl font-bold text-gray-900 mb-2">{dashboardData.attendance}%</div>
            <div className="text-sm text-gray-500">
              {dashboardData.attendanceRecords.present} present out of {dashboardData.attendanceRecords.total} total
            </div>
            <div className="mt-3 flex gap-2 text-xs flex-wrap">
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded">P: {dashboardData.attendanceRecords.present}</span>
              <span className="px-2 py-1 bg-red-100 text-red-700 rounded">A: {dashboardData.attendanceRecords.absent}</span>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded">L: {dashboardData.attendanceRecords.late}</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">E: {dashboardData.attendanceRecords.excused}</span>
              <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">LE: {dashboardData.attendanceRecords.le}</span>
            </div>
          </div>

          {/* Status Card */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-600 mb-4">Status</h3>
            <div className="space-y-2">
              {dashboardData.attendance < 75 && dashboardData.attendanceRecords.total > 0 && (
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5"></div>
                  <div className="text-sm text-gray-700">Low attendance alert</div>
                </div>
              )}
              {dashboardData.attendance >= 75 && dashboardData.attendance < 85 && (
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1.5"></div>
                  <div className="text-sm text-gray-700">Attendance warning</div>
                </div>
              )}
              {dashboardData.attendance >= 85 && (
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                  <div className="text-sm text-gray-700">Good attendance!</div>
                </div>
              )}
              {dashboardData.attendanceRecords.total === 0 && (
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-gray-500 rounded-full mt-1.5"></div>
                  <div className="text-sm text-gray-700">No attendance data</div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                <div className="text-sm text-gray-700">{dashboardData.courses.length} courses</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Current Courses */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Current Courses</h3>
            <div className="space-y-4">
              {dashboardData.courses.length > 0 ? (
                dashboardData.courses.map((course) => (
                  <div key={course.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{course.course_name}</h4>
                        <p className="text-sm text-gray-500">{course.course_code}</p>
                      </div>
                      <span className="text-sm font-medium text-gray-600">{course.credits} credits</span>
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">Attendance Rate</span>
                        <span className="font-medium text-gray-900">{course.progress}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-bar-fill" style={{ width: `${course.progress}%` }}></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {course.attendanceCount} classes tracked
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen size={48} className="mx-auto mb-2 opacity-50" />
                  <p>No course data available</p>
                  <p className="text-xs mt-1">Student ID: {dashboardData.studentId}</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Grades */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Grades</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-600 uppercase border-b border-gray-200">
                    <th className="pb-3">Course Name</th>
                    <th className="pb-3">Assignment</th>
                    <th className="pb-3">Grade</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentGrades.map((grade, index) => (
                    <tr key={index} className="border-b border-gray-100 last:border-0">
                      <td className="py-3 text-sm text-gray-900">{grade.course}</td>
                      <td className="py-3 text-sm text-gray-600">{grade.assignment}</td>
                      <td className="py-3">
                        <span className="text-sm font-semibold text-green-600">{grade.grade}</span>
                      </td>
                      <td className="py-3 text-sm text-gray-500">{grade.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
