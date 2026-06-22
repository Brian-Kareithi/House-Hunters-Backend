import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import propertyRoutes from './routes/properties';
import paymentRoutes from './routes/payments';
import uploaderRoutes from './routes/uploader';
import adminRoutes from './routes/admin';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'HouseHunters API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/uploader', uploaderRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`HouseHunters API running on http://localhost:${PORT}`);
});
