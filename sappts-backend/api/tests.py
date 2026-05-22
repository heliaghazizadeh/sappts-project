from django.test import TestCase

# Create your tests here.
```

**SAVE AS:** `tests.py` in `api/` folder

---

### **File 15: requirements.txt**

📝 **CREATE:** `Documents/sappts-project/sappts-backend/requirements.txt`

💻 **CONTENT:**
```
Django==4.2.7
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.0
mysqlclient==2.2.0
python-decouple==3.8
django-cors-headers==4.3.0
Pillow==10.1.0
```

**SAVE AS:** `requirements.txt` in `sappts-backend/` folder

---

### **File 16: .env**

📝 **CREATE:** `Documents/sappts-project/sappts-backend/.env`

💻 **CONTENT:**
```
SECRET_KEY=django-insecure-sappts-secret-key-change-in-production-12345678
DEBUG=True
DB_NAME=sappts_db
DB_USER=sappts_user
DB_PASSWORD=sappts_password_2025
DB_HOST=localhost
DB_PORT=3306
```

**SAVE AS:** `.env` in `sappts-backend/` folder

⚠️ **IMPORTANT:** Make sure the filename starts with a dot: `.env`

---

### **File 17: api/migrations/__init__.py**

📝 **CREATE FOLDER:** `Documents/sappts-project/sappts-backend/api/migrations/`

📝 **CREATE:** `Documents/sappts-project/sappts-backend/api/migrations/__init__.py`

💻 **CONTENT:** (Empty file)

**SAVE AS:** `__init__.py` in `api/migrations/` folder

---

## **PART 4: FRONTEND FILES**

Now let's create the frontend structure!

---

### **Frontend Folder Structure**

📍 **WHERE:** Finder

**CREATE THESE FOLDERS:**
```
Documents/sappts-project/sappts-frontend/
├── public/
└── src/
    ├── components/
    └── services/