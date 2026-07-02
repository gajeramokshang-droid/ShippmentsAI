* **Frontend:** Single Page Application (SPA) built using React, managing state with Hooks, and utilizing map overlays for live delivery rendering.
* **Backend:** Model-View-Template/REST framework managed by Django, handling heavy routing computations, authentication, and database migrations.
* **Database:** Document-oriented NoSQL storage with MongoDB, handling heterogeneous shipment profiles, tracking histories, and time-series sensor telemetry.

---

## 🧩 Core Modules & Implementation Details

### 1. Shipment & Inventory Management

* **Description:** Tracks packages, dimensions, weights, destinations, fragile parameters, and delivery state transitions (e.g., *Pending*, *In Transit*, *Delivered*).
* **DBMS Strategy:** Implemented using **MongoDB's dynamic document schemas**. Since freight criteria varies (e.g., standard boxes vs. cold-chain temperature-controlled items), a NoSQL structure avoids rigid structural migrations.

### 2. Fleet Tracking & Route Optimization

* **Description:** Maximizes delivery throughput by assigning dispatch orders and calculating the absolute shortest, most cost-effective pathing matrix.
* **Data Structures (DS):**
  * **Graphs (Adjacency Lists):** Models the physical infrastructure where vertices represent distribution centers/hubs and edges represent arterial road networks with dynamic weight inputs (traffic delays, distance).
  * **Pathfinding Algorithms:** Utilizes **Dijkstra’s Algorithm** and **A\* Search** natively computed in Python/Django to sort multi-stop waypoints.
* **Map Integration:** Coordinates are mapped dynamically on the client side using JavaScript map engines (`Leaflet.js` or `Google Maps API`).

### 3. Driver Dispatch & Priority Telemetry

* **Description:** Real-time event notifications pushing instant system modifications to operational handlers and drivers.
* **Data Structures (DS):**
  * **Priority Queues (Min-Heaps):** Manages urgent shipping queues based on SLA delivery windows or volatile pricing matrix variables.
* **Real-Time Flow:** Powered by **Django Channels (WebSockets)** to establish persistent duplex communication pipelines to the React frontend.

---

## 🛠️ Tech Stack Matrix

* **Backend Core:** Python 3.11+, Django 5.0+, Django REST Framework (DRF)
* **Real-Time Engine:** Django Channels, Redis (Asynchronous Event Broker)
* **Frontend Core:** React, JavaScript (ES6+), React Hooks (`useState`, `useEffect`, `useMemo`)
* **Database Layer:** MongoDB, PyMongo / Motor (Async driver) / Djongo
* **Geospatial Layer:** Geopy (Python backend evaluation), Leaflet.js (Frontend representation)

---

## 📂 Repository Directory Structure

```text
supply_chain_proj/
├── backend/                    # FastAPI + ML backend
│   ├── main.py                 # App entry point
│   ├── config.py               # Settings & thresholds
│   ├── database.py             # Async SQLite (SQLAlchemy)
│   ├── seed_data.py            # Populate DB from CSV
│   ├── requirements.txt
│   ├── api/
│   │   ├── predict.py          # POST /predict, /predict/batch
│   │   ├── route.py            # POST /route, /route/select
│   │   ├── shipments.py        # CRUD /shipments
│   │   └── websocket.py        # WS /ws/{booking_id}
│   ├── ml/
│   │   ├── feature_engineering.py
│   │   ├── delay_classifier.py # Model A: XGBoost
│   │   ├── eta_regressor.py    # Model B: LightGBM
│   │   ├── anomaly_detector.py # Model C: Isolation Forest
│   │   ├── ensemble.py         # Risk score fusion
│   │   └── train.py            # Training script
│   ├── routing/
│   │   └── graph_router.py     # networkx A* routing
│   ├── models/
│   │   ├── db_models.py        # SQLAlchemy ORM
│   │   └── schemas.py          # Pydantic schemas
│   └── data/
│       └── delivery_truck_trips.csv   # Kaggle dataset (gitignored)
│
└── web_frontend/               # Next.js 16 dashboard
    ├── app/
    │   ├── layout.tsx
    │   └── page.tsx
    ├── frontend/
    │   ├── Dashboard.tsx
    │   ├── providers.tsx
    │   ├── store/useStore.ts   # Zustand state
    │   └── components/
    │       ├── Header.tsx
    │       ├── Sidebar.tsx
    │       ├── KPICards.tsx
    │       ├── LiveMap.tsx     # Leaflet map
    │       ├── RiskGauge.tsx   # Recharts gauge
    │       ├── ShipmentsList.tsx
    │       ├── AlertTicker.tsx
    │       ├── RouteModal.tsx  # Route decision + SHAP
    │       ├── AlertsView.tsx
    │       ├── ShipmentsView.tsx
    │       ├── AnalyticsView.tsx
    │       └── SettingsView.tsx
    ├── hooks/
    │   └── useApi.ts           # React Query hooks + WebSocket
    └── lib/
        ├── api.ts              # Typed API client
        └── mappers.ts          # Backend → frontend type mappers
```
