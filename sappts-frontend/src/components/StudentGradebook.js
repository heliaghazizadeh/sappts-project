import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { TrendingUp, Award, Calendar } from 'lucide-react';
import { getGrades, getCourses } from '../services/api';

const StudentGradebook = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');

  useEffect(() => {
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      const [allGrades, allCourses] = await Promise.all([
        getGrades(),
        getCourses()
      ]);

      // Filter grades for current student
      const studentGrades = allGrades.filter(g => g.student === user.id);
      
      setGrades(studentGrades);
      setCourses(allCourses);
    } catch (error) {
      console.error('Error loading grades:', error);
      loadMockGrades();
    } finally {
      setLoading(false);
    }
  };

  const loadMockGrades = () => {
    setCourses([
      { id: 1, course_code: 'CS101', course_name: 'Introduction to Programming' },
      { id: 2, course_code: 'MATH101', course_name: 'Calculus I' },
      { id: 3, course_code: 'CS201', course_name: 'Data Structures' },
      { id: 4, course_code: 'PHYS101', course_name: 'Physics I' },
    ]);

    setGrades([
      { id: 1, course: 1, assignment_name: 'Midterm Exam', grade: 85, max_grade: 100, graded_at: '2025-12-15' },
      { id: 2, course: 1, assignment_name: 'Project 1', grade: 92, max_grade: 100, graded_at: '2025-12-20' },
      { id: 3, course: 1, assignment_name: 'Quiz 1', grade: 88, max_grade: 100, graded_at: '2025-12-10' },
      { id: 4, course: 2, assignment_name: 'Midterm Exam', grade: 78, max_grade: 100, graded_at: '2025-12-16' },
      { id: 5, course: 2, assignment_name: 'Assignment 1', grade: 95, max_grade: 100, graded_at: '2025-12-22' },
      { id: 6, course: 3, assignment_name: 'Final Project', grade: 90, max_grade: 100, graded_at: '2025-12-25' },
      { id: 7, course: 4, assignment_name: 'Lab Report 1', grade: 87, max_grade: 100, graded_at: '2025-12-18' },
    ]);
  };

  const getCourseName = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? `${course.course_code} - ${course.course_name}` : 'Unknown Course';
  };

  const getCourseCode = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.course_code : 'N/A';
  };

  const filteredGrades = selectedCourse === 'all'
    ? grades
    : grades.filter(g => g.course === parseInt(selectedCourse));

  const calculateCourseAverage = (courseId) => {
    const courseGrades = grades.filter(g => g.course === courseId);
    if (courseGrades.length === 0) return 0;
    const sum = courseGrades.reduce((acc, g) => acc + (g.grade / g.max_grade * 100), 0);
    return (sum / courseGrades.length).toFixed(1);
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    if (percentage >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getGradeLetter = (percentage) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  const overallAverage = courses.length > 0
    ? (courses.reduce((sum, c) => sum + parseFloat(calculateCourseAverage(c.id)), 0) / courses.length).toFixed(1)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={onLogout} currentPage="gradebook" />
        <div className="flex justify-center items-center h-96">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="gradebook" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gradebook</h1>
            <p className="text-gray-600">View your grades and academic performance</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Overall Average</div>
              <TrendingUp size={20} className="text-blue-600" />
            </div>
            <div className={`text-3xl font-bold ${getGradeColor(overallAverage)}`}>
              {overallAverage}%
            </div>
            <div className="text-sm text-gray-500 mt-1">Grade: {getGradeLetter(overallAverage)}</div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Courses</div>
              <Award size={20} className="text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{courses.length}</div>
            <div className="text-sm text-gray-500 mt-1">This semester</div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Total Assignments</div>
              <Calendar size={20} className="text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900">{grades.length}</div>
            <div className="text-sm text-gray-500 mt-1">Graded items</div>
          </div>
        </div>

        {/* Course Averages */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Course Averages</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => {
              const avg = calculateCourseAverage(course.id);
              return (
                <div key={course.id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="font-semibold text-gray-900">{course.course_code}</div>
                      <div className="text-sm text-gray-600">{course.course_name}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getGradeColor(avg)}`}>{avg}%</div>
                      <div className="text-sm text-gray-500">{getGradeLetter(avg)}</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${avg >= 70 ? 'bg-green-500' : 'bg-yellow-500'}`}
                      style={{ width: `${avg}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Course
          </label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.course_code} - {course.course_name}
              </option>
            ))}
          </select>
        </div>

        {/* Grades Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Course</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Assignment</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Score</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Percentage</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Grade</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredGrades.map((grade) => {
                const percentage = ((grade.grade / grade.max_grade) * 100).toFixed(1);
                return (
                  <tr key={grade.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {getCourseCode(grade.course)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {grade.assignment_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {grade.grade}/{grade.max_grade}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`font-semibold ${getGradeColor(percentage)}`}>
                        {percentage}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded font-semibold ${getGradeColor(percentage)}`}>
                        {getGradeLetter(percentage)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(grade.graded_at).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredGrades.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p>No grades available yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentGradebook;
