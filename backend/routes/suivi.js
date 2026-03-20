import { Router } from 'express';
import { getPool } from '../db.js';

const router = Router();

/* GET suivi (option filtre par lot) */
router.get('/', async (req, res) => {
    try {
        const { lot_id } = req.query;
        const pool = await getPool();

        let query = 'SELECT * FROM SuiviSemaine';
        let params = [];

        if (lot_id) {
            query += ' WHERE lot_id = ?';
            params.push(lot_id);
        }

        query += ' ORDER BY date_suivi DESC';

        const [rows] = await pool.query(query, params);

        res.json(rows);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* CREATE suivi */
router.post('/', async (req, res) => {

    try {

        const {
            lot_id,
            date_suivi,
            variation_poids,
            poids_nourriture,
            poids_par_jour,
            poids_nourriture_par_jour,
            poids_poulet_semaine
        } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(`
            INSERT INTO SuiviSemaine
            (lot_id, date_suivi, variation_poids, poids_nourriture,
             poids_par_jour, poids_nourriture_par_jour, poids_poulet_semaine)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            lot_id,
            date_suivi,
            variation_poids,
            poids_nourriture,
            poids_par_jour,
            poids_nourriture_par_jour,
            poids_poulet_semaine
        ]);

        const [rows] = await pool.query(
            'SELECT * FROM SuiviSemaine WHERE id=?',
            [result.insertId]
        );

        res.status(201).json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* UPDATE suivi */
router.put('/:id', async (req, res) => {

    try {

        const {
            lot_id,
            date_suivi,
            variation_poids,
            poids_nourriture,
            poids_par_jour,
            poids_nourriture_par_jour,
            poids_poulet_semaine
        } = req.body;

        const pool = await getPool();

        const [result] = await pool.query(`
            UPDATE SuiviSemaine
            SET lot_id=?, date_suivi=?, variation_poids=?,
                poids_nourriture=?, poids_par_jour=?,
                poids_nourriture_par_jour=?, poids_poulet_semaine=?
            WHERE id=?
        `, [
            lot_id,
            date_suivi,
            variation_poids,
            poids_nourriture,
            poids_par_jour,
            poids_nourriture_par_jour,
            poids_poulet_semaine,
            req.params.id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Suivi introuvable' });
        }

        const [rows] = await pool.query(
            'SELECT * FROM SuiviSemaine WHERE id=?',
            [req.params.id]
        );

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* DELETE suivi */
router.delete('/:id', async (req, res) => {

    try {

        const pool = await getPool();

        const [result] = await pool.query(
            'DELETE FROM SuiviSemaine WHERE id=?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Suivi introuvable' });
        }

        res.status(204).send();

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;