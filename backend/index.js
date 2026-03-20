import express from 'express';
import cors from 'cors';

import racesRouter from './routes/races.js';
import lotsRouter from './routes/lots.js';
import suiviRouter from './routes/suivi.js';
import evenementsPouletRouter from './routes/evenements_poulet.js';
import evenementsOeufRouter from './routes/evenements_oeuf.js';
import recapRouter from './routes/recap.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/api/races', racesRouter);
app.use('/api/lots', lotsRouter);
app.use('/api/suivi', suiviRouter);
app.use('/api/evenements-poulet', evenementsPouletRouter);
app.use('/api/evenements-oeuf', evenementsOeufRouter);
app.use('/api/recap', recapRouter);

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
    console.log(`Backend démarré sur http://localhost:${PORT}`);
});
