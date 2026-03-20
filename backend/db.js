import mysql from 'mysql2/promise';

const config = {
    host: 'localhost',
    port: 3306,
    database: 'PouletDB',
    user: 'poulet_user',
    password: 'PouletPass123!'
};

let pool;

export async function getPool() {
    if (!pool) {
        pool = mysql.createPool(config);
    }
    return pool;
}

export { mysql };