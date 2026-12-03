import pg from 'pg';
const pool = globalThis.nuzPool || new pg.Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== 'production')
    globalThis.nuzPool = pool;
export const q = async (sql, args = []) => (await pool.query(sql, args)).rows;
export async function tx(fn) {
    const c = await pool.connect();
    try {
        await c.query('BEGIN');
        const result = await fn(async (s, a = []) => (await c.query(s, a)).rows);
        await c.query('COMMIT');
        return result;
    }
    catch (e) {
        await c.query('ROLLBACK');
        throw e;
    }
    finally {
        c.release();
    }
}
