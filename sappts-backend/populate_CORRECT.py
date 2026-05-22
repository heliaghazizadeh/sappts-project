from django.contrib.auth.hashers import make_password
from api.models import User, Student, Instructor, Advisor, Course, Enrollment, Grade, Attendance, Notification
from datetime import datetime, timedelta
import random

# Clear existing data
print("Clearing existing data...")
Notification.objects.all().delete()
Attendance.objects.all().delete()
Grade.objects.all().delete()
Enrollment.objects.all().delete()
Course.objects.all().delete()
Advisor.objects.all().delete()
Instructor.objects.all().delete()
Student.objects.all().delete()
User.objects.all().delete()

print("Creating users and profiles...")

# ==================== ADMIN ====================
admin_user = User.objects.create(
    email='admin@university.edu',
    password=make_password('admin123'),
    name='Admin User',
    role='ADMIN'
)
print(f"✓ Admin: {admin_user.email} / admin123")

# ==================== INSTRUCTORS ====================
instructors_data = [
    {'name': 'Dr. John Doe', 'email': 'john.doe@university.edu', 'department': 'Computer Science'},
    {'name': 'Dr. Jane Smith', 'email': 'jane.smith@university.edu', 'department': 'Mathematics'},
    {'name': 'Dr. Bob Wilson', 'email': 'bob.wilson@university.edu', 'department': 'Physics'},
    {'name': 'Dr. Emily Brown', 'email': 'emily.brown@university.edu', 'department': 'Computer Science'},
    {'name': 'Dr. Michael Chen', 'email': 'michael.chen@university.edu', 'department': 'Mathematics'},
    {'name': 'Dr. Sarah Johnson', 'email': 'sarah.johnson@university.edu', 'department': 'Physics'},
]

instructors = []
for inst_data in instructors_data:
    user = User.objects.create(
        email=inst_data['email'],
        password=make_password('password123'),
        name=inst_data['name'],
        role='INSTRUCTOR'
    )
    instructor = Instructor.objects.create(
        user=user,
        department=inst_data['department']
    )
    instructors.append(instructor)
    print(f"✓ Instructor: {user.email} / password123")

# ==================== ADVISORS ====================
advisors_data = [
    {'name': 'Dr. Lisa Anderson', 'email': 'lisa.anderson@university.edu', 'department': 'Academic Advising'},
    {'name': 'Dr. David Martinez', 'email': 'david.martinez@university.edu', 'department': 'Academic Advising'},
    {'name': 'Dr. Jennifer Lee', 'email': 'jennifer.lee@university.edu', 'department': 'Academic Advising'},
    {'name': 'Dr. Robert Taylor', 'email': 'robert.taylor@university.edu', 'department': 'Career Services'},
]

advisors = []
for adv_data in advisors_data:
    user = User.objects.create(
        email=adv_data['email'],
        password=make_password('password123'),
        name=adv_data['name'],
        role='ADVISOR'
    )
    advisor = Advisor.objects.create(
        user=user,
        department=adv_data['department']
    )
    advisors.append(advisor)
    print(f"✓ Advisor: {user.email} / password123")

