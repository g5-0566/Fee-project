// Loads database/schema.sql and database/seed.sql into the database named in the
// environment (DB_* variables or DATABASE_URL). Works with any hosted MySQL, with no
// mysql command-line client needed.   Usage: npm run db:setup  [-- --no-seed]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../database');
const skipSeed = process.argv.includes('--no-seed');

/** Splits a .sql file into statements, honouring the client-side DELIMITER command. */
export function splitSql(sql) {
  const statements = [];
  let delimiter = ';';
  let buffer = '';
  for (const line of sql.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^DELIMITER\s+/i.test(trimmed)) {
      delimiter = trimmed.split(/\s+/)[1];
      continue;
    }
    if (!buffer && (trimmed === '' || trimmed.startsWith('--'))) continue;
    buffer += `${line}\n`;
    if (trimmed.endsWith(delimiter)) {
      const stmt = buffer.trim().slice(0, -delimiter.length).trim();
      if (stmt) statements.push(stmt);
      buffer = '';
    }
  }
  if (buffer.trim()) statements.push(buffer.trim());
  return statements;
}

async function run() {
  const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
  const options = useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {};
  const connection = process.env.DATABASE_URL
    ? await mysql.createConnection({ uri: process.env.DATABASE_URL, ...options })
    : await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'queless_db',
        ...options
      });

  const files = skipSeed ? ['schema.sql'] : ['schema.sql', 'seed.sql'];
  for (const file of files) {
    let sql = fs.readFileSync(path.join(dir, file), 'utf8');
    // The target database comes from the connection, so drop the local-only lines.
    sql = sql.replace(/^\s*CREATE DATABASE[^;]*;\s*$/gim, '').replace(/^\s*USE\s+[^;]*;\s*$/gim, '');
    const statements = splitSql(sql);
    for (const statement of statements) await connection.query(statement);
    console.log(`Loaded ${file} (${statements.length} statements)`);
  }
  await connection.end();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run().catch((error) => {
    console.error('Database setup failed:', error.message);
    process.exit(1);
  });
}
