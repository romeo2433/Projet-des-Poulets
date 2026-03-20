import { Router } from 'express';
import { getPool } from '../db.js';

const router = Router();

/* GET tous les lots */
router.get('/', async (req, res) => {
    try {
        const pool = await getPool();

        const [rows] = await pool.query(`
            SELECT l.*, r.nom AS race_nom
            FROM Lot l
            JOIN Race r ON r.id = l.race_id
            ORDER BY l.date_acquisition DESC
        `);

        res.json(rows);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* GET lot par id */
router.get('/:id', async (req, res) => {
    try {
        const pool = await getPool();

        const [rows] = await pool.query(`
            SELECT l.*, r.nom AS race_nom
            FROM Lot l
            JOIN Race r ON r.id = l.race_id
            WHERE l.id = ?
        `, [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Lot introuvable' });
        }

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* CREATE lot */
router.post('/', async (req, res) => {
    try {

        const { race_id, nombre_poulets, date_acquisition, provenance, prix_achat } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(`
            INSERT INTO Lot (race_id, nombre_poulets, date_acquisition, provenance, prix_achat)
            VALUES (?, ?, ?, ?, ?)
        `, [race_id, nombre_poulets, date_acquisition, provenance, prix_achat ?? 0]);

        const [rows] = await pool.query(
            'SELECT * FROM Lot WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* UPDATE lot */
router.put('/:id', async (req, res) => {

    try {

        const { race_id, nombre_poulets, date_acquisition, provenance, prix_achat } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(`
            UPDATE Lot
            SET race_id=?, nombre_poulets=?, date_acquisition=?, provenance=?, prix_achat=?
            WHERE id=?
        `, [race_id, nombre_poulets, date_acquisition, provenance, prix_achat ?? 0, req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Lot introuvable' });
        }

        const [rows] = await pool.query(
            'SELECT * FROM Lot WHERE id=?',
            [req.params.id]
        );

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* DELETE lot */
router.delete('/:id', async (req, res) => {

    try {

        const pool = await getPool();

        const [result] = await pool.query(
            'DELETE FROM Lot WHERE id=?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Lot introuvable' });
        }

        res.status(204).send();

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;