# ==================== 33 STUDENTS ====================
students_data = [
    {'name': 'Alice Smith', 'email': 's07362@university.edu', 'major': 'Computer Science', 'year': 2, 'gpa': 3.70},
    {'name': 'Bob Jones', 'email': 'bob.jones@university.edu', 'major': 'Mathematics', 'year': 3, 'gpa': 3.50},
    {'name': 'Charlie Brown', 'email': 'charlie.brown@university.edu', 'major': 'Physics', 'year': 1, 'gpa': 3.90},
    {'name': 'Diana Prince', 'email': 'diana.prince@university.edu', 'major': 'Computer Science', 'year': 4, 'gpa': 3.80},
    {'name': 'Emma Watson', 'email': 'emma.watson@university.edu', 'major': 'Mathematics', 'year': 2, 'gpa': 3.60},
    
    # CRITICAL STUDENTS - GPA < 3.0
    {'name': 'Frank Miller', 'email': 'frank.miller@university.edu', 'major': 'Physics', 'year': 3, 'gpa': 2.80},
    {'name': 'Grace Lee', 'email': 'grace.lee@university.edu', 'major': 'Computer Science', 'year': 4, 'gpa': 2.95},
    {'name': 'Henry Ford', 'email': 'henry.ford@university.edu', 'major': 'Mathematics', 'year': 1, 'gpa': 2.65},
    {'name': 'Isabella Garcia', 'email': 'isabella.garcia@university.edu', 'major': 'Physics', 'year': 2, 'gpa': 2.75},
    {'name': 'Jack Wilson', 'email': 'jack.wilson@university.edu', 'major': 'Computer Science', 'year': 3, 'gpa': 2.55},
    {'name': 'Kate Thompson', 'email': 'kate.thompson@university.edu', 'major': 'Mathematics', 'year': 4, 'gpa': 2.85},
    {'name': 'Liam Martinez', 'email': 'liam.martinez@university.edu', 'major': 'Physics', 'year': 1, 'gpa': 2.90},
    {'name': 'Mia Rodriguez', 'email': 'mia.rodriguez@university.edu', 'major': 'Computer Science', 'year': 2, 'gpa': 2.70},
    {'name': 'Noah Anderson', 'email': 'noah.anderson@university.edu', 'major': 'Mathematics', 'year': 3, 'gpa': 2.60},
    {'name': 'Olivia Taylor', 'email': 'olivia.taylor@university.edu', 'major': 'Physics', 'year': 4, 'gpa': 2.50},
    # END CRITICAL STUDENTS
    
    {'name': 'Peter Parker', 'email': 'peter.parker@university.edu', 'major': 'Computer Science', 'year': 1, 'gpa': 3.65},
    {'name': 'Quinn Roberts', 'email': 'quinn.roberts@university.edu', 'major': 'Mathematics', 'year': 2, 'gpa': 3.50},
    {'name': 'Rachel Green', 'email': 'rachel.green@university.edu', 'major': 'Physics', 'year': 3, 'gpa': 3.72},
    {'name': 'Samuel Jackson', 'email': 'samuel.jackson@university.edu', 'major': 'Computer Science', 'year': 4, 'gpa': 3.88},
    {'name': 'Tina Turner', 'email': 'tina.turner@university.edu', 'major': 'Mathematics', 'year': 1, 'gpa': 3.42},
    {'name': 'Uma Thurman', 'email': 'uma.thurman@university.edu', 'major': 'Physics', 'year': 2, 'gpa': 3.77},
    {'name': 'Victor Stone', 'email': 'victor.stone@university.edu', 'major': 'Computer Science', 'year': 3, 'gpa': 3.58},
    {'name': 'Wendy Davis', 'email': 'wendy.davis@university.edu', 'major': 'Mathematics', 'year': 4, 'gpa': 3.82},
    {'name': 'Xavier Woods', 'email': 'xavier.woods@university.edu', 'major': 'Physics', 'year': 1, 'gpa': 3.48},
    {'name': 'Yara Silva', 'email': 'yara.silva@university.edu', 'major': 'Computer Science', 'year': 2, 'gpa': 3.94},
    {'name': 'Zachary Hill', 'email': 'zachary.hill@university.edu', 'major': 'Mathematics', 'year': 3, 'gpa': 3.66},
    {'name': 'Amy Cooper', 'email': 'amy.cooper@university.edu', 'major': 'Physics', 'year': 4, 'gpa': 3.79},
    {'name': 'Brian Foster', 'email': 'brian.foster@university.edu', 'major': 'Computer Science', 'year': 1, 'gpa': 3.52},
    {'name': 'Chloe Bennett', 'email': 'chloe.bennett@university.edu', 'major': 'Mathematics', 'year': 2, 'gpa': 3.71},
    {'name': 'Daniel Hayes', 'email': 'daniel.hayes@university.edu', 'major': 'Physics', 'year': 3, 'gpa': 3.63},
    {'name': 'Eva Morgan', 'email': 'eva.morgan@university.edu', 'major': 'Computer Science', 'year': 4, 'gpa': 3.87},
    {'name': 'Felix Rivera', 'email': 'felix.rivera@university.edu', 'major': 'Mathematics', 'year': 1, 'gpa': 3.44},
    {'name': 'Gina Torres', 'email': 'gina.torres@university.edu', 'major': 'Physics', 'year': 2, 'gpa': 3.69},
]

students = []
for student_data in students_data:
    user = User.objects.create(
        email=student_data['email'],
        password=make_password('password123'),
        name=student_data['name'],
        role='STUDENT'
    )
    student = Student.objects.create(
        user=user,
        major=student_data['major'],
        year=student_data['year'],
        gpa=student_data['gpa']
    )
    students.append(student)
    print(f"✓ Student: {user.email} / password123 (GPA: {student_data['gpa']})")

# ==================== COURSES ====================
courses_data = [
    {'code': 'CS101', 'name': 'Introduction to Programming', 'credits': 3, 'instructor': instructors[0]},
    {'code': 'CS201', 'name': 'Data Structures', 'credits': 3, 'instructor': instructors[0]},
    {'code': 'CS301', 'name': 'Algorithms', 'credits': 4, 'instructor': instructors[3]},
    {'code': 'MATH101', 'name': 'Calculus I', 'credits': 4, 'instructor': instructors[1]},
    {'code': 'MATH201', 'name': 'Linear Algebra', 'credits': 3, 'instructor': instructors[1]},
    {'code': 'MATH301', 'name': 'Differential Equations', 'credits': 4, 'instructor': instructors[4]},
    {'code': 'PHYS101', 'name': 'Physics I', 'credits': 4, 'instructor': instructors[2]},
    {'code': 'PHYS201', 'name': 'Physics II', 'credits': 4, 'instructor': instructors[2]},
    {'code': 'PHYS301', 'name': 'Quantum Mechanics', 'credits': 4, 'instructor': instructors[5]},
]

