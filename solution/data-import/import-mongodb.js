'use strict';

const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');
const csv = require('csv-parser');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data', 'datasets');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'anime_dynamic';

const BATCH_SIZE = 10000;
const PROGRESS_EVERY = 10000;

// helper to clean up empty strings from the csv.
// turns empty or missing values into proper nulls so they don't break the data model.
function toText(v) {
  if (v === undefined || v === null || v === '') return null;
  return v;
}

// safely parses numbers. returns null instead of a weird NaN if the csv data is corrupted.
function toNumber(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

// Prefers numeric parse but falls back to raw string for mixed-type columns
function toNumberOrText(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isNaN(n) ? v : n;
}

// main function for importing a collection. reads the csv file chunk by chunk.
function importCollection(db, cfg) {
  const { file, collection, mapRow, afterImport } = cfg;
  const filePath = path.join(DATA_DIR, file);

  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      console.warn(`  [skip] ${file} not found at ${filePath}`);
      return resolve({ collection, rows: 0, skipped: true });
    }

    console.log(`\n=== Importing "${collection}" from ${file} ===`);
    const col = db.collection(collection);

    let batch = [];
    let rowCount = 0;
    let insertingPromise = Promise.resolve();

    const stream = fs.createReadStream(filePath, { encoding: 'utf8' }).pipe(csv());

    // bulk inserts the current batch of documents into mongodb.
    async function flushBatch(docs) {
      if (docs.length === 0) return;
      await col.insertMany(docs, { ordered: false });
    }

    // processes each row as it streams in from the csv.
    // pauses the stream when the batch gets too large to prevent out-of-memory crashes.
    stream.on('data', (row) => {
      let doc;
      try {
        doc = mapRow(row);
      } catch (err) {
        console.error(`  [error] failed to map row in ${file}:`, err.message, row);
        return;
      }
      batch.push(doc);
      rowCount++;

      if (batch.length >= BATCH_SIZE) {
        const toInsert = batch;
        batch = [];
        stream.pause();
        insertingPromise = insertingPromise
          .then(() => flushBatch(toInsert))
          .then(() => {
            if (rowCount % PROGRESS_EVERY === 0) {
              console.log(`  ...${rowCount} rows processed`);
            }
            stream.resume();
          })
          .catch((err) => {
            stream.destroy(err);
          });
      }
    });

    stream.on('end', () => {
      insertingPromise
        .then(() => flushBatch(batch))
        .then(async () => {
          console.log(`  Done: ${rowCount} rows imported into "${collection}".`);
          if (afterImport) {
            console.log(`  Running post-import step (indexes) for "${collection}" ...`);
            await afterImport(col);
          }
          resolve({ collection, rows: rowCount, skipped: false });
        })
        .catch(reject);
    });

    stream.on('error', (err) => reject(err));
  });
}

const COLLECTIONS = [
  {
    collection: 'favs',
    file: 'favs.csv',
    mapRow: (r) => ({
      username: toText(r.username),
      fav_type: toText(r.fav_type),
      id: toNumber(r.id),
    }),
  },
  {
    collection: 'profiles',
    file: 'profiles.csv',
    mapRow: (r) => ({
      username: toText(r.username),
      gender: toText(r.gender),
      birthday: toText(r.birthday),
      location: toText(r.location),
      joined: toText(r.joined),
      watching: toNumber(r.watching),
      completed: toNumber(r.completed),
      on_hold: toNumber(r.on_hold),
      dropped: toNumber(r.dropped),
      plan_to_watch: toNumber(r.plan_to_watch),
    }),
  },
  {
    collection: 'ratings',
    file: 'ratings.csv',
    mapRow: (r) => ({
      username: toText(r.username),
      anime_id: toNumber(r.anime_id),
      status: toNumberOrText(r.status),
      score: toNumber(r.score),
      is_rewatching: toNumber(r.is_rewatching),
      num_watched_episodes: toNumber(r.num_watched_episodes),
    }),
    afterImport: async (col) => {
      await col.createIndex({ username: 1 });
      await col.createIndex({ anime_id: 1 });
    },
  },
  {
    collection: 'recommendations',
    file: 'recommendations.csv',
    mapRow: (r) => ({
      mal_id: toNumber(r.mal_id),
      recommendation_mal_id: toNumber(r.recommendation_mal_id),
    }),
  },
  {
    collection: 'stats',
    file: 'stats.csv',
    mapRow: (r) => {
      const doc = { mal_id: toNumber(r.mal_id) };
      for (const key of Object.keys(r)) {
        if (key === 'mal_id') continue;
        doc[key] = toNumber(r[key]);
      }
      return doc;
    },
  },
];

async function main() {
  console.log(`Connecting to MongoDB @ ${MONGO_URL} ...`);
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  console.log('Connected.');

  const db = client.db(DB_NAME);
  const startedAt = Date.now();
  const summary = [];

  try {
    for (const collCfg of COLLECTIONS) {
      console.log(`\nDropping collection "${collCfg.collection}" (if it exists) ...`);
      try {
        await db.collection(collCfg.collection).drop();
      } catch (err) {
        if (err.codeName !== 'NamespaceNotFound') throw err;
      }

      const result = await importCollection(db, collCfg);
      summary.push(result);
    }

    console.log('\n=== Import summary ===');
    for (const s of summary) {
      console.log(`  ${s.collection}: ${s.skipped ? 'SKIPPED (file not found)' : s.rows + ' rows'}`);
    }
    const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
    console.log(`\nAll done in ${elapsedSec}s.`);
  } catch (err) {
    console.error('\nImport failed:', err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
