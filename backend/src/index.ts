import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import levelRoutes from './routes/levels';
import progressRoutes from './routes/progress';

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/egg-draw-game';

app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/levels', levelRoutes);
app.use('/api/progress', progressRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '服务器运行正常',
    timestamp: new Date().toISOString()
  });
});

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB 连接成功');
  })
  .catch((error) => {
    console.error('❌ MongoDB 连接失败:', error);
    process.exit(1);
  });

const db = mongoose.connection;

db.on('error', (error) => {
  console.error('MongoDB 错误:', error);
});

db.on('disconnected', () => {
  console.log('MongoDB 连接断开');
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📊 API 端点: http://localhost:${PORT}/api`);
  console.log(`🎮 关卡 API: http://localhost:${PORT}/api/levels`);
  console.log(`📈 进度 API: http://localhost:${PORT}/api/progress`);
});

process.on('SIGINT', async () => {
  console.log('\n正在关闭服务器...');
  await mongoose.connection.close();
  console.log('MongoDB 连接已关闭');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n正在关闭服务器...');
  await mongoose.connection.close();
  console.log('MongoDB 连接已关闭');
  process.exit(0);
});
