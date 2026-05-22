from django.contrib import admin
from .models import User, Student, Instructor, Advisor, Course, Enrollment, Grade, Attendance, Notification

admin.site.register(User)
admin.site.register(Student)
admin.site.register(Instructor)
admin.site.register(Advisor)
admin.site.register(Course)
admin.site.register(Enrollment)
admin.site.register(Grade)
admin.site.register(Attendance)
admin.site.register(Notification)