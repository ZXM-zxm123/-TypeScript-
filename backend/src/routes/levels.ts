import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { LevelModel, LevelData } from '../models/Level';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { limit = 20, offset = 0, author } = req.query;
    
    const query: any = {};
    if (author) {
      query.author = author;
    }
    
    const levels = await LevelModel.find(query)
      .sort({ createdAt: -1 })
      .skip(Number(offset))
      .limit(Number(limit));
    
    res.json({
      success: true,
      data: levels,
      total: await LevelModel.countDocuments(query)
    });
  } catch (error) {
    console.error('获取关卡列表失败:', error);
    res.status(500).json({
      success: false,
      error: '获取关卡列表失败'
    });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const level = await LevelModel.findOne({ id });
    
    if (!level) {
      res.status(404).json({
        success: false,
        error: '关卡不存在'
      });
      return;
    }
    
    res.json({
      success: true,
      data: level
    });
  } catch (error) {
    console.error('获取关卡失败:', error);
    res.status(500).json({
      success: false,
      error: '获取关卡失败'
    });
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, author, width, height, start, end, terrain } = req.body;
    
    if (!name || !start || !end) {
      res.status(400).json({
        success: false,
        error: '缺少必要字段: name, start, end'
      });
      return;
    }
    
    const id = uuidv4();
    
    const newLevel = new LevelModel({
      id,
      name: name as string,
      author: (author as string) || 'Anonymous',
      width: (width as number) || 800,
      height: (height as number) || 500,
      start: start as { x: number; y: number },
      end: end as { x: number; y: number },
      terrain: (terrain as any[]) || []
    });
    
    await newLevel.save();
    
    res.status(201).json({
      success: true,
      data: newLevel,
      message: '关卡创建成功'
    });
  } catch (error) {
    console.error('创建关卡失败:', error);
    res.status(500).json({
      success: false,
      error: '创建关卡失败'
    });
  }
});

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, author, width, height, start, end, terrain } = req.body;
    
    const updateData: Partial<LevelData> = {};
    
    if (name) updateData.name = name as string;
    if (author) updateData.author = author as string;
    if (width !== undefined) updateData.width = width as number;
    if (height !== undefined) updateData.height = height as number;
    if (start) updateData.start = start as { x: number; y: number };
    if (end) updateData.end = end as { x: number; y: number };
    if (terrain) updateData.terrain = terrain as any[];
    
    const level = await LevelModel.findOneAndUpdate(
      { id },
      { $set: updateData },
      { new: true }
    );
    
    if (!level) {
      res.status(404).json({
        success: false,
        error: '关卡不存在'
      });
      return;
    }
    
    res.json({
      success: true,
      data: level,
      message: '关卡更新成功'
    });
  } catch (error) {
    console.error('更新关卡失败:', error);
    res.status(500).json({
      success: false,
      error: '更新关卡失败'
    });
  }
});

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const result = await LevelModel.findOneAndDelete({ id });
    
    if (!result) {
      res.status(404).json({
        success: false,
        error: '关卡不存在'
      });
      return;
    }
    
    res.json({
      success: true,
      message: '关卡删除成功'
    });
  } catch (error) {
    console.error('删除关卡失败:', error);
    res.status(500).json({
      success: false,
      error: '删除关卡失败'
    });
  }
});

export default router;
