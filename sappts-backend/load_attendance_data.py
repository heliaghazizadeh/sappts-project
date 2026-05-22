import os
import django
import csv
from datetime import datetime
from decimal import Decimal

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sappts.settings')
django.setup()

from api.models import User, Student, Instructor, Course, Enrollment, Attendance

# CSV file path
CSV_FILE_PATH = 'data/attendance_export.csv'

# Status mapping - normalize different status formats
STATUS_MAPPING = {
    'present': 'PRESENT',
    'absent': 'ABSENT',      # Keep 'Absent'
    'absnt': 'SKIP',         # Skip 'absnt' (duplicate)
    'late': 'LATE',
    'excused': 'EXCUSED',
    'left early': 'LE',      # Map 'left early' to LE
}

def normalize_status(status):
    """Normalize attendance status"""
    status_clean = status.strip().lower()
    return STATUS_MAPPING.get(status_clean, 'PRESENT')

def should_skip_record(status):
    """Check if record should be skipped (only absnt records)"""
    status_clean = status.strip().lower()
    return status_clean == 'absnt'  # Only skip 'absnt', keep 'Absent'

# Subject to course mapping
SUBJECT_TO_COURSE = {
    'Math': ('MATH-101', 'Mathematics 101', 3),
    'Science': ('SCI-101', 'Science 101', 3),
    'English': ('ENG-101', 'English 101', 3),
    'History': ('HIST-101', 'History 101', 3),
    'Geography': ('GEO-101', 'Geography 101', 3),
    'Arabic': ('ARAB-101', 'Arabic 101', 3),
}

print("=" * 80)
print("LOADING ATTENDANCE DATA FROM CSV")
print("=" * 80)

# Read CSV and collect data
students_data = {}
subjects = set()
attendance_records = []

try:
    with open(CSV_FILE_PATH, 'r') as file:
        csv_reader = csv.DictReader(file)
        
        for row in csv_reader:
            student_id = row['Student ID']
            subject = row['Subject'].strip()
            gpa = Decimal(row['GPA'])
            date = datetime.strptime(row['Date'], '%Y-%m-%d').date()
            status = row['Status']
            
            # Skip absnt records
            if should_skip_record(status):
                continue
            
            normalized_status = normalize_status(status)
            
            # Collect unique students with their max GPA
            if student_id not in students_data:
                students_data[student_id] = {
                    'gpa': gpa,
                    'name': f'Student {student_id}'
                }
            else:
                # Keep the most recent GPA
                if gpa > students_data[student_id]['gpa']:
                    students_data[student_id]['gpa'] = gpa
            
            # Collect unique subjects
            subjects.add(subject)
            
            # Store attendance record
            attendance_records.append({
                'student_id': student_id,
                'subject': subject,
                'date': date,
                'status': normalized_status
            })
    
    print(f"✓ Read CSV file: {len(attendance_records)} records found")
    print(f"✓ Unique students: {len(students_data)}")
    print(f"✓ Unique subjects: {len(subjects)}")
    
except FileNotFoundError:
    print(f"ERROR: Could not find CSV file at {CSV_FILE_PATH}")
    print("Please make sure the file exists and the path is correct.")
    exit(1)
except Exception as e:
    print(f"ERROR reading CSV: {e}")
    exit(1)

# Create instructor
print("\n" + "=" * 80)
print("CREATING INSTRUCTOR")
print("=" * 80)

instructor_user, created = User.objects.get_or_create(
    email='instructor@university.edu',
    defaults={
        'name': 'Dr. James Wilson',
        'role': 'INSTRUCTOR',
    }
)
if created:
    instructor_user.set_password('Instructor123!')
    instructor_user.save()
    print(f"✓ Created instructor user: {instructor_user.email}")
else:
    print(f"✓ Instructor already exists: {instructor_user.email}")

instructor, created = Instructor.objects.get_or_create(
    instructor_id=instructor_user,
    defaults={'department': 'General Studies'}
)
if created:
    print(f"✓ Created instructor profile")

# Create courses
print("\n" + "=" * 80)
print("CREATING COURSES")
print("=" * 80)

courses = {}
for subject in subjects:
    if subject in SUBJECT_TO_COURSE:
        code, name, credits = SUBJECT_TO_COURSE[subject]
        course, created = Course.objects.get_or_create(
            course_code=code,
            defaults={
                'name': name,
                'credits': credits,
                'instructor': instructor
            }
        )
        courses[subject] = course
        if created:
            print(f"✓ Created course: {code} - {name}")
        else:
            print(f"✓ Course already exists: {code}")

# Create students
print("\n" + "=" * 80)
print("CREATING STUDENTS")
print("=" * 80)

students = {}
for student_id, data in students_data.items():
    email = f"{student_id.lower()}@university.edu"
    
    user, created = User.objects.get_or_create(
        email=email,
        defaults={
            'name': data['name'],
            'role': 'STUDENT',
        }
    )
    if created:
        user.set_password('Student123!')
        user.save()
    
    student, created = Student.objects.get_or_create(
        student_id=user,
        defaults={'gpa': data['gpa']}
    )
    if not created:
        # Update GPA if student exists
        student.gpa = data['gpa']
        student.save()
    
    students[student_id] = student
    
    if created:
        print(f"✓ Created student: {email} (GPA: {data['gpa']})")

print(f"\n✓ Total students created/updated: {len(students)}")

# Create enrollments
print("\n" + "=" * 80)
print("CREATING ENROLLMENTS")
print("=" * 80)

enrollment_count = 0
for student_id, student in students.items():
    for subject in subjects:
        if subject in courses:
            enrollment, created = Enrollment.objects.get_or_create(
                student=student,
                course=courses[subject],
                semester='Fall-2024',
                defaults={'status': 'ENROLLED'}
            )
            if created:
                enrollment_count += 1

print(f"✓ Created {enrollment_count} enrollments")

# Create attendance records
print("\n" + "=" * 80)
print("CREATING ATTENDANCE RECORDS")
print("=" * 80)

attendance_count = 0
skipped_count = 0

for record in attendance_records:
    student_id = record['student_id']
    subject = record['subject']
    
    if student_id in students and subject in courses:
        attendance, created = Attendance.objects.get_or_create(
            student=students[student_id],
            course=courses[subject],
            date=record['date'],
            defaults={
                'status': record['status'],
                'recorded_by': instructor_user
            }
        )
        if created:
            attendance_count += 1
    else:
        skipped_count += 1

print(f"✓ Created {attendance_count} attendance records")
if skipped_count > 0:
    print(f"⚠ Skipped {skipped_count} records (missing student or course)")

# Summary
print("\n" + "=" * 80)
print("IMPORT SUMMARY")
print("=" * 80)
print(f"Students created: {len(students)}")
print(f"Courses created: {len(courses)}")
print(f"Enrollments created: {enrollment_count}")
print(f"Attendance records created: {attendance_count}")
print("\n" + "=" * 80)
print("✅ DATA IMPORT COMPLETED SUCCESSFULLY!")
print("=" * 80)
print("\nStudent login credentials:")
print("Email: <student_id>@university.edu (e.g., s06592@university.edu)")
print("Password: Student123!")
print("\nInstructor login:")
print("Email: instructor@university.edu")
print("Password: Instructor123!")