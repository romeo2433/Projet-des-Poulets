--  Création de la base
CREATE DATABASE IF NOT EXISTS PouletDB;
USE PouletDB;

--  Table Race
CREATE TABLE IF NOT EXISTS Race (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prix_nourriture_g DECIMAL(10,4) NOT NULL,
    prix_oeuf_unitaire DECIMAL(10,2) NOT NULL,
    prix_vente_g DECIMAL(10,4) NOT NULL
);

-- Table Lot
CREATE TABLE IF NOT EXISTS Lot (
    id INT AUTO_INCREMENT PRIMARY KEY,
    race_id INT NOT NULL,
    nombre_poulets INT NOT NULL,
    date_acquisition DATE NOT NULL,
    provenance VARCHAR(200) NOT NULL,
    prix_achat DECIMAL(10,2) NOT NULL DEFAULT 0,
    FOREIGN KEY (race_id) REFERENCES Race(id)
);

--  Table SuiviSemaine
CREATE TABLE IF NOT EXISTS SuiviSemaine (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lot_id INT NOT NULL,
    date_suivi DATE NOT NULL,
    variation_poids DECIMAL(10,2) NOT NULL,
    poids_nourriture DECIMAL(10,2) NOT NULL,
    poids_par_jour DECIMAL(10,2) NOT NULL,
    poids_nourriture_par_jour DECIMAL(10,2) NOT NULL,
    poids_poulet_semaine DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (lot_id) REFERENCES Lot(id)
);

--  Table EvenementPoulet
CREATE TABLE IF NOT EXISTS EvenementPoulet (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lot_id INT NOT NULL,
    date_evenement DATE NOT NULL,
    nombre_oeufs INT NOT NULL DEFAULT 0,
    nombre_morts INT NOT NULL DEFAULT 0,
    FOREIGN KEY (lot_id) REFERENCES Lot(id)
);

--  Table EvenementOeuf
CREATE TABLE IF NOT EXISTS EvenementOeuf (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lot_id INT NOT NULL,
    date_evenement DATE NOT NULL,
    nombre_eclos INT NOT NULL DEFAULT 0,
    nombre_perdus INT NOT NULL DEFAULT 0,
    FOREIGN KEY (lot_id) REFERENCES Lot(id)
);

----------------------------------
--  Insertion des Races
INSERT INTO Race (id, nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g)
VALUES
(1, 'Poulet Local', 0.5, 300, 20),
(2, 'Poulet Fermier', 0.6, 350, 25);

--  Insertion des Lots
INSERT INTO Lot (id, race_id, nombre_poulets, date_acquisition, provenance, prix_achat)
VALUES
(1, 1, 100, '2026-02-01', 'Marché', 200000),
(2, 2, 50, '2026-02-10', 'Écloserie', 150000);

--  Insertion SuiviSemaine
INSERT INTO SuiviSemaine (lot_id, date_suivi, variation_poids, poids_nourriture, poids_par_jour, poids_nourriture_par_jour, poids_poulet_semaine)
VALUES
(1, '2026-02-07', 100, 5000, 14.3, 71.4, 1200),
(1, '2026-02-14', 150, 5200, 21.4, 74.3, 1350),
(2, '2026-02-17', 120, 2600, 24, 52, 1100);

--  Insertion EvenementPoulet
INSERT INTO EvenementPoulet (lot_id, date_evenement, nombre_oeufs, nombre_morts)
VALUES
(1, '2026-02-05', 40, 2),
(1, '2026-02-12', 50, 1),
(2, '2026-02-15', 30, 0);

-- 1 Insertion EvenementOeuf
INSERT INTO EvenementOeuf (lot_id, date_evenement, nombre_eclos, nombre_perdus)
VALUES
(1, '2026-02-10', 20, 5),
(1, '2026-02-15', 10, 0),
(2, '2026-02-18', 15, 2);


------------------------------------------------------------
ALTER TABLE Race 
ADD capacite_ponte INT NOT NULL;

INSERT INTO Race (id, nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g, capacite_ponte)
VALUES
(1, 'Poulet Local', 1, 300, 20, 40),
(2, 'Poulet Fermier', 1, 350, 25, 50);


INSERT INTO Race (id, nom, prix_nourriture_g, prix_oeuf_unitaire, prix_vente_g, capacite_ponte)
VALUES
(1, 'Poulet Local', 1, 300, 20, 40),
(2, 'Poulet Fermier', 1, 350, 25, 50);

