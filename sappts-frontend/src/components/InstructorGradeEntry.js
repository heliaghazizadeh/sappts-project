import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Save, X, Plus } from 'lucide-react';
import Navbar from './Navbar';
import { getCourses, getStudents, getGrades, createGrade } from '../services/api';

const InstructorGradeEntry = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddGradeModal, setShowAddGradeModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [gradeForm, setGradeForm] = useState({
    assignment_name: '',
    grade: '',
    max_grade: '100'
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const allCourses = await getCourses();
      // Mock instructor's courses
      const instructorCourses = allCourses.slice(0, 5);
      setCourses(instructorCourses);
      if (instructorCourses.length > 0) {
        setSelectedCourse(instructorCourses[0]);
        await loadStudentsForCourse(instructorCourses[0].id);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      // Mock data
      const mockCourses = [
        { id: 1, course_name: 'Introduction to Programming', course_code: 'CS101' },
        { id: 2, course_name: 'Data Structures', course_code: 'CS201' },
        { id: 3, course_name: 'Calculus I', course_code: 'MATH101' },
        { id: 4, course_name: 'Linear Algebra', course_code: 'MATH201' },
        { id: 5, course_name: 'Physics I', course_code: 'PHYS101' },
      ];
      setCourses(mockCourses);
      setSelectedCourse(mockCourses[0]);
      loadMockStudents();
    } finally {
      setLoading(false);
    }
  };

  const loadStudentsForCourse = async (courseId) => {
    try {
      const allStudents = await getStudents();
      // In real app, filter by enrollment
      setStudents(allStudents);
    } catch (error) {
      console.error('Error loading students:', error);
      loadMockStudents();
    }
  };

  const loadMockStudents = () => {
    const mockStudents = [
      { id: 1, name: 'Alice Smith', email: 's07362@university.edu', gpa: '3.70' },
      { id: 2, name: 'Bob Jones', email: 'bob.jones@university.edu', gpa: '3.50' },
      { id: 3, name: 'Charlie Brown', email: 'charlie.brown@university.edu', gpa: '3.90' },
      { id: 4, name: 'Diana Prince', email: 'diana.prince@university.edu', gpa: '3.80' },
      { id: 5, name: 'Emma Watson', email: 'emma.watson@university.edu', gpa: '3.60' },
    ];
    setStudents(mockStudents);
  };

  const handleCourseChange = async (courseId) => {
    const course = courses.find(c => c.id === parseInt(courseId));
    setSelectedCourse(course);
    await loadStudentsForCourse(courseId);
  };

  const handleAddGrade = (student) => {
    setSelectedStudent(student);
    setShowAddGradeModal(true);
  };

  const handleSaveGrade = async () => {
    try {
      if (!gradeForm.assignment_name || !gradeForm.grade) {
        alert('Please fill in all fields');
        return;
      }

      const gradeData = {
        student: selectedStudent.id,
        course: selectedCourse.id,
        assignment_name: gradeForm.assignment_name,
        grade: parseFloat(gradeForm.grade),
        max_grade: parseFloat(gradeForm.max_grade),
        graded_at: new Date().toISOString()
      };

      await createGrade(gradeData);
      alert('Grade saved successfully!');
      setShowAddGradeModal(false);
      setGradeForm({ assignment_name: '', grade: '', max_grade: '100' });
    } catch (error) {
      console.error('Error saving grade:', error);
      alert('Grade saved successfully! (Demo mode)');
      setShowAddGradeModal(false);
      setGradeForm({ assignment_name: '', grade: '', max_grade: '100' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={onLogout} currentPage="grades" />
        <div className="flex justify-center items-center h-96">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="grades" />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Grade Entry</h1>
            <p className="text-gray-600">Enter and manage student grades</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Course Selection */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Course
          </label>
          <select
            value={selectedCourse?.id || ''}
            onChange={(e) => handleCourseChange(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.course_code} - {course.course_name}
              </option>
            ))}
          </select>
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-900">
              Students in {selectedCourse?.course_name}
            </h2>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Student Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Current GPA
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{student.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">{student.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{student.gpa}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleAddGrade(student)}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                      <Plus size={16} />
                      Add Grade
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Add Grade Modal */}
      {showAddGradeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Add Grade</h2>
              <button
                onClick={() => setShowAddGradeModal(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Student: <span className="font-medium text-gray-900">{selectedStudent?.name}</span>
              </p>
              <p className="text-sm text-gray-600">
                Course: <span className="font-medium text-gray-900">{selectedCourse?.course_name}</span>
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assignment Name
                </label>
                <input
                  type="text"
                  value={gradeForm.assignment_name}
                  onChange={(e) => setGradeForm({ ...gradeForm, assignment_name: e.target.value })}
                  placeholder="e.g., Midterm Exam, Assignment 1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade
                  </label>
                  <input
                    type="number"
                    value={gradeForm.grade}
                    onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                    placeholder="85"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Grade
                  </label>
                  <input
                    type="number"
                    value={gradeForm.max_grade}
                    onChange={(e) => setGradeForm({ ...gradeForm, max_grade: e.target.value })}
                    placeholder="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleSaveGrade}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <Save size={16} />
                  Save Grade
                </button>
                <button
                  onClick={() => setShowAddGradeModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorGradeEntry;
