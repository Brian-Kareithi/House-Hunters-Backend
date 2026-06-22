import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import propertyRoutes from './routes/properties';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'HouseHunters API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);

app.listen(PORT, () => {
  console.log(`HouseHunters API running on http://localhost:${PORT}`);
});
