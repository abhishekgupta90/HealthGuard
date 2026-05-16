# 🏥 HealthGuard — Setup Guide

> **Protecting Communities, One Report at a Time**
> Smart Community Health Monitoring and Early Warning System for Water-Borne Diseases
> with built-in Gamification Rewards System

**Version:** 1.0.0 | **Domain:** healthguard.in

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture)
2. [Prerequisites](#prerequisites)
3. [Backend Setup (Spring Boot)](#backend-setup)
4. [ML Service Setup (Python Flask)](#ml-setup)
5. [Frontend Setup (React.js)](#frontend-setup)
6. [Database Seed Data](#seed-data)
7. [API Endpoints Reference](#api-endpoints)
8. [Gamification System](#gamification)
9. [User Roles & Access](#roles)
10. [Demo Accounts](#demo-accounts)
11. [Deployment](#deployment)

---

## 🏗️ Architecture Overview {#architecture}

```
┌─────────────────────────────────────────────────────────────┐
│                    HealthGuard Platform                      │
├─────────────────┬───────────────────┬───────────────────────┤
│  React.js       │  Spring Boot 3    │  Python Flask         │
│  Frontend       │  Backend          │  ML Microservice      │
│  :3000          │  :8080            │  :5000                │
│                 │                   │                       │
│  • Dashboard    │  • REST APIs      │  • Random Forest      │
│  • Reports      │  • JWT Auth       │  • Risk Prediction    │
│  • Quiz         │  • Spring Security│  • /predict endpoint  │
│  • Leaderboard  │  • JavaMailSender │                       │
│  • Rewards      │  • Scheduled Jobs │                       │
│  • Map (Leaflet)│                   │                       │
└────────┬────────┴────────┬──────────┴───────────────────────┘
         │                 │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │    MongoDB       │
         │   :27017         │
         │  healthguard db  │
         └─────────────────┘
```

---

## ✅ Prerequisites {#prerequisites}

| Tool | Version | Download |
|------|---------|----------|
| Java | 17+ | https://adoptium.net |
| Maven | 3.9+ | https://maven.apache.org |
| Node.js | 18+ | https://nodejs.org |
| MongoDB | 6+ | https://www.mongodb.com |
| Python | 3.10+ | https://python.org |

---

## 🍃 Backend Setup (Spring Boot) {#backend-setup}

### 1. Configure Environment
```bash
cd healthguard-backend
cp .env.example .env
```

Edit `.env`:
```env
MAIL_USERNAME=your_gmail@gmail.com
MAIL_PASSWORD=your_app_password
```

### 2. Configure `application.properties`
```properties
spring.data.mongodb.uri=mongodb://localhost:27017/healthguard
jwt.secret=your_very_long_secret_key_here_at_least_256_bits
ml.service.url=http://localhost:5000
```

### 3. Build and Run
```bash
mvn clean install
mvn spring-boot:run
```

Backend starts at: **http://localhost:8080**
Swagger UI: **http://localhost:8080/swagger-ui.html**

---

## 🐍 ML Service Setup (Python Flask) {#ml-setup}

```bash
cd healthguard-ml

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Linux/Mac
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Start the service
python app.py
```

ML Service starts at: **http://localhost:5000**

**Endpoints:**
- `GET  /health` — Health check
- `POST /predict` — Predict outbreak risk
- `POST /batch-predict` — Batch prediction
- `GET  /model/info` — Model information

**Sample prediction request:**
```json
{
  "location": "Bhopal Zone 3",
  "reported_cases": 12,
  "water_quality_index": 45,
  "rainfall_mm": 40,
  "temperature": 33,
  "population_density": 600
}
```

---

## ⚛️ Frontend Setup (React.js) {#frontend-setup}

```bash
cd healthguard-frontend
npm install
npm start
```

Frontend starts at: **http://localhost:3000**

The React app proxies API calls to `http://localhost:8080` automatically (configured in `package.json`).

---

## 🌱 Database Seed Data {#seed-data}

On first startup, `DataSeeder.java` automatically seeds:

| Collection | Count | Description |
|-----------|-------|-------------|
| users | 3 | Admin, Community Member, Doctor |
| badges | 10 | All gamification badges |
| missions | 10 | Daily, Weekly, Special missions |
| rewards | 4 | XP redemption store items |
| quizzes | 1 | Today's health quiz (20 questions) |

---

## 📡 API Endpoints Reference {#api-endpoints}

### Authentication
```
POST /api/auth/register   → Register new user
POST /api/auth/login      → Login → JWT token
```

### Disease Reports
```
POST /api/report          → Submit report (+50 XP)
GET  /api/reports         → All reports [ADMIN, DOCTOR]
PUT  /api/report/{id}     → Update status [ADMIN, DOCTOR]
GET  /api/reports/stats   → Dashboard statistics
GET  /api/reports/map-data     → Leaflet map data
GET  /api/reports/trend        → 30-day trend chart
GET  /api/reports/by-disease   → By disease type chart
GET  /api/reports/by-source    → By water source chart
GET  /api/reports/by-status    → By status pie chart
GET  /api/reports/export-csv   → Export CSV [ADMIN]
```

### Water Quality
```
POST /api/water-quality          → Log test (+40 XP)
GET  /api/water-quality          → All records
GET  /api/water-quality/{loc}    → By location
```

### Alerts
```
POST /api/alert     → Trigger alert + email [ADMIN]
GET  /api/alerts    → Alert history
```

### Dashboard
```
GET /api/dashboard/stats   → Admin statistics [ADMIN]
```

### Gamification
```
GET  /api/game/profile         → Game profile + XP
GET  /api/game/profile/badges  → Badge collection
GET  /api/leaderboard          → All-time top 10
GET  /api/leaderboard/weekly   → Weekly top 10
GET  /api/leaderboard/zone/{id} → Zone leaderboard
GET  /api/quiz/today           → Today's quiz
POST /api/quiz/submit          → Submit answers → XP
GET  /api/missions/daily       → Daily missions
GET  /api/missions/weekly      → Weekly missions
POST /api/missions/complete    → Complete mission
GET  /api/rewards              → Available rewards
POST /api/rewards/redeem       → Redeem XP → reward
```

---

## 🎮 Gamification System {#gamification}

### XP Actions
| Action | XP |
|--------|----|
| Submit disease report | +50 |
| Report verified by admin | +30 |
| Log water quality | +40 |
| Refer new member | +25 |
| Complete quiz | +20 |
| Perfect quiz score | +10 bonus |
| 7-day streak | +100 bonus |
| Report triggers early warning | +200 |

### Levels
| Level | Title | XP Required |
|-------|-------|-------------|
| 1 | Health Rookie | 0 |
| 2 | Community Watcher | 100 |
| 3 | Disease Reporter | 250 |
| 4 | Water Guardian | 500 |
| 5 | Health Advocate | 800 |
| 6 | Alert Specialist | 1,200 |
| 7 | Outbreak Preventer | 1,800 |
| 8 | Public Health Expert | 2,500 |
| 9 | Community Protector | 3,500 |
| 10 | Health Champion | 5,000 |

### Badges
| Badge | Condition |
|-------|-----------|
| 🩺 First Responder | First report |
| 🔥 On A Streak | 7-day streak |
| 💧 Water Guardian | 5 water logs |
| 🏆 Community Hero | 500+ XP |
| 🚨 Alert Trigger | Trigger early warning |
| 🧪 Lab Analyst | 10 water logs |
| 📢 Awareness Warrior | Share 5 alerts |
| 🌟 Health Champion | Reach Level 10 |
| ⚡ Quick Reporter | Report within 1hr |
| 🎖️ Verified Expert | 20 verified reports |

### Reward Store
| Reward | XP Cost |
|--------|---------|
| Free Health Checkup | 500 XP |
| Water Purifier Discount | 300 XP |
| Digital Certificate | 200 XP |
| Community Recognition | 100 XP |

---

## 👥 User Roles & Access {#roles}

| Feature | ADMIN | COMMUNITY_MEMBER | DOCTOR |
|---------|-------|-----------------|--------|
| Submit Reports | ✅ | ✅ | ❌ |
| View All Reports | ✅ | ❌ | ✅ |
| Update Report Status | ✅ | ❌ | ✅ |
| Admin Dashboard | ✅ | ❌ | ❌ |
| Trigger Alerts | ✅ | ❌ | ❌ |
| View Alerts | ✅ | ❌ | ✅ |
| Water Quality Log | ✅ | ✅ | ✅ |
| Game Profile/XP | ✅ | ✅ | ❌ |
| Daily Quiz | ✅ | ✅ | ❌ |
| Missions | ✅ | ✅ | ❌ |
| Reward Store | ✅ | ✅ | ❌ |
| Leaderboard | ✅ | ✅ | ✅ |
| Export CSV | ✅ | ❌ | ❌ |

---

## 🔑 Demo Accounts {#demo-accounts}

| Role | Email | Password |
|------|-------|----------|
| **ADMIN** (Health Officer) | admin@healthguard.in | admin123 |
| **COMMUNITY_MEMBER** | ramesh@example.com | secure123 |
| **DOCTOR** | doctor@healthguard.in | doctor123 |

---

## 🚀 Deployment {#deployment}

### Docker (Recommended)
```bash
# Build backend
cd healthguard-backend
mvn clean package -DskipTests
docker build -t healthguard-backend .

# Build frontend
cd healthguard-frontend
npm run build
docker build -t healthguard-frontend .

# Run with docker-compose
docker-compose up -d
```

### Manual Production
```bash
# Backend
java -jar -Dspring.profiles.active=prod target/healthguard-backend-1.0.0.jar

# Frontend
npm run build
serve -s build -l 3000

# ML Service (with Gunicorn)
gunicorn app:app -w 2 -b 0.0.0.0:5000
```

---

## 🛡️ Security Notes

- JWT tokens expire in 24 hours (configurable via `jwt.expiration`)
- Passwords are BCrypt encrypted (strength 10)
- All API endpoints are role-protected via `@PreAuthorize`
- CORS is configured for `localhost:3000` and `healthguard.in`
- Email credentials are loaded from environment variables, never hardcoded
- Run with `spring.profiles.active=prod` in production to disable debug logging

---

## 📞 Support

- **Email:** support@healthguard.in
- **Website:** https://healthguard.in
- **Swagger UI:** http://localhost:8080/swagger-ui.html

---

*HealthGuard v1.0.0 — Protecting Communities, One Report at a Time* 🏥
