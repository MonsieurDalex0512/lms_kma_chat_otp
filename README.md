# 🎓 Fullstack LMS Platform

A full-stack Learning Management System built with **FastAPI, React, and Flutter**, supporting academic management, authentication, and real-time communication.

---

## 🚀 Features

- 🔐 Authentication (JWT + OTP)
- 👨‍🎓 Student & Lecturer Management
- 📊 Academic Results & GPA Tracking
- 💰 Tuition Management
- 💬 Real-time Chat (WebSocket)
- 🛡️ Security Testing (SQL Injection, JWT)
- 📱 Multi-platform (Web + Mobile)

---

## 🛠 Tech Stack

- **Backend:** FastAPI, SQLAlchemy, JWT
- **Frontend:** React + TypeScript
- **Mobile:** Flutter
- **Database:** MySQL / PostgreSQL
- **Other:** WebSocket, REST API

---

## 🧱 Prerequisites

Make sure you have installed:

- Python 3.10+
- Node.js 18+
- Flutter SDK
- MySQL or PostgreSQL
- Git

---

## 🚀 Getting Started

### 1. Backend (FastAPI)

```bash
cd lms_backend

python -m venv .venv

# Activate virtual environment (Windows PowerShell)
.venv\Scripts\Activate.ps1

# Run server (recommended)
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Or alternative
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000


### 2. Frontend 
cd lms_frontend
npm install
npm run dev


### 3. Mobile
cd lms_mobile

# Launch emulator
flutter emulators --launch Pixel_9

# Run app
flutter run