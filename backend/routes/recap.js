import { Router } from 'express';
import { getPool } from '../db.js';

const router = Router();

// GET /api/recap?date=YYYY-MM-DD
router.get('/', async (req, res) => {

    const { date } = req.query;

    if (!date) {
        return res.status(400).json({ error: 'Paramètre date requis' });
    }

    try {

        const pool = await getPool();

        const [rows] = await pool.query(`
            SELECT
                l.id AS lot_id,
                l.nombre_poulets,
                l.prix_achat,
                l.provenance,
                r.nom AS race_nom,
                r.prix_nourriture_g,
                r.prix_oeuf_unitaire,
                r.prix_vente_g,

                IFNULL((
                    SELECT SUM(ep.nombre_morts)
                    FROM EvenementPoulet ep
                    WHERE ep.lot_id = l.id AND ep.date_evenement <= ?
                ),0) AS total_morts,

                IFNULL((
                    SELECT SUM(ep.nombre_oeufs)
                    FROM EvenementPoulet ep
                    WHERE ep.lot_id = l.id AND ep.date_evenement <= ?
                ),0) AS total_oeufs,

                IFNULL((
                    SELECT SUM(ss.poids_nourriture_par_jour * 7 * r2.prix_nourriture_g)
                    FROM SuiviSemaine ss
                    JOIN Lot l2 ON l2.id = ss.lot_id
                    JOIN Race r2 ON r2.id = l2.race_id
                    WHERE ss.lot_id = l.id AND ss.date_suivi <= ?
                ),0) AS cout_nourriture,

                IFNULL((
                    SELECT ss.poids_poulet_semaine
                    FROM SuiviSemaine ss
                    WHERE ss.lot_id = l.id AND ss.date_suivi <= ?
                    ORDER BY ss.date_suivi DESC
                    LIMIT 1
                ),0) AS poids_moyen

            FROM Lot l
            JOIN Race r ON r.id = l.race_id
            ORDER BY l.date_acquisition DESC
        `, [date, date, date, date]);

        const lots = rows.map(row => {

            const poulets_vivants = row.nombre_poulets - row.total_morts;

            const vente_poulets =
                poulets_vivants * row.poids_moyen * row.prix_vente_g;

            const vente_oeufs =
                row.total_oeufs * row.prix_oeuf_unitaire;

            const benefice =
                vente_poulets +
                vente_oeufs -
                row.prix_achat -
                row.cout_nourriture;

            return {
                lot_id: row.lot_id,
                race_nom: row.race_nom,
                provenance: row.provenance,
                nombre_poulets: row.nombre_poulets,
                poulets_vivants,
                total_morts: row.total_morts,
                total_oeufs: row.total_oeufs,
                poids_moyen: row.poids_moyen,
                prix_achat: row.prix_achat,
                cout_nourriture: parseFloat(row.cout_nourriture).toFixed(2),
                vente_poulets: parseFloat(vente_poulets).toFixed(2),
                vente_oeufs: parseFloat(vente_oeufs).toFixed(2),
                chiffre_affaires: parseFloat(vente_poulets + vente_oeufs).toFixed(2),
                benefice: parseFloat(benefice).toFixed(2)
            };

        });

        res.json(lots);

    } catch (err) {

        res.status(500).json({ error: err.message });

    }

});

export default router;