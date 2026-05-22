import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { Send, Inbox, Star, Archive, Search } from 'lucide-react';

const StudentMessages = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const messages = [
    {
      id: 1,
      from: 'Dr. John Doe',
      subject: 'Assignment Reminder: Project Due Friday',
      preview: 'Hi students, just a reminder that your final project for CS101 is due this Friday...',
      body: 'Hi students,\n\nJust a reminder that your final project for CS101 is due this Friday at 11:59 PM. Please make sure to submit all required files including your code, documentation, and presentation slides.\n\nIf you have any questions, feel free to reach out during office hours or via email.\n\nBest regards,\nDr. John Doe',
      date: '2025-12-28',
      read: false,
      starred: true
    },
    {
      id: 2,
      from: 'Dr. Jane Smith',
      subject: 'Office Hours Update',
      preview: 'Please note that office hours for this week have been rescheduled...',
      body: 'Dear Students,\n\nPlease note that office hours for this week have been rescheduled to Thursday 2-4 PM instead of the usual Wednesday slot. I will be available in my office (Room 305) or via Zoom.\n\nThank you for your understanding.\n\nBest,\nDr. Jane Smith',
      date: '2025-12-27',
      read: true,
      starred: false
    },
    {
      id: 3,
      from: 'Academic Advisor',
      subject: 'Spring 2026 Course Registration',
      preview: 'Course registration for Spring 2026 semester opens next week...',
      body: 'Dear Student,\n\nCourse registration for Spring 2026 semester opens next Monday, January 6th at 8:00 AM. Please review the course catalog and plan your schedule accordingly.\n\nIf you need any guidance on course selection, please schedule an appointment with me.\n\nBest regards,\nAcademic Advising Office',
      date: '2025-12-25',
      read: true,
      starred: false
    },
    {
      id: 4,
      from: 'Dr. Bob Wilson',
      subject: 'Physics Lab Safety Training',
      preview: 'Mandatory lab safety training session scheduled for next week...',
      body: 'Hello Class,\n\nThis is to inform you about the mandatory lab safety training session scheduled for next Tuesday, January 7th at 10:00 AM in Lab 201.\n\nAttendance is required for all students enrolled in Physics I. Please arrive on time.\n\nSee you there,\nDr. Bob Wilson',
      date: '2025-12-23',
      read: false,
      starred: false
    },
    {
      id: 5,
      from: 'Student Services',
      subject: 'Scholarship Opportunity',
      preview: 'New scholarship opportunities are now available for eligible students...',
      body: 'Dear Student,\n\nWe are pleased to announce new scholarship opportunities for the upcoming academic year. If you maintain a GPA of 3.5 or higher, you may be eligible to apply.\n\nApplication deadline: January 31st, 2026\n\nFor more information and to apply, visit our website or contact the Financial Aid Office.\n\nBest regards,\nStudent Services',
      date: '2025-12-20',
      read: true,
      starred: true
    }
  ];

  const filteredMessages = searchQuery.trim()
    ? messages.filter(m =>
        m.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.preview.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  const unreadCount = messages.filter(m => !m.read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} currentPage="messages" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Messages</h1>
            <p className="text-gray-600">{unreadCount} unread message{unreadCount !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Messages Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Message List */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {filteredMessages.map((message) => (
                <div
                  key={message.id}
                  onClick={() => setSelectedMessage(message)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedMessage?.id === message.id ? 'bg-blue-50' : ''
                  } ${!message.read ? 'bg-blue-50/30' : ''}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {message.starred && <Star size={14} className="text-yellow-500 fill-current" />}
                        <span className={`text-sm font-semibold text-gray-900 truncate ${!message.read ? 'font-bold' : ''}`}>
                          {message.from}
                        </span>
                      </div>
                      <div className={`text-sm text-gray-600 truncate ${!message.read ? 'font-semibold' : ''}`}>
                        {message.subject}
                      </div>
                    </div>
                    {!message.read && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1"></div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{message.preview}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(message.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>

            {filteredMessages.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Inbox size={48} className="mx-auto mb-4 opacity-50" />
                <p>No messages found</p>
              </div>
            )}
          </div>

          {/* Message Content */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {selectedMessage ? (
              <div>
                {/* Message Header */}
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <div className="flex items-start justify-between mb-2">
                    <h2 className="text-xl font-bold text-gray-900">{selectedMessage.subject}</h2>
                    <button className="text-gray-400 hover:text-yellow-500">
                      <Star size={20} className={selectedMessage.starred ? 'fill-current text-yellow-500' : ''} />
                    </button>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                        {selectedMessage.from.charAt(0)}
                      </div>
                      <span className="font-medium">{selectedMessage.from}</span>
                    </div>
                    <span>•</span>
                    <span>{new Date(selectedMessage.date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}</span>
                  </div>
                </div>

                {/* Message Body */}
                <div className="prose max-w-none">
                  <div className="text-gray-700 whitespace-pre-wrap">{selectedMessage.body}</div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 pt-4 border-t border-gray-200 flex gap-3">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                    <Send size={16} />
                    Reply
                  </button>
                  <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                    <Archive size={16} />
                    Archive
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 py-20">
                <Inbox size={64} className="mb-4 opacity-50" />
                <p className="text-lg">Select a message to read</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentMessages;
