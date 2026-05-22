import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const register = async (userData) => {
  const response = await api.post('/auth/register/', userData);
  if (response.data.access) {
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post('/auth/login/', credentials);
  if (response.data.access) {
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

// Student APIs - Returns plain arrays
export const getStudents = async () => {
  const response = await api.get('/students/');
  return response.data; // Plain array
};

export const getStudent = async (id) => {
  const response = await api.get(`/students/${id}/`);
  return response.data;
};

export const createStudent = async (studentData) => {
  const response = await api.post('/students/', studentData);
  return response.data;
};

export const updateStudent = async (id, studentData) => {
  const response = await api.put(`/students/${id}/`, studentData);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}/`);
  return response.data;
};

// Course APIs - Returns plain arrays
export const getCourses = async () => {
  const response = await api.get('/courses/');
  return response.data; // Plain array
};

export const getCourse = async (id) => {
  const response = await api.get(`/courses/${id}/`);
  return response.data;
};

export const createCourse = async (courseData) => {
  const response = await api.post('/courses/', courseData);
  return response.data;
};

export const updateCourse = async (id, courseData) => {
  const response = await api.put(`/courses/${id}/`, courseData);
  return response.data;
};

export const deleteCourse = async (id) => {
  const response = await api.delete(`/courses/${id}/`);
  return response.data;
};

// Enrollment APIs - Returns plain arrays
export const getEnrollments = async () => {
  const response = await api.get('/enrollments/');
  return response.data; // Plain array
};

export const createEnrollment = async (enrollmentData) => {
  const response = await api.post('/enrollments/', enrollmentData);
  return response.data;
};

// Grade APIs - Returns plain arrays
export const getGrades = async () => {
  const response = await api.get('/grades/');
  return response.data; // Plain array
};

export const createGrade = async (gradeData) => {
  const response = await api.post('/grades/', gradeData);
  return response.data;
};

// Attendance APIs - Returns plain arrays
export const getAttendance = async () => {
  const response = await api.get('/attendance/');
  return response.data; // Plain array
};

export const createAttendance = async (attendanceData) => {
  const response = await api.post('/attendance/', attendanceData);
  return response.data;
};

// Notification APIs - Returns plain arrays
export const getNotifications = async () => {
  const response = await api.get('/notifications/');
  return response.data; // Plain array
};

export const createNotification = async (notificationData) => {
  const response = await api.post('/notifications/', notificationData);
  return response.data;
};

// User APIs - Returns plain arrays
export const getUsers = async () => {
  const response = await api.get('/users/');
  return response.data; // Plain array
};

// Instructor APIs - Returns plain arrays
export const getInstructors = async () => {
  const response = await api.get('/instructors/');
  return response.data; // Plain array
};

// Advisor APIs - Returns plain arrays
export const getAdvisors = async () => {
  const response = await api.get('/advisors/');
  return response.data; // Plain array
};

export default api;
