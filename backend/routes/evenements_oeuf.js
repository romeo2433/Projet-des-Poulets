import { Router } from 'express';
import { getPool } from '../db.js';

const router = Router();

/* GET événements (option filtre par lot) */
router.get('/', async (req, res) => {
    try {
        const { lot_id } = req.query;
        const pool = await getPool();

        let query = 'SELECT * FROM EvenementOeuf';
        let params = [];

        if (lot_id) {
            query += ' WHERE lot_id = ?';
            params.push(lot_id);
        }

        query += ' ORDER BY date_evenement DESC';

        const [rows] = await pool.query(query, params);

        res.json(rows);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* CREATE événement */
router.post('/', async (req, res) => {
    try {

        const { lot_id, date_evenement, nombre_eclos, nombre_perdus } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(`
            INSERT INTO EvenementOeuf (lot_id, date_evenement, nombre_eclos, nombre_perdus)
            VALUES (?, ?, ?, ?)
        `, [
            lot_id,
            date_evenement,
            nombre_eclos ?? 0,
            nombre_perdus ?? 0
        ]);

        const [rows] = await pool.query(
            'SELECT * FROM EvenementOeuf WHERE id=?',
            [result.insertId]
        );

        res.status(201).json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* UPDATE événement */
router.put('/:id', async (req, res) => {
    try {

        const { lot_id, date_evenement, nombre_eclos, nombre_perdus } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(`
            UPDATE EvenementOeuf
            SET lot_id=?, date_evenement=?, nombre_eclos=?, nombre_perdus=?
            WHERE id=?
        `, [
            lot_id,
            date_evenement,
            nombre_eclos ?? 0,
            nombre_perdus ?? 0,
            req.params.id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Événement introuvable' });
        }

        const [rows] = await pool.query(
            'SELECT * FROM EvenementOeuf WHERE id=?',
            [req.params.id]
        );

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* DELETE événement */
router.delete('/:id', async (req, res) => {
    try {

        const pool = await getPool();

        const [result] = await pool.query(
            'DELETE FROM EvenementOeuf WHERE id=?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Événement introuvable' });
        }

        res.status(204).send();

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;