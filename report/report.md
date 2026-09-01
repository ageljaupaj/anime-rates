# Anime Data Aggregation Service - Project Report

## Introduction
This report outlines my solution for the TWEB 2025-2026 assignment. I built a system to help fans and journalists explore and analyze anime data. The project includes a Handlebars frontend, an Express API gateway, a Java Spring Boot server for static data, and an Express server for dynamic data, backed by Postgres and MongoDB databases. I also used Jupyter Notebooks for data analysis.

## 1. The Server Architecture & Databases
### Solution: Design and Motivations
I split the data exactly as requested: static data (anime details, characters, people) goes into a PostgreSQL database because its structure doesn't change much and fits relational tables perfectly. The dynamic data (reviews, ratings, profiles) goes into MongoDB because it changes fast, and document-based NoSQL databases are great at handling that.

I used a Java Spring Boot server to manage the Postgres database, and an Express server to manage MongoDB. To route user requests, I built a fast Express "Gateway" server that just forwards Axios requests to the correct backend server. This way, the frontend only ever talks to one API.

### Issues
One major issue I had was importing the massive 4.3 GB `ratings.csv` file into MongoDB without crashing the computer out of memory. I solved this by using the `csv-parser` library to stream the file and insert documents in batches of 10,000, pausing the stream while it saves. I used AI to help me write the exact syntax for the stream pausing and resuming logic, because managing memory limits was a bit complex.

### Requirements
This setup perfectly complies with the requirement to have a central Express server and two backend servers (one Java, one Express) connecting to Mongo and Postgres.

### Limitations
A limitation is that the Gateway server currently trusts the backend servers completely. If the Java server goes down, the Gateway just passes a 502 error to the frontend and the page breaks. In a real-world scenario, I could add a caching layer (like Redis) so the site still works even if a backend server briefly crashes.

## 2. The Web Interface (Frontend)
### Solution: Design and Motivations
For the frontend, I built a classic Node/Express server using `express-handlebars` to render HTML on the server. I used Bootstrap 5 for styling to make it responsive on mobile phones. The frontend server only talks to my Gateway API using `axios`, keeping it completely separated from the databases.

### Issues
A big challenge I ran into was fetching images from MyAnimeList. My browser kept getting "403 Forbidden" errors because the image host blocks hotlinking. I solved this by creating a simple image proxy route on my frontend server that downloads the image on the server side and sends it to the browser. AI helped me figure out that I needed to forge the `Referer` header in the Axios request to trick the CDN into giving me the images.

### Requirements
This strictly meets the requirement to use an HTML+Javascript+CSS+Bootstrap+Handlebars page. I did not use React or any banned frameworks.

### Limitations
Since I am using server-side rendering with Handlebars, every time the user clicks a link, the whole page reloads. A Single Page Application (SPA) would be smoother, but I stuck to Handlebars to strictly follow the assignment rules. 

## 3. Data Analytics (Jupyter Notebooks)
### Solution: Design and Motivations
I created two Jupyter notebooks (`analysis_exploration.ipynb` and `analysis_advanced.ipynb`) to explore the CSV files using Pandas and Seaborn. I looked at things like the distribution of scores, the number of anime produced per year, and how different genres correlate with high ratings to help journalists find interesting stories.

### Issues
Joining the massive `ratings.csv` with the `details.csv` crashed my laptop due to RAM limits. I had to filter out low-rated or rarely-rated anime first before doing the data merges for the advanced graphs.

### Requirements
This fulfills the requirement to make sense of the data and provide analytics for journalists.

### Limitations
The analysis is currently static. If the CSV files update in the future, someone has to manually re-run the notebooks to get the new graphs.

## Conclusions
Building this project taught me how to connect completely different technologies together. I learned that the hardest part isn't usually writing the database queries, but rather handling the network errors, data formatting, and CORS issues when multiple servers talk to each other.

## Division of Work
Since I worked on this project alone, I completed all parts of the solution myself, including the database imports, the Java and Express servers, the frontend UI, and the Python notebooks.

## Extra Information
No extra configuration is needed. To run the project on a standard computer:
1. Run `docker-compose up -d` to start the databases.
2. In `solution/data-import/`, run `npm install`, then `node import-postgres.js` and `node import-mongodb.js`.
3. Start the Java server: in `solution/static-data-server/`, run `./gradlew bootRun`.
4. Start the Dynamic server: in `solution/dynamic-data-server/`, run `npm install` and `npm start`.
5. Start the Gateway: in `solution/gateway-server/`, run `npm install` and `npm start`.
6. Start the Frontend: in `solution/frontend/`, run `npm install` and `npm start`.
7. Open `http://localhost:8080` in your browser.

## Bibliography
1. Express documentation: https://expressjs.com/
2. Spring Boot documentation: https://spring.io/projects/spring-boot
3. I used Generative AI (ChatGPT/Claude) for troubleshooting the MongoDB batch import stream limits in Node.js, and for writing the Axios image proxy to bypass the 403 Forbidden image errors from MyAnimeList.