courses = []
for course_data in courses_data:
    course = Course.objects.create(
        course_code=course_data['code'],
        course_name=course_data['name'],
        credits=course_data['credits'],
        instructor=course_data['instructor']
    )
    courses.append(course)
    print(f"✓ Course: {course.course_code} - {course.course_name}")

# ==================== ENROLLMENTS ====================
print("\nCreating enrollments...")
enrollment_count = 0

for student in students:
    if student.major == 'Computer Science':
        possible_courses = [c for c in courses if c.course_code.startswith('CS') or c.course_code.startswith('MATH')]
    elif student.major == 'Mathematics':
        possible_courses = [c for c in courses if c.course_code.startswith('MATH') or c.course_code.startswith('CS')]
    elif student.major == 'Physics':
        possible_courses = [c for c in courses if c.course_code.startswith('PHYS') or c.course_code.startswith('MATH')]
    else:
        possible_courses = courses
    
    num_courses = random.randint(3, 4)
    selected_courses = random.sample(possible_courses, min(num_courses, len(possible_courses)))
    
    for course in selected_courses:
        Enrollment.objects.create(
            student=student,
            course=course,
            status='ENROLLED'
        )
        enrollment_count += 1

print(f"✓ Created {enrollment_count} enrollments")

# ==================== GRADES ====================
print("\nCreating grades...")
grade_count = 0
enrollments = Enrollment.objects.all()

for enrollment in enrollments[:50]:
    grade_value = random.randint(70, 100)
    Grade.objects.create(
        student=enrollment.student,
        course=enrollment.course,
        assignment_name=random.choice(['Midterm Exam', 'Final Exam', 'Assignment 1', 'Quiz 1', 'Project']),
        grade=grade_value,
        max_grade=100,
        graded_at=datetime.now()
    )
    grade_count += 1

print(f"✓ Created {grade_count} grades")

# ==================== ATTENDANCE ====================
print("\nCreating attendance records...")
attendance_count = 0

for enrollment in enrollments[:60]:
    for day_offset in range(10):
        date = datetime.now().date() - timedelta(days=day_offset)
        rand = random.random()
        if rand < 0.70:
            status = 'PRESENT'
        elif rand < 0.85:
            status = 'LATE'
        elif rand < 0.95:
            status = 'ABSENT'
        else:
            status = 'EXCUSED'
        
        Attendance.objects.create(
            student=enrollment.student,
            course=enrollment.course,
            date=date,
            status=status,
            recorded_by=enrollment.course.instructor.user
        )
        attendance_count += 1

print(f"✓ Created {attendance_count} attendance records")

# ==================== NOTIFICATIONS ====================
print("\nCreating notifications...")
notification_count = 0

for student in students[:10]:
    Notification.objects.create(
        recipient=student.user,
        title='Low Attendance Alert',
        message='Your attendance has dropped below 75%. Please improve.',
        is_read=False,
        created_at=datetime.now()
    )
    notification_count += 1

print(f"✓ Created {notification_count} notifications")

# ==================== SUMMARY ====================
print("\n" + "="*60)
print("DATABASE POPULATED SUCCESSFULLY!")
print("="*60)
print(f"\n✓ 1 Admin")
print(f"✓ {len(instructors)} Instructors")
print(f"✓ {len(advisors)} Advisors")
print(f"✓ {len(students)} Students (10 with GPA < 3.0 = CRITICAL)")
print(f"✓ {len(courses)} Courses")
print(f"✓ {enrollment_count} Enrollments")
print(f"✓ {grade_count} Grades")
print(f"✓ {attendance_count} Attendance Records")
print(f"✓ {notification_count} Notifications")

print("\n" + "="*60)
print("LOGIN CREDENTIALS")
print("="*60)
print("\nADMIN: admin@university.edu / admin123")
print("\nINSTRUCTORS (password123):")
for inst in instructors[:3]:
    print(f"  - {inst.user.email}")
print("\nADVISORS (password123):")
for adv in advisors[:2]:
    print(f"  - {adv.user.email}")
print("\nCRITICAL STUDENTS (GPA < 3.0, password123):")
for student in students[5:10]:
    print(f"  - {student.user.email} (GPA: {student.gpa})")
print("\nGOOD STANDING STUDENTS (password123):")
for student in students[:3]:
    print(f"  - {student.user.email} (GPA: {student.gpa})")
print("\n" + "="*60)
