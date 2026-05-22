from django.core.management.base import BaseCommand
from api.models import User, Student, Course, Attendance
import csv
from datetime import datetime
import os

class Command(BaseCommand):
    help = 'Import attendance data from CSV file'

    def handle(self, *args, **kwargs):
        # Path to your cleaned CSV file
        csv_file = 'attendance_data_FINAL_CLEANED.csv'
        
        self.stdout.write("\n" + "="*60)
        self.stdout.write("🚀 STARTING ATTENDANCE DATA IMPORT")
        self.stdout.write("="*60 + "\n")
        
        # Subject to Course mapping
        subject_mapping = {
            'Math': 'MATH-101',
            'Science': 'SCI-101',
            'English': 'ENG-101',
            'History': 'HIST-101',
            'Geography': 'GEO-101',
            'Arabic': 'ARAB-101',
        }
        
        success_count = 0
        error_count = 0
        skipped_count = 0
        
        # Check if file exists
        if not os.path.exists(csv_file):
            self.stdout.write(self.style.ERROR(f"❌ ERROR: File '{csv_file}' not found!"))
            self.stdout.write(f"   Current directory: {os.getcwd()}")
            self.stdout.write(f"   Please make sure the file is in the backend directory.")
            return
        
        self.stdout.write(self.style.SUCCESS(f"✅ Found CSV file: {csv_file}\n"))
        
        # Ask for confirmation
        self.stdout.write(self.style.WARNING("⚠️  WARNING: This will CLEAR all existing attendance data!"))
        response = input("Continue? (yes/no): ")
        
        if response.lower() != 'yes':
            self.stdout.write(self.style.ERROR("❌ Import cancelled."))
            return
        
        # Clear existing attendance data
        self.stdout.write("\n🗑️  Clearing existing attendance data...")
        deleted_count = Attendance.objects.count()
        Attendance.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(f"✅ Deleted {deleted_count} old records\n"))
        
        with open(csv_file, 'r') as file:
            reader = csv.DictReader(file)
            
            for row_num, row in enumerate(reader, start=2):
                try:
                    student_id = row['Student_ID'].strip()
                    date = row['Date'].strip()
                    subject = row['Subject'].strip()
                    status = row['Attendance_Status'].strip()
                    gpa = float(row['GPA'])
                    
                    # Get course code from subject
                    course_code = subject_mapping.get(subject)
                    if not course_code:
                        self.stdout.write(f"⚠️  Row {row_num}: Unknown subject '{subject}' - SKIPPED")
                        skipped_count += 1
                        continue
                    
                    # Get course
                    try:
                        course = Course.objects.get(course_code=course_code)
                    except Course.DoesNotExist:
                        self.stdout.write(f"⚠️  Row {row_num}: Course '{course_code}' not found - SKIPPED")
                        skipped_count += 1
                        continue
                    
                    # Find user by student ID in email
                    email = f"{student_id.lower()}@university.edu"
                    try:
                        user = User.objects.get(email=email)
                    except User.DoesNotExist:
                        self.stdout.write(f"⚠️  Row {row_num}: User '{email}' not found - SKIPPED")
                        skipped_count += 1
                        continue
                    
                    # Update or create student GPA
                    student, created = Student.objects.update_or_create(
                        student_id=user,
                        defaults={'gpa': gpa}
                    )
                    
                    # Parse date
                    try:
                        date_obj = datetime.strptime(date, '%Y-%m-%d').date()
                    except:
                        self.stdout.write(f"⚠️  Row {row_num}: Invalid date format '{date}' - SKIPPED")
                        skipped_count += 1
                        continue
                    
                    # Create or update attendance record
                    # Use the Student instance, not user_id
                    attendance, created = Attendance.objects.update_or_create(
                        student=student,
                        course=course,
                        date=date_obj,
                        defaults={'status': status}
                    )
                    
                    success_count += 1
                    
                    # Progress indicator every 50 records
                    if success_count % 50 == 0:
                        self.stdout.write(f"✅ Progress: {success_count} records imported...")
                    
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"❌ Row {row_num}: Error - {e}"))
                    error_count += 1
                    continue
        
        # Final summary
        self.stdout.write("\n" + "="*60)
        self.stdout.write("📊 IMPORT SUMMARY")
        self.stdout.write("="*60)
        self.stdout.write(self.style.SUCCESS(f"✅ Successfully imported: {success_count} records"))
        self.stdout.write(self.style.WARNING(f"⚠️  Skipped: {skipped_count} records"))
        self.stdout.write(self.style.ERROR(f"❌ Errors: {error_count} records"))
        self.stdout.write("="*60 + "\n")
        
        # Verify data
        self.stdout.write("🔍 VERIFICATION:")
        self.stdout.write("-" * 60)
        total_attendance = Attendance.objects.count()
        total_students = Student.objects.count()
        self.stdout.write(f"Total attendance records in database: {total_attendance}")
        self.stdout.write(f"Total students in database: {total_students}")
        
        # Check sample students
        self.stdout.write("\n📋 Sample Student Data:")
        sample_emails = ['s06592@university.edu', 's01777@university.edu', 's07362@university.edu']
        for email in sample_emails:
            try:
                user = User.objects.get(email=email)
                student = Student.objects.get(student_id=user)
                attendance_count = Attendance.objects.filter(student=student).count()
                self.stdout.write(f"  {email}: GPA={student.gpa}, Attendance Records={attendance_count}")
            except:
                self.stdout.write(f"  {email}: Not found")
        
        self.stdout.write("="*60 + "\n")
        self.stdout.write(self.style.SUCCESS("✅ ALL DONE! You can now refresh your frontend.\n"))
