import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { router as api } from './routes/api.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', api);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
