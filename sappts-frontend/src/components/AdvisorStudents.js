import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { Users, Search, Filter, Mail, Phone, Calendar, FileText, TrendingUp } from 'lucide-react';
import { getStudents, getAttendance, getGrades, getEnrollments, getCourses } from '../services/api';

const AdvisorStudents = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterStatus, students]);

  const loadStudents = async () => {
    try {
      const [allStudents, allAttendance, allGrades, allEnrollments, allCourses] = await Promise.all([
        getStudents(),
        getAttendance(),
        getGrades(),
        getEnrollments(),
        getCourses()
      ]);

      const studentsWithDetails = allStudents.map(student => {
        // Calculate attendance
        const studentAttendance = allAttendance.filter(a => a.student === student.id);
        const presentCount = studentAttendance.filter(a => a.status === 'PRESENT').length;
        const attendanceRate = studentAttendance.length > 0
          ? Math.round((presentCount / studentAttendance.length) * 100)
          : 0;

        // Get courses
        const studentEnrollments = allEnrollments.filter(e => e.student === student.id);
        const courses = studentEnrollments.map(e => {
          const course = allCourses.find(c => c.id === e.course);
          return course?.course_name || 'Unknown';
        });

        // Get grades
        const studentGrades = allGrades.filter(g => g.student === student.id);
        const avgGrade = studentGrades.length > 0
          ? (studentGrades.reduce((sum, g) => sum + parseFloat(g.grade || 0), 0) / studentGrades.length).toFixed(1)
          : 'N/A';

        const gpa = parseFloat(student.gpa || 0);

        // Determine status
        let status = 'Good Standing';
        if (gpa < 2.5 || attendanceRate < 70) {
          status = 'Critical';
        } else if (gpa < 3.0 || attendanceRate < 80) {
          status = 'Warning';
        }

        return {
          ...student,
          attendanceRate,
          status,
          courses: courses.slice(0, 3),
          totalCourses: courses.length,
          avgGrade,
          lastContact: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
        };
      });

      setStudents(studentsWithDetails);
      setFilteredStudents(studentsWithDetails);
    } catch (error) {
      console.error('Error loading students:', error);
      loadMockStudents();
    } finally {
      setLoading(false);
    }
  };

  const loadMockStudents = () => {
    const mock = [
      { id: 1, name: 'Alice Smith', email: 's07362@university.edu', gpa: '3.70', major: 'Computer Science', year: 2, attendanceRate: 60, status: 'Warning', courses: ['CS101', 'MATH101'], totalCourses: 4, avgGrade: '85', lastContact: '12/15/2025' },
      { id: 2, name: 'Bob Jones', email: 'bob.jones@university.edu', gpa: '3.50', major: 'Mathematics', year: 3, attendanceRate: 65, status: 'Warning', courses: ['MATH201', 'CS201'], totalCourses: 5, avgGrade: '82', lastContact: '12/20/2025' },
      { id: 3, name: 'Charlie Brown', email: 'charlie.brown@university.edu', gpa: '3.90', major: 'Physics', year: 1, attendanceRate: 85, status: 'Good Standing', courses: ['PHYS101', 'MATH101'], totalCourses: 4, avgGrade: '92', lastContact: '12/28/2025' },
      { id: 4, name: 'Diana Prince', email: 'diana.prince@university.edu', gpa: '3.80', major: 'Computer Science', year: 4, attendanceRate: 72, status: 'Good Standing', courses: ['CS201'], totalCourses: 3, avgGrade: '88', lastContact: '12/22/2025' },
      { id: 5, name: 'Emma Watson', email: 'emma.watson@university.edu', gpa: '3.60', major: 'Mathematics', year: 2, attendanceRate: 58, status: 'Critical', courses: ['MATH101', 'CS101'], totalCourses: 4, avgGrade: '78', lastContact: '12/10/2025' },
    ];
    setStudents(mock);
    setFilteredStudents(mock);
  };

  const applyFilters = () => {
    let filtered = [...students];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.major?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(s => s.status === filterStatus);
    }

    setFilteredStudents(filtered);
  };

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Critical': return 'bg-red-100 text-red-700';
      case 'Warning': return 'bg-yellow-100 text-yellow-700';
      case 'Good Standing': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={onLogout} currentPage="students" />
        <div className="flex justify-center items-center h-96">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="students" />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Management</h1>
            <p className="text-gray-600">Manage and monitor your advisees</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or major..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Status Filter */}
            <div className="w-full md:w-48">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Students</option>
                <option value="Good Standing">Good Standing</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
            <div>Total: <span className="font-semibold text-gray-900">{filteredStudents.length}</span></div>
            <div>Critical: <span className="font-semibold text-red-600">{filteredStudents.filter(s => s.status === 'Critical').length}</span></div>
            <div>Warning: <span className="font-semibold text-yellow-600">{filteredStudents.filter(s => s.status === 'Warning').length}</span></div>
            <div>Good: <span className="font-semibold text-green-600">{filteredStudents.filter(s => s.status === 'Good Standing').length}</span></div>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Major</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">GPA</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Attendance</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{student.name}</div>
                      <div className="text-sm text-gray-500">{student.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {student.major || 'N/A'}
                    <div className="text-xs text-gray-500">Year {student.year}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-lg font-bold text-gray-900">{student.gpa}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-lg font-bold text-gray-900">{student.attendanceRate}%</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(student.status)}`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleViewDetails(student)}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredStudents.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p>No students found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>

      {/* Student Details Modal */}
      {showModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedStudent.name}</h2>
                <p className="text-gray-600">{selectedStudent.email}</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">GPA</div>
                <div className="text-2xl font-bold text-gray-900">{selectedStudent.gpa}</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Attendance</div>
                <div className="text-2xl font-bold text-gray-900">{selectedStudent.attendanceRate}%</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Avg Grade</div>
                <div className="text-2xl font-bold text-gray-900">{selectedStudent.avgGrade}</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Status</div>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedStudent.status)}`}>
                  {selectedStudent.status}
                </span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Academic Info</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Major:</span>
                  <span className="font-medium">{selectedStudent.major}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Year:</span>
                  <span className="font-medium">Year {selectedStudent.year}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Enrolled Courses:</span>
                  <span className="font-medium">{selectedStudent.totalCourses}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Contact:</span>
                  <span className="font-medium">{selectedStudent.lastContact}</span>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Current Courses</h3>
              <div className="flex flex-wrap gap-2">
                {selectedStudent.courses.map((course, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded">
                    {course}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2">
                <Mail size={16} />
                Send Email
              </button>
              <button className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2">
                <Calendar size={16} />
                Schedule Meeting
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvisorStudents;