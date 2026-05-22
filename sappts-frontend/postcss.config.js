module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**SAVE AS:** `postcss.config.js` in `sappts-frontend/` folder

---

### **File 28: .env**

📝 **CREATE:** `Documents/sappts-project/sappts-frontend/.env`

💻 **CONTENT:**
```
REACT_APP_API_URL=http://localhost:8000/api
```

**SAVE AS:** `.env` in `sappts-frontend/` folder

---

## **✅ ALL FILES CREATED!**

---

## **FINAL FOLDER STRUCTURE**

You should now have:
```
Documents/sappts-project/
├── sappts-backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env
│   ├── sappts/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── api/
│       ├── __init__.py
│       ├── apps.py
│       ├── models.py
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       ├── admin.py
│       ├── tests.py
│       └── migrations/
│           └── __init__.py
└── sappts-frontend/
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css
        ├── App.js
        ├── services/
        │   └── api.js
        └── components/
            ├── Login.js
            └── StudentDashboard.js