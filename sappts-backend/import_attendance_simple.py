#!/usr/bin/env python
"""
Simple script to import attendance data from CSV
Run this from the sappts-backend directory with: python import_attendance_simple.py
"""

import os
import sys
import csv
from datetime import datetime

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sappts_backend.settings')

import django
django.setup()

from api.models import User, Student, Course, Attendance

def import_attendance_data():
    # Path to your cleaned CSV file
    csv_file = 'attendance_data_FINAL_CLEANED.csv'
    
    print("\n" + "="*60)
    print("🚀 STARTING ATTENDANCE DATA IMPORT")
    print("="*60 + "\n")
    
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
        print(f"❌ ERROR: File '{csv_file}' not found!")
        print(f"   Current directory: {os.getcwd()}")
        print(f"   Please make sure the file is in the backend directory.")
        return
    
    print(f"✅ Found CSV file: {csv_file}\n")
    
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
                    print(f"⚠️  Row {row_num}: Unknown subject '{subject}' - SKIPPED")
                    skipped_count += 1
                    continue
                
                # Get course
                try:
                    course = Course.objects.get(course_code=course_code)
                except Course.DoesNotExist:
                    print(f"⚠️  Row {row_num}: Course '{course_code}' not found - SKIPPED")
                    skipped_count += 1
                    continue
                
                # Find user by student ID in email
                email = f"{student_id.lower()}@university.edu"
                try:
                    user = User.objects.get(email=email)
                except User.DoesNotExist:
                    print(f"⚠️  Row {row_num}: User '{email}' not found - SKIPPED")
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
                    print(f"⚠️  Row {row_num}: Invalid date format '{date}' - SKIPPED")
                    skipped_count += 1
                    continue
                
                # Create or update attendance record
                attendance, created = Attendance.objects.update_or_create(
                    student=user.user_id,
                    course=course.course_id,
                    date=date_obj,
                    defaults={'status': status}
                )
                
                success_count += 1
                
                # Progress indicator every 50 records
                if success_count % 50 == 0:
                    print(f"✅ Progress: {success_count} records imported...")
                
            except Exception as e:
                print(f"❌ Row {row_num}: Error - {e}")
                error_count += 1
                continue
    
    # Final summary
    print("\n" + "="*60)
    print("📊 IMPORT SUMMARY")
    print("="*60)
    print(f"✅ Successfully imported: {success_count} records")
    print(f"⚠️  Skipped: {skipped_count} records")
    print(f"❌ Errors: {error_count} records")
    print("="*60 + "\n")
    
    # Verify data
    print("🔍 VERIFICATION:")
    print("-" * 60)
    total_attendance = Attendance.objects.count()
    total_students = Student.objects.count()
    print(f"Total attendance records in database: {total_attendance}")
    print(f"Total students in database: {total_students}")
    
    # Check sample students
    print("\n📋 Sample Student Data:")
    sample_emails = ['s06592@university.edu', 's01777@university.edu', 's07362@university.edu']
    for email in sample_emails:
        try:
            user = User.objects.get(email=email)
            student = Student.objects.get(student_id=user)
            attendance_count = Attendance.objects.filter(student=user.user_id).count()
            print(f"  {email}: GPA={student.gpa}, Attendance Records={attendance_count}")
        except:
            print(f"  {email}: Not found")
    
    print("="*60 + "\n")

if __name__ == '__main__':
    # Ask for confirmation
    print("\n⚠️  WARNING: This will CLEAR all existing attendance data!")
    response = input("Continue? (yes/no): ")
    
    if response.lower() != 'yes':
        print("❌ Import cancelled.")
        sys.exit(0)
    
    # Clear existing attendance data
    print("\n🗑️  Clearing existing attendance data...")
    deleted_count = Attendance.objects.count()
    Attendance.objects.all().delete()
    print(f"✅ Deleted {deleted_count} old records\n")
    
    # Import new data
    import_attendance_data()
    
    print("✅ ALL DONE! You can now refresh your frontend.\n")
