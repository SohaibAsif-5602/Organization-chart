import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.SQLITE_DB_PATH || path.join(dataDir, 'orgchart.db');
const db = new Database(dbPath);

export const connectDB = () => {
    try {
        db.pragma('foreign_keys = ON');
        db.exec(`
            CREATE TABLE IF NOT EXISTS members (
                id TEXT PRIMARY KEY,
                BPS INTEGER,
                memberName TEXT NOT NULL,
                designation TEXT,
                Branch TEXT,
                email TEXT,
                contactNumber TEXT,
                parentId TEXT,
                childrenIds TEXT DEFAULT '[]',
                imageLink TEXT,
                FOREIGN KEY (parentId) REFERENCES members(id)
            );
        `);

        const memberColumns = db.prepare("PRAGMA table_info(members)").all();
        const hasEmail = memberColumns.some((col) => col.name === 'email');
        const hasContactNumber = memberColumns.some((col) => col.name === 'contactNumber');

        if (!hasEmail) {
            db.exec('ALTER TABLE members ADD COLUMN email TEXT');
        }
        if (!hasContactNumber) {
            db.exec('ALTER TABLE members ADD COLUMN contactNumber TEXT');
        }
        db.exec(`
            CREATE TABLE IF NOT EXISTS bps_scales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                value INTEGER UNIQUE NOT NULL
            );
        `);
        db.exec(`
            CREATE TABLE IF NOT EXISTS branches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL
            );
        `);

        const existingBps = db.prepare('SELECT DISTINCT BPS as value FROM members WHERE BPS IS NOT NULL').all();
        const insertBpsStmt = db.prepare('INSERT OR IGNORE INTO bps_scales (value) VALUES (?)');
        existingBps.forEach((row) => insertBpsStmt.run(row.value));

        const existingBranches = db.prepare("SELECT DISTINCT Branch as name FROM members WHERE Branch IS NOT NULL AND TRIM(Branch) <> ''").all();
        const insertBranchStmt = db.prepare('INSERT OR IGNORE INTO branches (name) VALUES (?)');
        existingBranches.forEach((row) => insertBranchStmt.run(row.name));

        console.log(`Successfully connected to SQLite at ${dbPath}`);
    } catch (err) {
        console.error('Error connecting to SQLite database:', err.message);
        throw err;
    }
};

export { db };
