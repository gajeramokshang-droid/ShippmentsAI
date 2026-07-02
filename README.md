# ShippmentsAI — Setup Guide

## Requirements
- Python 3.x
- Node.js + npm

---

## Step 1 — Django Backend

```
cd web_backend/delivery_tracker_project
pip install django djangorestframework django-cors-headers
python manage.py migrate
python manage.py runserver
```

Backend runs at: http://127.0.0.1:8000

---

## Step 2 — React Frontend

```
cd my-app
npm install
npm start
```

Frontend runs at: http://localhost:3000

---

## Pages
- Dashboard → http://127.0.0.1:8000
- Shipments → http://127.0.0.1:8000/shipments/
- Live Map  → http://127.0.0.1:8000/live-map/
- Admin     → http://127.0.0.1:8000/admin/

---

## Check Delays
```
python manage.py check_delays
```
