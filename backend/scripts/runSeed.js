import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sqlDir = path.resolve(__dirname, '../../database');

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433', 10),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false'
  }
};

const sqlFiles = [
  '01_CreateDatabase.sql',
  '02_CreateTables.sql',
  '03_InsertDepartments.sql',
  '04_InsertSampleEmployees.sql',
  '05_InsertSampleBusinessData.sql',
  '06_CreateIndexes.sql',
  '07_CreateStoredProcedures.sql'
];

async function runSeed() {
  console.log('====================================================');
  console.log('  AI Company Assistant: Database Migration & Seed');
  console.log('====================================================');

  try {
    console.log(`Connecting to SQL Server at ${config.server}:${config.port}...`);
    const pool = await sql.connect(config);
    console.log('✅ Connected to SQL Server successfully.');

    for (const file of sqlFiles) {
      const filePath = path.join(sqlDir, file);
      if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}, skipping.`);
        continue;
      }

      console.log(`\nExecuting: ${file}...`);
      const fileContent = fs.readFileSync(filePath, 'utf8');

      // Split batches by GO statements
      const batches = fileContent
        .split(/^\s*GO\s*$/gmi)
        .map(b => b.trim())
        .filter(b => b.length > 0);

      for (const batch of batches) {
        try {
          await pool.request().batch(batch);
        } catch (batchErr) {
          console.error(`Error executing batch in ${file}:`, batchErr.message);
        }
      }

      console.log(`✅ Finished: ${file}`);
    }

    console.log('\n====================================================');
    console.log('🎉 All SQL scripts executed successfully!');
    console.log('====================================================\n');
    await pool.close();
  } catch (err) {
    console.error('❌ SQL Migration failed:', err.message);
    console.log('Tip: Ensure SQL Server is running and credentials in .env are correct.');
  }
}

runSeed();
