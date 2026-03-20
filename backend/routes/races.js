import { Router } from 'express';
import { getPool } from '../db.js';

const router = Router();

/* GET toutes les races */
router.get('/', async (req, res) => {
    try {
        const pool = await getPool();
        const [rows] = await pool.query('SELECT * FROM Race ORDER BY nom');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* GET race par ID */
router.get('/:id', async (req, res) => {
    try {
        const pool = await getPool();
        const [rows] = await pool.query(
            'SELECT * FROM Race WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Race introuvable' });
        }

        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* CREATE race */
router.post('/', async (req, res) => {
    try {
        const { nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(
            `INSERT INTO Race (nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g)
             VALUES (?, ?, ?, ?)`,
            [nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g]
        );

        const [rows] = await pool.query(
            'SELECT * FROM Race WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* UPDATE race */
router.put('/:id', async (req, res) => {
    try {
        const { nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(
            `UPDATE Race 
             SET nom=?, prix_nourriture_g=?, prix_oeuf_unitaire=?, prix_vente_g=? 
             WHERE id=?`,
            [nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Race introuvable' });
        }

        const [rows] = await pool.query(
            'SELECT * FROM Race WHERE id=?',
            [req.params.id]
        );

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* DELETE race */
router.delete('/:id', async (req, res) => {
    try {
        const pool = await getPool();

        const [result] = await pool.query(
            'DELETE FROM Race WHERE id=?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Race introuvable' });
        }

        res.status(204).send();

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;