import React, { useState, useEffect } from 'react';
import { Bell, HelpCircle, Calendar } from 'lucide-react';
import Navbar from './Navbar';
import api from '../services/api';

const AttendanceTracker = ({ user, onLogout }) => {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      loadStudents();
    }
  }, [selectedCourse]);

  const loadCourses = async () => {
    try {
      const response = await api.get('/courses/');
      setCourses(response.data);
      if (response.data.length > 0) {
        setSelectedCourse(response.data[0].course_code);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async () => {
    // Mock data - replace with real API call
    const mockStudents = [
      { id: 1, name: 'Amelia Yusuf', student_id: 'A-58291', status: 'PRESENT', avatar: 'A' },
      { id: 2, name: 'Benjamin Carter', student_id: 'B-30248', status: 'ABSENT', avatar: 'B' },
      { id: 3, name: 'Chloe Davis', student_id: 'C-19472', status: 'PRESENT', avatar: 'C' },
      { id: 4, name: 'Daniel Evans', student_id: 'D-82610', status: 'LATE', avatar: 'D' },
      { id: 5, name: 'Freya Garcia', student_id: 'F-75391', status: 'PRESENT', avatar: 'F' },
    ];
    
    setStudents(mockStudents);
    
    // Initialize attendance state
    const initialAttendance = {};
    mockStudents.forEach(student => {
      initialAttendance[student.id] = student.status;
    });
    setAttendance(initialAttendance);
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendance({
      ...attendance,
      [studentId]: status
    });
  };

  const markAllAs = (status) => {
    const newAttendance = {};
    students.forEach(student => {
      newAttendance[student.id] = status;
    });
    setAttendance(newAttendance);
  };

  const handleSubmit = async () => {
    console.log('Submitting attendance:', attendance);
    // API call would go here
    alert('Attendance submitted successfully!');
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PRESENT':
        return 'badge-success';
      case 'ABSENT':
        return 'badge-danger';
      case 'LATE':
        return 'badge-warning';
      default:
        return 'badge-info';
    }
  };

  const getStatusButtonClass = (status, currentStatus) => {
    const isActive = status === currentStatus;
    switch (status) {
      case 'PRESENT':
        return isActive ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-green-100';
      case 'ABSENT':
        return isActive ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-red-100';
      case 'LATE':
        return isActive ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-orange-100';
      default:
        return 'bg-gray-100 text-gray-700 hover:bg-gray-200';
    }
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
      {/* Simple Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center transform rotate-45">
              <div className="w-5 h-5 bg-white rounded transform -rotate-45"></div>
            </div>
            <span className="text-xl font-bold text-gray-900">SAPPTS</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
              <Bell size={20} className="text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <HelpCircle size={20} className="text-gray-600" />
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Tracker</h1>
          <p className="text-gray-600">Select a course and date to begin.</p>
        </div>

        {/* Course and Date Selection */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Course Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Course
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="input"
              >
                {courses.map(course => (
                  <option key={course.course_id} value={course.course_code}>
                    {course.course_code} - {course.name}
                  </option>
                ))}
                <option value="CS101">CS 101: Introduction to Computer Science</option>
              </select>
            </div>

            {/* Date Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input pr-10"
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => markAllAs('PRESENT')}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Mark all as present
          </button>
          <button
            onClick={() => markAllAs('ABSENT')}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Mark all as absent
          </button>
        </div>

        {/* Students Table */}
        <div className="card overflow-hidden mb-6">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  Student Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                  Student ID
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase">
                  Status
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                        {student.avatar}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {student.student_id}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`badge ${getStatusBadgeClass(attendance[student.id])}`}>
                      {attendance[student.id]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'PRESENT')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${getStatusButtonClass('PRESENT', attendance[student.id])}`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'ABSENT')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${getStatusButtonClass('ABSENT', attendance[student.id])}`}
                      >
                        Absent
                      </button>
                      <button
                        onClick={() => handleAttendanceChange(student.id, 'LATE')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${getStatusButtonClass('LATE', attendance[student.id])}`}
                      >
                        Late
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            className="btn btn-primary px-8 py-3 text-base"
          >
            Submit Attendance
          </button>
        </div>
      </main>
    </div>
  );
};

export default AttendanceTracker;