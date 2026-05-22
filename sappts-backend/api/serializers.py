from rest_framework import serializers
from .models import User, Student, Instructor, Advisor, Course, Enrollment, Grade, Attendance, Notification

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'name', 'role', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']
        extra_kwargs = {'password': {'write_only': True}}
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User.objects.create(**validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user

class StudentSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = Student
        fields = ['id', 'user_id', 'email', 'name', 'major', 'year', 'gpa']
        read_only_fields = ['id']

class InstructorSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = Instructor
        fields = ['id', 'name', 'email', 'department']
        read_only_fields = ['id']

class AdvisorSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = Advisor
        fields = ['id', 'name', 'email', 'department']
        read_only_fields = ['id']

class CourseSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source='instructor.user.name', read_only=True, allow_null=True)
    enrolled_students = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = ['id', 'course_code', 'course_name', 'credits', 'instructor', 
                  'instructor_name', 'semester', 'year', 'enrolled_students', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_enrolled_students(self, obj):
        return obj.enrollments.filter(status='ENROLLED').count()

class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.name', read_only=True)
    course_name = serializers.CharField(source='course.course_name', read_only=True)
    course_code = serializers.CharField(source='course.course_code', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = ['id', 'student', 'course', 'status', 'enrolled_at',
                  'student_name', 'course_name', 'course_code']
        read_only_fields = ['id', 'enrolled_at']

class GradeSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.name', read_only=True)
    course_name = serializers.CharField(source='course.course_name', read_only=True)
    course_code = serializers.CharField(source='course.course_code', read_only=True)
    
    class Meta:
        model = Grade
        fields = ['id', 'student', 'course', 'assignment_name', 'grade', 'max_grade',
                  'graded_at', 'student_name', 'course_name', 'course_code']
        read_only_fields = ['id', 'graded_at']

class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.name', read_only=True)
    course_name = serializers.CharField(source='course.course_name', read_only=True)
    course_code = serializers.CharField(source='course.course_code', read_only=True)
    
    class Meta:
        model = Attendance
        fields = ['id', 'student', 'course', 'date', 'status', 'recorded_by',
                  'recorded_at', 'student_name', 'course_name', 'course_code']
        read_only_fields = ['id', 'recorded_at']

class NotificationSerializer(serializers.ModelSerializer):
    recipient_name = serializers.CharField(source='recipient.name', read_only=True)
    
    class Meta:
        model = Notification
        fields = ['id', 'recipient', 'recipient_name', 'title', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']
