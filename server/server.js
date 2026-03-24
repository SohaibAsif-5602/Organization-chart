import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import membersRoutes from './routes/members.js';
import authRoutes from './routes/auth.js';
import metadataRoutes from './routes/metadata.js';
import { connectDB } from './config/db.js';
import { getAllMembers } from './controllers/membersController.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

connectDB();

app.get('/', getAllMembers);
app.use('/api/auth', authRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/metadata', metadataRoutes);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
