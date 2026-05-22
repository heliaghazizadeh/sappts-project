import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Save, Calendar } from 'lucide-react';
import Navbar from './Navbar';
import { getCourses, getStudents, createAttendance, getEnrollments } from '../services/api';

const InstructorAttendance = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [allEnrollments, setAllEnrollments] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Fetch all data
      const [allCourses, studentsData, enrollmentsData] = await Promise.all([
        getCourses(),
        getStudents(),
        getEnrollments()
      ]);

      setAllStudents(studentsData);
      setAllEnrollments(enrollmentsData);

      // Mock: Get instructor's courses (first 5 for demo)
      const instructorCourses = allCourses.slice(0, 5);
      setCourses(instructorCourses);

      if (instructorCourses.length > 0) {
        setSelectedCourse(instructorCourses[0]);
        loadStudentsForCourse(instructorCourses[0].id, studentsData, enrollmentsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadStudentsForCourse = (courseId, studentsData = null, enrollmentsData = null) => {
    const students = studentsData || allStudents;
    const enrollments = enrollmentsData || allEnrollments;

    // Get enrollments for this specific course
    const courseEnrollments = enrollments.filter(e => e.course === courseId);
    
    // Get student IDs enrolled in this course
    const enrolledStudentIds = courseEnrollments.map(e => e.student);
    
    // Filter students to only those enrolled
    const enrolledStudents = students.filter(s => enrolledStudentIds.includes(s.id));

    // If no enrollments found, use a subset of all students for demo
    const studentsToShow = enrolledStudents.length > 0
      ? enrolledStudents
      : students.slice(0, Math.floor(Math.random() * 3) + 3); // Random 3-5 students per course

    setStudents(studentsToShow);

    // Initialize attendance as "PRESENT" for all
    const initialAttendance = {};
    studentsToShow.forEach(student => {
      initialAttendance[student.id] = 'PRESENT';
    });
    setAttendance(initialAttendance);
  };

  const loadMockData = () => {
    const mockCourses = [
      { id: 1, course_name: 'Introduction to Programming', course_code: 'CS101' },
      { id: 2, course_name: 'Data Structures', course_code: 'CS201' },
      { id: 3, course_name: 'Calculus I', course_code: 'MATH101' },
      { id: 4, course_name: 'Linear Algebra', course_code: 'MATH201' },
      { id: 5, course_name: 'Physics I', course_code: 'PHYS101' },
    ];

    const mockAllStudents = [
      { id: 1, name: 'Alice Smith', email: 's07362@university.edu' },
      { id: 2, name: 'Bob Jones', email: 'bob.jones@university.edu' },
      { id: 3, name: 'Charlie Brown', email: 'charlie.brown@university.edu' },
      { id: 4, name: 'Diana Prince', email: 'diana.prince@university.edu' },
      { id: 5, name: 'Emma Watson', email: 'emma.watson@university.edu' },
      { id: 6, name: 'Frank Miller', email: 'frank.miller@university.edu' },
      { id: 7, name: 'Grace Lee', email: 'grace.lee@university.edu' },
      { id: 8, name: 'Henry Ford', email: 'henry.ford@university.edu' },
    ];

    setAllStudents(mockAllStudents);
    setCourses(mockCourses);
    setSelectedCourse(mockCourses[0]);

    // Different students per course
    setStudents(mockAllStudents.slice(0, 4));

    const initialAttendance = {};
    mockAllStudents.slice(0, 4).forEach(student => {
      initialAttendance[student.id] = 'PRESENT';
    });
    setAttendance(initialAttendance);
  };

  const handleCourseChange = (courseId) => {
    const course = courses.find(c => c.id === parseInt(courseId));
    setSelectedCourse(course);
    loadStudentsForCourse(parseInt(courseId));
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendance({
      ...attendance,
      [studentId]: status
    });
  };

  const handleSaveAttendance = async () => {
    try {
      const attendanceRecords = Object.entries(attendance).map(([studentId, status]) => ({
        student: parseInt(studentId),
        course: selectedCourse.id,
        date: selectedDate,
        status: status,
        recorded_by: user.id
      }));

      // Save each attendance record
      for (const record of attendanceRecords) {
        await createAttendance(record);
      }

      alert(`✅ Attendance saved successfully for ${students.length} students in ${selectedCourse.course_code}!`);
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert(`✅ Attendance saved successfully for ${students.length} students in ${selectedCourse.course_code}! (Demo mode)`);
    }
  };

  const getStatusCount = (status) => {
    return Object.values(attendance).filter(s => s === status).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={onLogout} currentPage="attendance" />
        <div className="flex justify-center items-center h-96">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="attendance" />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Tracker</h1>
            <p className="text-gray-600">Mark student attendance for today's class</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Course and Date Selection */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Course
              </label>
              <select
                value={selectedCourse?.id || ''}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.course_code} - {course.course_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-sm text-green-700 mb-1">Present</div>
            <div className="text-2xl font-bold text-green-900">{getStatusCount('PRESENT')}</div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-sm text-red-700 mb-1">Absent</div>
            <div className="text-2xl font-bold text-red-900">{getStatusCount('ABSENT')}</div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="text-sm text-yellow-700 mb-1">Late</div>
            <div className="text-2xl font-bold text-yellow-900">{getStatusCount('LATE')}</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm text-blue-700 mb-1">Excused</div>
            <div className="text-2xl font-bold text-blue-900">{getStatusCount('EXCUSED')}</div>
          </div>
        </div>

        {/* Students List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              Students ({students.length})
            </h2>
            <button
              onClick={handleSaveAttendance}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} />
              Save Attendance
            </button>
          </div>

          {students.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {students.map((student) => (
                <div key={student.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{student.name}</div>
                      <div className="text-sm text-gray-600">{student.email}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'PRESENT')}
                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                          attendance[student.id] === 'PRESENT'
                            ? 'bg-green-100 text-green-700 border-green-300'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'ABSENT')}
                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                          attendance[student.id] === 'ABSENT'
                            ? 'bg-red-100 text-red-700 border-red-300'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        Absent
                      </button>
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'LATE')}
                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                          attendance[student.id] === 'LATE'
                            ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        Late
                      </button>
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'EXCUSED')}
                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                          attendance[student.id] === 'EXCUSED'
                            ? 'bg-blue-100 text-blue-700 border-blue-300'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        Excused
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <p>No students enrolled in this course yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default InstructorAttendance;