INSERT INTO SuiviSemaine 
(lot_id, date_suivi, variation_poids, poids_nourriture, poids_par_jour, poids_nourriture_par_jour, poids_poulet_semaine)
VALUES
(5, '2026-03-07', 100, 5000, 14, 71, 1200),
(5, '2026-03-14', 150, 5200, 21, 74, 1350);


INSERT INTO EvenementPoulet (lot_id, date_evenement, nombre_oeufs, nombre_morts)
VALUES
(5, '2026-03-31', 100, 0);


INSERT INTO EvenementOeuf (lot_id, date_evenement, nombre_eclos, nombre_perdus)
VALUES
(5, '2026-04-30', 95, 5);




ALTER TABLE Lot 
ADD nombre_males INT DEFAULT 0,
ADD nombre_femelles INT DEFAULT 0;










SELECT
    l.id AS lot_id,
    r.nom AS race_nom,
    l.provenance,
    l.nombre_poulets AS total_poulets,
    
    -- Poulets vivants
    (l.nombre_poulets - IFNULL((SELECT SUM(nombre_morts)
                                FROM EvenementPoulet ep
                                WHERE ep.lot_id = l.id
                                  AND ep.date_evenement <= '2026-04-30'), 0)
    ) AS poulets_vivants,
    
    -- Total œufs pondus
    IFNULL((SELECT SUM(nombre_oeufs)
            FROM EvenementPoulet ep
            WHERE ep.lot_id = l.id
              AND ep.date_evenement <= '2026-04-30'), 0) AS total_oeufs,
    
    -- Coût nourriture
    IFNULL((SELECT SUM(ss.poids_nourriture_par_jour * 7 * r2.prix_nourriture_g)
            FROM SuiviSemaine ss
            JOIN Race r2 ON r2.id = l.race_id
            WHERE ss.lot_id = l.id
              AND ss.date_suivi <= '2026-04-30'), 0) AS cout_nourriture,
    
    -- Poids moyen
    IFNULL((SELECT ss.poids_poulet_semaine
            FROM SuiviSemaine ss
            WHERE ss.lot_id = l.id
              AND ss.date_suivi <= '2026-04-30'
            ORDER BY ss.date_suivi DESC
            LIMIT 1), 0) AS poids_moyen,
    
    -- Vente poulets
    ((l.nombre_poulets - IFNULL((SELECT SUM(nombre_morts)
                                 FROM EvenementPoulet ep
                                 WHERE ep.lot_id = l.id
                                   AND ep.date_evenement <= '2026-04-30'), 0)
      ) * 
      IFNULL((SELECT ss.poids_poulet_semaine
              FROM SuiviSemaine ss
              WHERE ss.lot_id = l.id
                AND ss.date_suivi <= '2026-04-30'
              ORDER BY ss.date_suivi DESC
              LIMIT 1), 0)
      * r.prix_vente_g
    ) AS vente_poulets,
    
    -- Vente œufs (ici on fait éclore donc pas vendu)
    0 AS vente_oeufs,
    
    -- Chiffre d'affaires total
    ((l.nombre_poulets - IFNULL((SELECT SUM(nombre_morts)
                                 FROM EvenementPoulet ep
                                 WHERE ep.lot_id = l.id
                                   AND ep.date_evenement <= '2026-04-30'), 0)
      * IFNULL((SELECT ss.poids_poulet_semaine
                FROM SuiviSemaine ss
                WHERE ss.lot_id = l.id
                  AND ss.date_suivi <= '2026-04-30'
                ORDER BY ss.date_suivi DESC
                LIMIT 1), 0) * r.prix_vente_g)
    +
    0
    ) AS chiffre_affaires,
    
    -- Bénéfice net
    ((l.nombre_poulets - IFNULL((SELECT SUM(nombre_morts)
                                 FROM EvenementPoulet ep
                                 WHERE ep.lot_id = l.id
                                   AND ep.date_evenement <= '2026-04-30'), 0)
      * IFNULL((SELECT ss.poids_poulet_semaine
                FROM SuiviSemaine ss
                WHERE ss.lot_id = l.id
                  AND ss.date_suivi <= '2026-04-30'
                ORDER BY ss.date_suivi DESC
                LIMIT 1), 0) * r.prix_vente_g)
    -
    l.prix_achat
    -
    IFNULL((SELECT SUM(ss.poids_nourriture_par_jour * 7 * r2.prix_nourriture_g)
            FROM SuiviSemaine ss
            JOIN Race r2 ON r2.id = l.race_id
            WHERE ss.lot_id = l.id
              AND ss.date_suivi <= '2026-04-30'), 0)
    ) AS benefice_net

FROM Lot l
JOIN Race r ON r.id = l.race_id;