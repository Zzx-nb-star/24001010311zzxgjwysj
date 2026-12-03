/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：公开分类列表
 */
const zhang_categoryModel = require('../models/zhang_categoryModel');

// GET /api/categories
const zhang_getList = async (zhang_req, zhang_res) => {
  try {
    const zhang_list = await zhang_categoryModel.zhang_findAllWithCount();
    zhang_res.json({ code: 0, msg: '获取分类列表成功', data: zhang_list });
  } catch (zhang_err) {
    console.error('[zhang] 获取分类列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取分类列表失败', data: null });
  }
};

module.exports = { zhang_getList };
