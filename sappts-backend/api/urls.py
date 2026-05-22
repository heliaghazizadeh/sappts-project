from django.urls import path
from .views import (
    register, login,
    student_list, student_detail,
    course_list, course_detail,
    enrollment_list, grade_list, attendance_list,
    notification_list, user_list, instructor_list, advisor_list
)

urlpatterns = [
    # Auth endpoints
    path('auth/register/', register, name='register'),
    path('auth/login/', login, name='login'),
    
    # Simple array endpoints - no pagination
    path('students/', student_list, name='student-list'),
    path('students/<int:pk>/', student_detail, name='student-detail'),
    path('courses/', course_list, name='course-list'),
    path('courses/<int:pk>/', course_detail, name='course-detail'),
    path('enrollments/', enrollment_list, name='enrollment-list'),
    path('grades/', grade_list, name='grade-list'),
    path('attendance/', attendance_list, name='attendance-list'),
    path('notifications/', notification_list, name='notification-list'),
    path('users/', user_list, name='user-list'),
    path('instructors/', instructor_list, name='instructor-list'),
    path('advisors/', advisor_list, name='advisor-list'),
]
