import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Hosted MySQL (TiDB Cloud, Aiven, Railway...) needs TLS. Set DB_SSL=true there.
const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';

// Serverless functions each open their own connections, so keep the pool small there.
const poolOptions = {
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_LIMIT || (process.env.VERCEL ? 3 : 10)),
  connectTimeout: 15000,
  namedPlaceholders: true,
  ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {})
};

export const pool = process.env.DATABASE_URL
  ? mysql.createPool({ uri: process.env.DATABASE_URL, ...poolOptions })
  : mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'queless_db',
      ...poolOptions
    });

export async function testDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
}
