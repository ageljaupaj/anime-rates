# Anime Data Aggregation Service — Project Report

**Course:** TWEB + IUM, Universita di Torino, 2025-2026

---

## 1. Project Overview

The project is a web-based anime data aggregation service built on a microservices architecture. It provides browsing, searching, and exploration of anime, characters, and people data sourced from MyAnimeList datasets. The system is split into two parts: a web application (TWEB) and data analysis notebooks (IUM).

## 2. Architecture (Part 1 — TWEB)

The system consists of four independently running services:

```
[Browser]  -->  [Frontend :8080]  -->  [Gateway :3000]  --> [Static Data Server :3002]
                                                        --> [Dynamic Data Server :3001]
```

**Frontend Server (port 8080)** — Node.js/Express with express-handlebars for server-side rendering. Serves HTML pages styled with Bootstrap 5. Communicates exclusively with the Gateway Server via Axios. Includes an image proxy endpoint to load images from external CDNs.

**Gateway Server (port 3000)** — Node.js/Express acting as the single entry point for API calls. Routes requests to the appropriate backend server using Axios. Handles error forwarding and response normalization (e.g., unwrapping Spring Boot `Page` objects). Exposes Swagger documentation at `/api-docs`.

**Static Data Server (port 3002)** — Java Spring Boot 2.7.18 with Spring Data JPA, backed by PostgreSQL 17. Stores anime details, characters, and person data in 8 relational tables. Provides paginated REST endpoints with search capabilities. Exposes Swagger documentation via springdoc-openapi.

**Dynamic Data Server (port 3001)** — Node.js/Express with Mongoose, backed by MongoDB 7. Stores user-generated content: profiles, favorites, ratings, recommendations, and stats across 5 collections. Exposes Swagger documentation at `/api-docs`.

### 2.1 Database Infrastructure

Both databases run via Docker Compose:

- **PostgreSQL 17** (port 5432) — database `anime_static`, 8 tables: `details`, `character`, `character_anime_work`, `character_nickname`, `person_details`, `person_alternate_name`, `person_anime_work`, `person_voice_work`.
- **MongoDB 7** (port 27017) — database `anime_dynamic`, 5 collections: `profiles`, `favs`, `ratings`, `recommendations`, `stats`.

### 2.2 Data Import

Two Node.js scripts import CSV datasets into the databases:

- `import-postgres.js` — streams each CSV file, batches rows (2000 per batch), and inserts into PostgreSQL with `ON CONFLICT DO NOTHING` for idempotent imports. Creates tables with full schema definitions.
- `import-mongodb.js` — streams CSV files with batches of 10,000 documents, uses `insertMany`, and creates indexes on the `ratings` collection (`username`, `anime_id`) after import.

The 13 CSV source files include the large `ratings.csv` (~124 million rows, ~4.3 GB).

### 2.3 Key Features

- **Home page** — displays top-rated anime with cover images, scores, and metadata.
- **Search** — unified search across anime, characters, and people with paginated results.
- **Detail pages** — anime details (synopsis, genres, studios, score), character profiles (anime appearances, nicknames), and person profiles (voice roles, anime works).
- **User profiles** — viewing user statistics and favorites from the dynamic data store.
- **Responsive design** — Bootstrap 5 grid system, mobile-friendly layout.
- **Image proxy** — server-side proxy to load images from MAL CDN, setting the appropriate `Referer` header.

### 2.4 API Documentation

All three backend servers expose interactive Swagger UI documentation:

| Server | Swagger URL |
|---|---|
| Gateway | `http://localhost:3000/api-docs` |
| Dynamic Data | `http://localhost:3001/api-docs` |
| Static Data | `http://localhost:3002/swagger-ui/index.html` |

### 2.5 Technologies & Libraries

| Component | Stack |
|---|---|
| Frontend | Express 5, express-handlebars 9, Axios, Bootstrap 5 (CDN) |
| Gateway | Express 5, Axios, swagger-jsdoc, swagger-ui-express |
| Static Data | Spring Boot 2.7.18, Java 11, Spring Data JPA, PostgreSQL driver, springdoc-openapi 1.7.0 |
| Dynamic Data | Express 5, Mongoose 9, swagger-jsdoc, swagger-ui-express |
| Data Import | Node.js, pg (PostgreSQL client), mongodb (native driver), csv-parser |
| Infrastructure | Docker Compose (PostgreSQL 17, MongoDB 7) |

No unauthorized third-party libraries are used. All inter-service communication uses Axios exclusively.

## 3. Data Analysis (Part 2 — IUM)

Two Jupyter Notebooks perform data analysis using Pandas and Seaborn on the same CSV datasets.

### 3.1 Exploratory Data Analysis (`analysis_exploration.ipynb`)

Covers 12 analysis sections:

1. **Dataset Overview** — shape, columns, data types, missing values for each dataset.
2. **Anime Type Distribution** — bar chart of TV, Movie, OVA, ONA, Special, Music.
3. **Score Distribution** — histogram of anime scores with density curve.
4. **Top 20 Highest Rated** — horizontal bar chart of best-rated anime.
5. **Production Over Years** — line chart of anime produced per year.
6. **Genre Analysis** — frequency of genres across all anime.
7. **Studio Analysis** — most prolific studios by anime count.
8. **User Profile Analysis** — distributions of watching, completed, dropped counts.
9. **Rating Patterns** — distribution of user scores and watch statuses.
10. **Most Favorited Characters** — top characters by favorite count.
11. **Correlation Analysis** — heatmap of numeric feature correlations.
12. **Summary** — key findings from the exploratory analysis.

### 3.2 Advanced Analytics (`analysis_advanced.ipynb`)

Covers 10 analysis sections:

1. **Seasonal Trends** — anime count and average score by season.
2. **Episode Count vs Score** — scatter plot examining the relationship.
3. **Source Material Analysis** — comparison of scores by source (manga, light novel, original, etc.).
4. **User Engagement Metrics** — members vs. score, favorites vs. popularity.
5. **Recommendation Network** — analysis of the recommendation graph structure.
6. **Score Vote Distribution** — distribution of how many users scored each anime.
7. **Favorites Analysis** — patterns in user favorites across anime types.
8. **Demographics & Rating** — how demographic tags relate to scores.
9. **Summary Statistics Dashboard** — consolidated visual summary.
10. **Conclusion** — overall findings and insights.

Both notebooks use `sns.set_theme(style='darkgrid')` for consistent styling and load data from `../../data/datasets/`.

## 4. How to Run

1. Start databases: `docker-compose up -d`
2. Import data: `cd solution/data-import && npm install && node import-postgres.js && node import-mongodb.js`
3. Start Static Data Server: `cd solution/static-data-server && ./gradlew bootRun`
4. Start Dynamic Data Server: `cd solution/dynamic-data-server && npm install && npm start`
5. Start Gateway Server: `cd solution/gateway-server && npm install && npm start`
6. Start Frontend: `cd solution/frontend && npm install && npm start`
7. Open `http://localhost:8080`

For notebooks: `cd solution/notebooks && jupyter notebook`

## 5. Project Structure

```
project/
├── docker-compose.yml
├── data/datasets/               # 13 CSV source files
├── solution/
│   ├── frontend/                # Express + Handlebars (port 8080)
│   ├── gateway-server/          # Express API gateway (port 3000)
│   ├── static-data-server/      # Spring Boot + PostgreSQL (port 3002)
│   ├── dynamic-data-server/     # Express + MongoDB (port 3001)
│   ├── data-import/             # CSV import scripts
│   └── notebooks/               # Jupyter analysis notebooks
└── report/                      # This report
```
