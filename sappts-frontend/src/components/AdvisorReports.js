import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { FileText, Download, Calendar, TrendingUp, Users, AlertTriangle } from 'lucide-react';

const AdvisorReports = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [selectedReport, setSelectedReport] = useState(null);

  const reports = [
    {
      id: 1,
      title: 'Individual Student Progress Report',
      description: 'Detailed academic progress for a specific student',
      icon: Users,
      color: 'blue',
      type: 'individual'
    },
    {
      id: 2,
      title: 'At-Risk Students Report',
      description: 'Students requiring immediate attention',
      icon: AlertTriangle,
      color: 'red',
      type: 'at-risk'
    },
    {
      id: 3,
      title: 'Advisee Performance Summary',
      description: 'Overview of all advisees performance',
      icon: TrendingUp,
      color: 'green',
      type: 'summary'
    },
    {
      id: 4,
      title: 'Attendance Report',
      description: 'Attendance patterns for your advisees',
      icon: Calendar,
      color: 'purple',
      type: 'attendance'
    }
  ];

  const recentReports = [
    { name: 'Q4 Student Progress Summary', date: '12/25/2025', size: '245 KB' },
    { name: 'At-Risk Students December', date: '12/20/2025', size: '128 KB' },
    { name: 'Semester Attendance Report', date: '12/15/2025', size: '312 KB' },
    { name: 'Individual Report - Alice Smith', date: '12/10/2025', size: '89 KB' }
  ];

  const generateReport = (reportType) => {
    let csvContent = '';
    const timestamp = new Date().toLocaleString();

    switch (reportType) {
      case 'individual':
        csvContent = `INDIVIDUAL STUDENT PROGRESS REPORT
Generated: ${timestamp}
Advisor: ${user.name}

Student: Alice Smith
Student ID: S07362
Email: s07362@university.edu
Major: Computer Science
Year: 2

ACADEMIC PERFORMANCE:
Current GPA: 3.70
Attendance Rate: 60%
Enrolled Courses: 4
Completed Credits: 45

COURSE GRADES:
CS101 - Introduction to Programming: 92/100
MATH101 - Calculus I: 88/100
PHYS101 - Physics I: 85/100
CS201 - Data Structures: In Progress

ATTENDANCE SUMMARY:
Present: 18 days
Absent: 0 days
Late: 12 days
Excused: 0 days

ADVISOR NOTES:
Strong performance in coursework but attendance needs improvement.
Recommend meeting to discuss time management strategies.`;
        break;

      case 'at-risk':
        csvContent = `AT-RISK STUDENTS REPORT
Generated: ${timestamp}
Advisor: ${user.name}

CRITICAL STATUS (2 students):
1. Emma Watson
   - GPA: 3.60 (Warning)
   - Attendance: 58% (Critical)
   - Action: Schedule immediate meeting
   
2. Frank Miller
   - GPA: 2.80 (Critical)
   - Attendance: 68% (Warning)
   - Action: Academic support referral needed

WARNING STATUS (2 students):
1. Alice Smith
   - GPA: 3.70 (Good)
   - Attendance: 60% (Warning)
   - Action: Monitor attendance

2. Bob Jones
   - GPA: 3.50 (Good)
   - Attendance: 65% (Warning)
   - Action: Check in next week

SUMMARY:
Total At-Risk: 4 students
Immediate Action Required: 2 students
Monitoring Required: 2 students`;
        break;

      case 'summary':
        csvContent = `ADVISEE PERFORMANCE SUMMARY
Generated: ${timestamp}
Advisor: ${user.name}

OVERVIEW:
Total Advisees: 7
Average GPA: 3.62
Average Attendance: 71%

STUDENT,GPA,ATTENDANCE,STATUS
Alice Smith,3.70,60%,Warning
Bob Jones,3.50,65%,Warning
Charlie Brown,3.90,85%,Good Standing
Diana Prince,3.80,72%,Good Standing
Emma Watson,3.60,58%,Critical
Frank Miller,2.80,68%,Warning
Grace Lee,3.95,92%,Good Standing

GPA DISTRIBUTION:
3.5 and above: 6 students (86%)
3.0 - 3.5: 1 student (14%)
Below 3.0: 0 students (0%)

ATTENDANCE DISTRIBUTION:
80% and above: 2 students (29%)
70-79%: 2 students (29%)
Below 70%: 3 students (43%)

RECOMMENDATIONS:
- Focus on improving attendance for 3 students
- Continue monitoring Emma Watson and Frank Miller
- Recognize high performers: Charlie Brown, Grace Lee`;
        break;

      case 'attendance':
        csvContent = `ATTENDANCE REPORT
Generated: ${timestamp}
Advisor: ${user.name}

STUDENT,PRESENT,ABSENT,LATE,EXCUSED,RATE
Alice Smith,18,0,12,0,60%
Bob Jones,20,2,8,0,65%
Charlie Brown,25,1,3,1,85%
Diana Prince,22,3,5,0,72%
Emma Watson,17,5,7,1,58%
Frank Miller,21,4,5,0,68%
Grace Lee,28,0,2,0,92%

SUMMARY STATISTICS:
Average Attendance Rate: 71%
Best Attendance: Grace Lee (92%)
Needs Improvement: Emma Watson (58%)

TRENDS:
- 3 students below 70% threshold
- Late arrivals most common issue
- Recommend attendance intervention for Emma Watson`;
        break;

      default:
        csvContent = 'Report type not found';
    }

    // Download the CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const filename = `${reportType}-report-${Date.now()}.csv`;
    
    if (navigator.msSaveBlob) {
      navigator.msSaveBlob(blob, filename);
    } else {
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    alert(`✅ ${reports.find(r => r.type === reportType)?.title} downloaded successfully!`);
  };

  const getIconColor = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      red: 'bg-red-100 text-red-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600'
    };
    return colors[color] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="reports" />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
            <p className="text-gray-600">Generate and download advisor reports</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Report Types */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {reports.map((report) => {
            const Icon = report.icon;
            return (
              <div key={report.id} className="card hover-lift cursor-pointer" onClick={() => generateReport(report.type)}>
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getIconColor(report.color)}`}>
                    <Icon size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1">{report.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{report.description}</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        generateReport(report.type);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                      <Download size={16} />
                      Generate Report
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Reports */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Reports</h2>
          <div className="space-y-3">
            {recentReports.map((report, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{report.name}</div>
                    <div className="text-sm text-gray-500">{report.date} • {report.size}</div>
                  </div>
                </div>
                <button className="px-3 py-1 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50 flex items-center gap-2">
                  <Download size={14} />
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Report Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Report Information</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Reports are generated in CSV format for easy import into Excel or Google Sheets</li>
            <li>• All reports include timestamp and advisor information</li>
            <li>• Individual student reports require student consent</li>
            <li>• Reports are automatically saved to your download folder</li>
          </ul>
        </div>
      </main>
    </div>
  );
};

export default AdvisorReports;