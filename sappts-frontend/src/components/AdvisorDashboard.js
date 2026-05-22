import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { Users, AlertTriangle, TrendingUp, FileText, Search, Mail, Phone, Calendar } from 'lucide-react';
import { getStudents, getAttendance, getGrades } from '../services/api';

const AdvisorDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalStudents: 0,
    atRiskStudents: 0,
    avgGPA: '0.00',
    reportsDue: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [allStudents, allAttendance, allGrades] = await Promise.all([
        getStudents(),
        getAttendance(),
        getGrades()
      ]);

      // Calculate stats for each student
      const studentsWithStats = allStudents.map(student => {
        const studentAttendance = allAttendance.filter(a => a.student === student.id);
        const presentCount = studentAttendance.filter(a => a.status === 'PRESENT').length;
        const attendanceRate = studentAttendance.length > 0
          ? Math.round((presentCount / studentAttendance.length) * 100)
          : 0;

        const gpa = parseFloat(student.gpa || 0);

        // Determine status based on GPA
        // Critical: GPA < 3.0 (regardless of attendance)
        // Warning: GPA 3.0-3.5 AND attendance < 80%
        // Good Standing: GPA >= 3.5 OR (GPA >= 3.0 AND attendance >= 80%)
        let status = 'Good Standing';
        if (gpa < 3.0) {
          status = 'Critical';
        } else if (gpa < 3.5 && attendanceRate < 80) {
          status = 'Warning';
        }

        return {
          ...student,
          attendanceRate,
          status
        };
      });

      // Calculate dashboard stats
      const atRisk = studentsWithStats.filter(s => s.status === 'Critical' || s.status === 'Warning').length;
      const avgGPA = allStudents.length > 0
        ? (allStudents.reduce((sum, s) => sum + parseFloat(s.gpa || 0), 0) / allStudents.length).toFixed(2)
        : '0.00';

      setStudents(studentsWithStats);
      setDashboardStats({
        totalStudents: studentsWithStats.length,
        atRiskStudents: atRisk,
        avgGPA,
        reportsDue: 3
      });

    } catch (error) {
      console.error('Error loading dashboard:', error);
      // Fallback to mock data
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    const mockStudents = [
      { id: 1, name: 'Alice Smith', email: 's07362@university.edu', gpa: '3.70', major: 'Computer Science', year: 2, attendanceRate: 60, status: 'Good Standing' },
      { id: 2, name: 'Bob Jones', email: 'bob.jones@university.edu', gpa: '3.50', major: 'Mathematics', year: 3, attendanceRate: 65, status: 'Good Standing' },
      { id: 3, name: 'Charlie Brown', email: 'charlie.brown@university.edu', gpa: '3.90', major: 'Physics', year: 1, attendanceRate: 85, status: 'Good Standing' },
      { id: 4, name: 'Diana Prince', email: 'diana.prince@university.edu', gpa: '3.80', major: 'Computer Science', year: 4, attendanceRate: 72, status: 'Good Standing' },
      { id: 5, name: 'Emma Watson', email: 'emma.watson@university.edu', gpa: '3.60', major: 'Mathematics', year: 2, attendanceRate: 58, status: 'Good Standing' },
      { id: 6, name: 'Frank Miller', email: 'frank.miller@university.edu', gpa: '2.80', major: 'Physics', year: 3, attendanceRate: 68, status: 'Critical' },
      { id: 7, name: 'Grace Lee', email: 'grace.lee@university.edu', gpa: '2.95', major: 'Computer Science', year: 4, attendanceRate: 92, status: 'Critical' },
      { id: 8, name: 'Henry Ford', email: 'henry.ford@university.edu', gpa: '2.65', major: 'Mathematics', year: 1, attendanceRate: 75, status: 'Critical' },
      { id: 9, name: 'Isabella Garcia', email: 'isabella.garcia@university.edu', gpa: '2.75', major: 'Physics', year: 2, attendanceRate: 80, status: 'Critical' },
      { id: 10, name: 'Jack Wilson', email: 'jack.wilson@university.edu', gpa: '2.55', major: 'Computer Science', year: 3, attendanceRate: 70, status: 'Critical' },
    ];

    setStudents(mockStudents);
    setDashboardStats({
      totalStudents: mockStudents.length,
      atRiskStudents: 5,
      avgGPA: '3.18',
      reportsDue: 3
    });
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      const filtered = students.filter(s =>
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.email.toLowerCase().includes(query.toLowerCase()) ||
        s.major?.toLowerCase().includes(query.toLowerCase())
      );
      if (filtered.length > 0) {
        setSelectedStudent(filtered[0]);
      }
    } else {
      setSelectedStudent(null);
    }
  };

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
    setSearchQuery(student.name);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Critical': return 'bg-red-50 border-red-200 text-red-700';
      case 'Warning': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'Good Standing': return 'bg-green-50 border-green-200 text-green-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getStatusBadge = (status) => {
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Advisor Dashboard</h1>
          <p className="text-gray-600">Welcome, {user.name}! Monitor and support your advisees.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">My Students</div>
              <Users size={20} className="text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardStats.totalStudents}</div>
            <div className="text-xs text-gray-500 mt-1">Active advisees</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">At Risk</div>
              <AlertTriangle size={20} className="text-red-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardStats.atRiskStudents}</div>
            <div className="text-xs text-red-600 font-medium mt-1">Requires attention</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Avg GPA</div>
              <TrendingUp size={20} className="text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardStats.avgGPA}</div>
            <div className="text-xs text-green-600 font-medium mt-1">Overall average</div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Reports Due</div>
              <FileText size={20} className="text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{dashboardStats.reportsDue}</div>
            <div className="text-xs text-gray-500 mt-1">This week</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student Search & List */}
          <div className="lg:col-span-2">
            <div className="card mb-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Student
                </label>
                <div className="relative">
                  <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or major..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {selectedStudent ? (
                <div className={`p-6 rounded-lg border-2 ${getStatusColor(selectedStudent.status)}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedStudent.name}</h2>
                      <p className="text-gray-600">{selectedStudent.email}</p>
                    </div>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusBadge(selectedStudent.status)}`}>
                      {selectedStudent.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600">Major</div>
                      <div className="font-semibold text-gray-900">{selectedStudent.major || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Year</div>
                      <div className="font-semibold text-gray-900">Year {selectedStudent.year || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">GPA</div>
                      <div className="text-2xl font-bold text-gray-900">{selectedStudent.gpa}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Attendance</div>
                      <div className="text-2xl font-bold text-gray-900">{selectedStudent.attendanceRate}%</div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2">
                      <Mail size={16} />
                      Email
                    </button>
                    <button className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2">
                      <Calendar size={16} />
                      Schedule Meeting
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Search size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No Student Selected</p>
                  <p className="text-sm">Search for a student using the search bar above</p>
                </div>
              )}
            </div>
          </div>

          {/* Student List & At Risk */}
          <div className="space-y-6">
            {/* At Risk Students */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Students Requiring Attention</h3>
              <div className="space-y-3">
                {students.filter(s => s.status !== 'Good Standing').slice(0, 5).map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleStudentClick(student)}
                    className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-gray-900">{student.name}</div>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusBadge(student.status)}`}>
                        {student.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      GPA: {student.gpa} • Attendance: {student.attendanceRate}%
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* All Students Quick List */}
            <div className="card">
              <h3 className="text-lg font-bold text-gray-900 mb-4">All My Students</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {students.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleStudentClick(student)}
                    className="w-full text-left p-2 hover:bg-gray-50 rounded transition-colors"
                  >
                    <div className="font-medium text-sm text-gray-900">{student.name}</div>
                    <div className="text-xs text-gray-500">{student.major} • Year {student.year}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdvisorDashboard;
