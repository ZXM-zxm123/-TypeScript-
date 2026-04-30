import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { UserProgressModel, UserProgressData } from '../models/UserProgress';

const router = Router();

router.get('/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    
    let progress = await UserProgressModel.findOne({ userId });
    
    if (!progress) {
      progress = new UserProgressModel({
        id: uuidv4(),
        userId,
        completedLevels: [],
        customLevels: []
      });
      await progress.save();
    }
    
    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('获取用户进度失败:', error);
    res.status(500).json({
      success: false,
      error: '获取用户进度失败'
    });
  }
});

router.post('/:userId/complete/:levelId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, levelId } = req.params;
    
    let progress = await UserProgressModel.findOne({ userId });
    
    if (!progress) {
      progress = new UserProgressModel({
        id: uuidv4(),
        userId,
        completedLevels: [],
        customLevels: []
      });
    }
    
    if (!progress.completedLevels.includes(levelId)) {
      progress.completedLevels.push(levelId);
    }
    
    await progress.save();
    
    res.json({
      success: true,
      data: progress,
      message: '进度已保存'
    });
  } catch (error) {
    console.error('保存通关进度失败:', error);
    res.status(500).json({
      success: false,
      error: '保存通关进度失败'
    });
  }
});

router.put('/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { completedLevels, customLevels } = req.body;
    
    const updateData: Partial<UserProgressData> = {};
    
    if (completedLevels) updateData.completedLevels = completedLevels as string[];
    if (customLevels) updateData.customLevels = customLevels as string[];
    
    const progress = await UserProgressModel.findOneAndUpdate(
      { userId },
      { $set: updateData },
      { new: true, upsert: true }
    );
    
    res.json({
      success: true,
      data: progress,
      message: '进度已更新'
    });
  } catch (error) {
    console.error('更新用户进度失败:', error);
    res.status(500).json({
      success: false,
      error: '更新用户进度失败'
    });
  }
});

router.delete('/:userId/complete/:levelId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, levelId } = req.params;
    
    const progress = await UserProgressModel.findOne({ userId });
    
    if (!progress) {
      res.status(404).json({
        success: false,
        error: '用户进度不存在'
      });
      return;
    }
    
    progress.completedLevels = progress.completedLevels.filter(id => id !== levelId);
    await progress.save();
    
    res.json({
      success: true,
      data: progress,
      message: '进度已移除'
    });
  } catch (error) {
    console.error('移除进度失败:', error);
    res.status(500).json({
      success: false,
      error: '移除进度失败'
    });
  }
});

export default router;
