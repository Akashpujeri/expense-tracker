# 💰 Expense Tracker Monorepo

This project is now organized into two separate parts:

- **Backend**: Django + Django REST Framework API
- **Frontend**: React.js client

---

## 📁 Project Structure

- [backend](backend/) — API server, models, serializers, and business logic
- [frontend](frontend/) — React application for the UI

---

## 🛠️ Tech Stack

- **Backend**: Django 5, DRF, SQLite/PostgreSQL
- **Frontend**: React.js, Vite
- **Other tools**: Celery, Redis, OCR support, Plotly

---

## 🚀 Getting Started

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🔗 Expected URLs

- Backend API: http://localhost:8000/api/
- Frontend app: http://localhost:5173/

---

## ✅ Notes

- The backend is still responsible for authentication, expense data, and OCR-related logic.
- The frontend should consume the API from the backend instead of rendering server templates.
