import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { Calendar, Clock, MapPin, User } from 'lucide-react';
import { getEnrollments, getCourses } from '../services/api';

const StudentTimetable = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [timetable, setTimetable] = useState([]);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
    '08:00 - 09:30',
    '09:45 - 11:15',
    '11:30 - 13:00',
    '14:00 - 15:30',
    '15:45 - 17:15'
  ];

  useEffect(() => {
    loadTimetable();
  }, []);

  const loadTimetable = async () => {
    try {
      const [enrollments, courses] = await Promise.all([
        getEnrollments(),
        getCourses()
      ]);

      // Create mock timetable with enrolled courses
      const studentEnrollments = enrollments.filter(e => e.student === user.id);
      const enrolledCourses = courses.filter(c =>
        studentEnrollments.some(e => e.course === c.id)
      );

      // Assign courses to time slots
      const schedule = enrolledCourses.map((course, idx) => ({
        id: course.id,
        course_code: course.course_code,
        course_name: course.course_name,
        instructor: course.instructor?.user?.name || 'TBA',
        day: daysOfWeek[idx % 5],
        time: timeSlots[Math.floor(idx / 5) % 5],
        room: `Room ${101 + idx}`,
        credits: course.credits
      }));

      setTimetable(schedule);
    } catch (error) {
      console.error('Error loading timetable:', error);
      loadMockTimetable();
    } finally {
      setLoading(false);
    }
  };

  const loadMockTimetable = () => {
    setTimetable([
      { id: 1, course_code: 'CS101', course_name: 'Introduction to Programming', instructor: 'Dr. John Doe', day: 'Monday', time: '08:00 - 09:30', room: 'Room 101', credits: 3 },
      { id: 2, course_code: 'MATH101', course_name: 'Calculus I', instructor: 'Dr. Jane Smith', day: 'Monday', time: '09:45 - 11:15', room: 'Room 202', credits: 4 },
      { id: 3, course_code: 'CS201', course_name: 'Data Structures', instructor: 'Dr. John Doe', day: 'Tuesday', time: '08:00 - 09:30', room: 'Room 101', credits: 3 },
      { id: 4, course_code: 'PHYS101', course_name: 'Physics I', instructor: 'Dr. Bob Wilson', day: 'Wednesday', time: '11:30 - 13:00', room: 'Room 303', credits: 4 },
    ]);
  };

  const getCourseForSlot = (day, time) => {
    return timetable.find(c => c.day === day && c.time === time);
  };

  const getCourseColor = (courseCode) => {
    const colors = [
      'bg-blue-100 border-blue-300 text-blue-700',
      'bg-green-100 border-green-300 text-green-700',
      'bg-purple-100 border-purple-300 text-purple-700',
      'bg-orange-100 border-orange-300 text-orange-700',
      'bg-pink-100 border-pink-300 text-pink-700',
    ];
    const index = courseCode.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={onLogout} currentPage="timetable" />
        <div className="flex justify-center items-center h-96">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="timetable" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Timetable</h1>
            <p className="text-gray-600">Your weekly class schedule</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Timetable Grid */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 w-32">Time</th>
                  {daysOfWeek.map((day) => (
                    <th key={day} className="px-4 py-3 text-center text-sm font-semibold text-gray-600">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((time) => (
                  <tr key={time} className="border-b border-gray-200">
                    <td className="px-4 py-6 text-sm font-medium text-gray-600 bg-gray-50">
                      {time}
                    </td>
                    {daysOfWeek.map((day) => {
                      const course = getCourseForSlot(day, time);
                      return (
                        <td key={`${day}-${time}`} className="px-2 py-2">
                          {course ? (
                            <div className={`p-3 rounded-lg border-2 ${getCourseColor(course.course_code)} h-full`}>
                              <div className="font-bold text-sm mb-1">{course.course_code}</div>
                              <div className="text-xs mb-2">{course.course_name}</div>
                              <div className="flex items-center gap-1 text-xs mb-1">
                                <User size={12} />
                                <span>{course.instructor}</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs">
                                <MapPin size={12} />
                                <span>{course.room}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="h-full min-h-[100px]"></div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Course List */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Enrolled Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {timetable.map((course) => (
              <div key={course.id} className={`p-4 rounded-lg border-2 ${getCourseColor(course.course_code)}`}>
                <div className="font-bold mb-1">{course.course_code}</div>
                <div className="text-sm mb-2">{course.course_name}</div>
                <div className="flex items-center gap-2 text-xs mb-1">
                  <Calendar size={12} />
                  <span>{course.day}</span>
                </div>
                <div className="flex items-center gap-2 text-xs mb-1">
                  <Clock size={12} />
                  <span>{course.time}</span>
                </div>
                <div className="flex items-center gap-2 text-xs mb-1">
                  <MapPin size={12} />
                  <span>{course.room}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <User size={12} />
                  <span>{course.instructor}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentTimetable;
