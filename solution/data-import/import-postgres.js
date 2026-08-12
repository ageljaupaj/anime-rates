'use strict';

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const csv = require('csv-parser');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data', 'datasets');

const PG_CONFIG = {
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'postgres',
  database: 'anime_static',
};

const BATCH_SIZE = 2000;
const PROGRESS_EVERY = 10000;

// helper to clean up empty strings from the csv.
// turns empty or missing values into proper nulls so the database doesn't complain.
function toText(v) {
  // if (!v) return null; // doesn't work for empty strings sometimes
  if (v === undefined || v === null || v === '') return null;
  return v;
}

// safely parses integers and floats. returns null instead of NaN if the data is garbage.
function toInt(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
}

function toFloat(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = parseFloat(v);
  return Number.isNaN(n) ? null : n;
}

function q(id) {
  return `"${id}"`;
}

// main workhorse function. reads a csv file chunk by chunk and inserts the data into postgres.
function importTable(client, cfg) {
  const { file, table, insertColumns, mapRow, primaryKey } = cfg;
  const filePath = path.join(DATA_DIR, file);

  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      console.warn(`  [skip] ${file} not found at ${filePath}`);
      return resolve({ table, rows: 0, skipped: true });
    }

    console.log(`\n=== Importing ${q(table)} from ${file} ===`);

    const colList = insertColumns.map(q).join(', ');
    let batch = [];
    let rowCount = 0;
    let insertingPromise = Promise.resolve();

    const stream = fs.createReadStream(filePath, { encoding: 'utf8' }).pipe(csv());

    // flushes the current batch of rows to the database using parameterized queries to prevent sql injection.
    async function flushBatch(rows) {
      if (rows.length === 0) return;
      const values = [];
      const tuples = [];
      let paramIdx = 1;
      for (const row of rows) {
        const placeholders = row.map(() => `$${paramIdx++}`);
        tuples.push(`(${placeholders.join(', ')})`);
        values.push(...row);
      }
      const conflict = primaryKey ? ` ON CONFLICT (${q(primaryKey)}) DO NOTHING` : '';
      const sql = `INSERT INTO ${q(table)} (${colList}) VALUES ${tuples.join(', ')}${conflict}`;
      await client.query(sql, values);
    }

    // processes each row as it comes in from the csv. 
    // groups them into batches and pauses the stream while inserting to avoid overloading memory.
    stream.on('data', (row) => {
      let mapped;
      try {
        mapped = mapRow(row);
      } catch (err) {
        console.error(`  [error] failed to map row in ${file}:`, err.message, row);
        return;
      }
      if (primaryKey && mapped[insertColumns.indexOf(primaryKey)] == null) return;
      batch.push(mapped);
      rowCount++;

      if (batch.length >= BATCH_SIZE) {
        const toInsert = batch;
        batch = [];
        stream.pause();
        insertingPromise = insertingPromise
          .then(() => flushBatch(toInsert))
          .catch((err) => {
            console.error(`  [warn] batch insert error (skipping batch): ${err.message}`);
          })
          .then(() => {
            if (rowCount % PROGRESS_EVERY < BATCH_SIZE) {
              // console.log(`processed ${rowCount} rows...`);
              console.log(`  ...${rowCount} rows processed`);
            }
            stream.resume();
          });
      }
    });

    stream.on('end', () => {
      insertingPromise
        .then(() => flushBatch(batch))
        .then(() => {
          console.log(`  Done: ${rowCount} rows imported into ${q(table)}.`);
          resolve({ table, rows: rowCount, skipped: false });
        })
        .catch(reject);
    });

    stream.on('error', (err) => reject(err));
  });
}

