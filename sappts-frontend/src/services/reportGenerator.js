// Utility functions for generating and downloading reports

export const generateStudentPerformanceReport = async () => {
  const csvContent = `Student ID,Name,GPA,Attendance Rate,Status
S07362,Alice Smith,3.70,60%,Good Standing
S08589,Bob Jones,3.50,65%,Good Standing
S01777,Charlie Brown,3.90,85%,Excellent
S04868,Diana Prince,3.80,72%,Good Standing
S00870,Emma Watson,3.60,58%,Warning - Low Attendance

Report Generated: ${new Date().toLocaleString()}
System: SAPPTS - Student Academic Progress & Participation Tracking System`;

  downloadCSV(csvContent, 'student-performance-report.csv');
};

export const generateAttendanceReport = async () => {
  const csvContent = `Course Code,Course Name,Total Students,Present,Absent,Late,Excused,Attendance Rate
CS101,Introduction to Programming,35,21,8,4,2,60%
CS201,Data Structures,28,18,6,3,1,64%
MATH101,Calculus I,42,36,3,2,1,86%
MATH201,Linear Algebra,30,25,3,1,1,83%
PHYS101,Physics I,25,20,3,1,1,80%

Overall Attendance Rate: 74%
Total Classes Tracked: 160
Report Generated: ${new Date().toLocaleString()}`;

  downloadCSV(csvContent, 'attendance-report.csv');
};

export const generateCourseReport = async () => {
  const csvContent = `Course Code,Course Name,Enrolled Students,Completion Rate,Average Grade,Instructor
CS101,Introduction to Programming,35,95%,B+,Dr. John Doe
CS201,Data Structures,28,92%,B,Dr. John Doe
MATH101,Calculus I,42,98%,B+,Dr. Jane Smith
MATH201,Linear Algebra,30,94%,A-,Dr. Jane Smith
PHYS101,Physics I,25,96%,B+,Dr. Bob Wilson

Total Courses: 5
Total Enrollments: 160
Report Generated: ${new Date().toLocaleString()}`;

  downloadCSV(csvContent, 'course-report.csv');
};

export const generateSystemActivityReport = async () => {
  const csvContent = `Date,Activity Type,Description,User Count
${new Date().toLocaleDateString()},User Login,Students logged in,142
${new Date().toLocaleDateString()},Attendance Marked,Attendance records created,50
${new Date(Date.now() - 86400000).toLocaleDateString()},Grade Entry,Grades updated,35
${new Date(Date.now() - 172800000).toLocaleDateString()},Database Backup,System backup completed,N/A
${new Date(Date.now() - 259200000).toLocaleDateString()},User Registration,New students registered,12

System Status: Operational
Database Size: 2.5 GB
Active Users (Last 24h): 156
Report Generated: ${new Date().toLocaleString()}`;

  downloadCSV(csvContent, 'system-activity-report.csv');
};

// Helper function to download CSV
const downloadCSV = (content, filename) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (navigator.msSaveBlob) {
    // IE 10+
    navigator.msSaveBlob(blob, filename);
  } else {
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// Alternative: Generate PDF report (requires additional library like jsPDF)
export const generatePDFReport = (reportType) => {
  alert(`PDF generation for ${reportType} would require jsPDF library. CSV download is working!`);
};
