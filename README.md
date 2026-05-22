# SAPPTS - Student Academic Progress and Participation Tracking Software

## Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

## Backend Setup
1. cd sappts-backend
2. pip install -r requirements.txt
3. python manage.py makemigrations
4. python manage.py migrate
5. python manage.py shell < populate_CORRECT.py
6. python manage.py runserver

## Frontend Setup
1. cd sappts-frontend
2. npm install
3. npm start

## Login Credentials
See LOGIN_CREDENTIALS.md for all user accounts.

## Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
```

**Code Comments:**
- ✅ Add comments to complex functions
- ✅ Comment your API endpoints
- ✅ Comment database models
- ❌ Avoid excessive commenting (keep it clean)

---

### **3️⃣ PROPOSED FEATURES SLIDE** ✅
**Download the template and:**
- At **BEGINNING OF SEMESTER**: List proposed features with CHECK or CROSS
- ✅ CHECK = Successfully implemented
- ❌ CROSS = Not implemented

**Example:**
```
✅ User Authentication (4 roles)
✅ Student Dashboard with GPA tracking
✅ Instructor Grade Management
✅ Advisor Reports Generation
✅ Admin User Management
✅ Attendance Tracking
✅ Role-based Access Control
✅ Database Integration
✅ Report Downloads (CSV)
❌ Email Notifications (stretch goal)
