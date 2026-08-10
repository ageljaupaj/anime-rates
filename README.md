# AniAtlas — Anime Data Aggregation Service

A microservices-based web application for browsing and exploring anime, characters, and people data sourced from MyAnimeList datasets. Built as a university project for the TWEB + IUM course (Universita di Torino, 2025-2026).

## Architecture

The system is composed of four independent services:

| Service | Port | Stack |
|---|---|---|
| **Frontend** | 8080 | Node.js, Express, Handlebars, Bootstrap 5 |
| **Gateway Server** | 3000 | Node.js, Express, Axios |
| **Static Data Server** | 3002 | Java 11, Spring Boot 2.7.18, PostgreSQL 17 |
| **Dynamic Data Server** | 3001 | Node.js, Express, Mongoose, MongoDB 7 |

```
Browser  →  Frontend (:8080)  →  Gateway (:3000)  →  Static Data Server (:3002)  [PostgreSQL]
                                                  →  Dynamic Data Server (:3001)  [MongoDB]
```

All inter-service HTTP communication uses **Axios exclusively**.

## Prerequisites

- **Node.js** (v18+)
- **Java 11**
- **Docker & Docker Compose**
- **Python 3** with `pandas`, `seaborn`, `matplotlib`, `jupyter`

## Dataset

Download the MyAnimeList dataset CSV files and place them in `data/datasets/`. The following files are expected:

`characters.csv`, `character_anime_works.csv`, `character_nicknames.csv`, `details.csv`, `favs.csv`, `person_alternate_names.csv`, `person_anime_works.csv`, `person_details.csv`, `person_voice_works.csv`, `profiles.csv`, `ratings.csv`, `recommendations.csv`, `stats.csv`

## How to Run

### 1. Start the databases

```bash
docker-compose up -d
```

This starts PostgreSQL 17 (port 5432) and MongoDB 7 (port 27017).

### 2. Import data

```bash
cd solution/data-import
npm install
node import-postgres.js
node import-mongodb.js
```

Note: `ratings.csv` (~124M rows) takes a while to import.

### 3. Start the Static Data Server

```bash
cd solution/static-data-server
./gradlew bootRun
```

Runs on http://localhost:3002. Swagger docs at http://localhost:3002/swagger-ui/index.html.

### 4. Start the Dynamic Data Server

```bash
cd solution/dynamic-data-server
npm install
npm start
```

Runs on http://localhost:3001. Swagger docs at http://localhost:3001/api-docs.

### 5. Start the Gateway Server

```bash
cd solution/gateway-server
npm install
npm start
```

Runs on http://localhost:3000. Swagger docs at http://localhost:3000/api-docs.

### 6. Start the Frontend

```bash
cd solution/frontend
npm install
npm start
```

Open http://localhost:8080 in your browser.

## Data Analysis (Part 2 — IUM)

Two Jupyter Notebooks in `solution/notebooks/` perform data analysis using Pandas and Seaborn:

- **analysis_exploration.ipynb** — Exploratory data analysis: dataset overview, type/score distributions, top-rated anime, production trends, genre/studio analysis, user profiles, rating patterns, character favorites, correlation heatmap.
- **analysis_advanced.ipynb** — Advanced analytics: seasonal trends, episode count vs score, source material comparison, user engagement, recommendation network, vote distributions, favorites analysis, demographics, summary dashboard.

To run:

```bash
cd solution/notebooks
jupyter notebook
```

## API Documentation (Swagger)

| Server | URL |
|---|---|
| Gateway | http://localhost:3000/api-docs |
| Dynamic Data | http://localhost:3001/api-docs |
| Static Data | http://localhost:3002/swagger-ui/index.html |

## Project Structure

```
.
├── docker-compose.yml              # PostgreSQL + MongoDB
├── data/datasets/                  # CSV source files (not tracked)
├── solution/
│   ├── frontend/                   # Express + Handlebars frontend
│   ├── gateway-server/             # API gateway
│   ├── static-data-server/         # Spring Boot + PostgreSQL
│   ├── dynamic-data-server/        # Express + MongoDB
│   ├── data-import/                # CSV import scripts
│   └── notebooks/                  # Jupyter analysis notebooks
└── report/                         # Project report
```