const TABLES = [
  {
    table: 'character',
    file: 'characters.csv',
    primaryKey: 'character_mal_id',
    createSql: `
      CREATE TABLE "character" (
        character_mal_id BIGINT PRIMARY KEY,
        url TEXT,
        name TEXT,
        name_kanji TEXT,
        image TEXT,
        favorites INT,
        about TEXT
      )`,
    insertColumns: ['character_mal_id', 'url', 'name', 'name_kanji', 'image', 'favorites', 'about'],
    mapRow: (r) => [
      toInt(r.character_mal_id),
      toText(r.url),
      toText(r.name),
      toText(r.name_kanji),
      toText(r.image),
      toInt(r.favorites),
      toText(r.about),
    ],
  },
  {
    table: 'character_anime_work',
    file: 'character_anime_works.csv',
    createSql: `
      CREATE TABLE character_anime_work (
        id SERIAL PRIMARY KEY,
        anime_mal_id INT,
        character_mal_id INT,
        character_name TEXT,
        role TEXT
      )`,
    insertColumns: ['anime_mal_id', 'character_mal_id', 'character_name', 'role'],
    mapRow: (r) => [
      toInt(r.anime_mal_id),
      toInt(r.character_mal_id),
      toText(r.character_name),
      toText(r.role),
    ],
  },
  {
    table: 'character_nickname',
    file: 'character_nicknames.csv',
    createSql: `
      CREATE TABLE character_nickname (
        id SERIAL PRIMARY KEY,
        character_mal_id INT,
        nickname TEXT
      )`,
    insertColumns: ['character_mal_id', 'nickname'],
    mapRow: (r) => [toInt(r.character_mal_id), toText(r.nickname)],
  },
  {
    table: 'details',
    file: 'details.csv',
    primaryKey: 'mal_id',
    createSql: `
      CREATE TABLE details (
        mal_id INT PRIMARY KEY,
        title TEXT,
        title_japanese TEXT,
        url TEXT,
        image_url TEXT,
        type TEXT,
        status TEXT,
        score DOUBLE PRECISION,
        scored_by INT,
        start_date TEXT,
        end_date TEXT,
        synopsis TEXT,
        rank INT,
        popularity INT,
        members INT,
        favorites INT,
        genres TEXT,
        studios TEXT,
        themes TEXT,
        demographics TEXT,
        source TEXT,
        rating TEXT,
        episodes INT,
        season TEXT,
        year INT,
        producers TEXT,
        explicit_genres TEXT,
        licensors TEXT,
        streaming TEXT
      )`,
    insertColumns: [
      'mal_id', 'title', 'title_japanese', 'url', 'image_url', 'type', 'status',
      'score', 'scored_by', 'start_date', 'end_date', 'synopsis', 'rank',
      'popularity', 'members', 'favorites', 'genres', 'studios', 'themes',
      'demographics', 'source', 'rating', 'episodes', 'season', 'year',
      'producers', 'explicit_genres', 'licensors', 'streaming',
    ],
    mapRow: (r) => [
      toInt(r.mal_id),
      toText(r.title),
      toText(r.title_japanese),
      toText(r.url),
      toText(r.image_url),
      toText(r.type),
      toText(r.status),
      toFloat(r.score),
      toInt(r.scored_by),
      toText(r.start_date),
      toText(r.end_date),
      toText(r.synopsis),
      toInt(r.rank),
      toInt(r.popularity),
      toInt(r.members),
      toInt(r.favorites),
      toText(r.genres),
      toText(r.studios),
      toText(r.themes),
      toText(r.demographics),
      toText(r.source),
      toText(r.rating),
      toInt(r.episodes),
      toText(r.season),
      toInt(r.year),
      toText(r.producers),
      toText(r.explicit_genres),
      toText(r.licensors),
      toText(r.streaming),
    ],
  },
  {
    table: 'person_alternate_name',
    file: 'person_alternate_names.csv',
    createSql: `
      CREATE TABLE person_alternate_name (
        id SERIAL PRIMARY KEY,
        person_mal_id INT,
        alt_name TEXT
      )`,
    insertColumns: ['person_mal_id', 'alt_name'],
    mapRow: (r) => [toInt(r.person_mal_id), toText(r.alt_name)],
  },
  {
    table: 'person_anime_work',
    file: 'person_anime_works.csv',
    createSql: `
      CREATE TABLE person_anime_work (
        id SERIAL PRIMARY KEY,
        person_mal_id INT,
        position TEXT,
        anime_mal_id INT
      )`,
    insertColumns: ['person_mal_id', 'position', 'anime_mal_id'],
    mapRow: (r) => [toInt(r.person_mal_id), toText(r.position), toInt(r.anime_mal_id)],
  },
  {
    table: 'person_details',
    file: 'person_details.csv',
    primaryKey: 'person_mal_id',
    createSql: `
      CREATE TABLE person_details (
        person_mal_id INT PRIMARY KEY,
        url TEXT,
        website_url TEXT,
        image_url TEXT,
        name TEXT,
        given_name TEXT,
        family_name TEXT,
        birthday TEXT,
        favorites INT,
        relevant_location TEXT
      )`,
    insertColumns: [
      'person_mal_id', 'url', 'website_url', 'image_url', 'name',
      'given_name', 'family_name', 'birthday', 'favorites', 'relevant_location',
    ],
    mapRow: (r) => [
      toInt(r.person_mal_id),
      toText(r.url),
      toText(r.website_url),
      toText(r.image_url),
      toText(r.name),
      toText(r.given_name),
      toText(r.family_name),
      toText(r.birthday),
      toInt(r.favorites),
      toText(r.relevant_location),
    ],
  },
  {
    table: 'person_voice_work',
    file: 'person_voice_works.csv',
    createSql: `
      CREATE TABLE person_voice_work (
        id SERIAL PRIMARY KEY,
        person_mal_id INT,
        role TEXT,
        anime_mal_id INT,
        character_mal_id INT,
        language TEXT
      )`,
    insertColumns: ['person_mal_id', 'role', 'anime_mal_id', 'character_mal_id', 'language'],
    mapRow: (r) => [
      toInt(r.person_mal_id),
      toText(r.role),
      toInt(r.anime_mal_id),
      toInt(r.character_mal_id),
      toText(r.language),
    ],
  },
];

async function main() {
  const client = new Client(PG_CONFIG);
  console.log(`Connecting to PostgreSQL database "${PG_CONFIG.database}" @ ${PG_CONFIG.host}:${PG_CONFIG.port} ...`);
  await client.connect();
  console.log('Connected.');

  const startedAt = Date.now();
  const summary = [];

  try {
    for (const tableCfg of TABLES) {
      console.log(`\nDropping and recreating table ${q(tableCfg.table)} ...`);
      await client.query(`DROP TABLE IF EXISTS ${q(tableCfg.table)} CASCADE`);
      await client.query(tableCfg.createSql);

      const result = await importTable(client, tableCfg);
      summary.push(result);
    }

    console.log('\n=== Import summary ===');
    for (const s of summary) {
      console.log(`  ${s.table}: ${s.skipped ? 'SKIPPED (file not found)' : s.rows + ' rows'}`);
    }
    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    console.log(`\nAll done in ${elapsedSec}s.`);
  } catch (err) {
    console.error('\nImport failed:', err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();
