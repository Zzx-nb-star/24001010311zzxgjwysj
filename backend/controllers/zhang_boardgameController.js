/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：桌游列表与详情
 */
const zhang_boardgameModel = require('../models/zhang_boardgameModel');

// GET /api/games
const zhang_getList = async (zhang_req, zhang_res) => {
  try {
    const zhang_list = await zhang_boardgameModel.zhang_findAll();
    zhang_res.json({ code: 0, msg: '获取桌游列表成功', data: zhang_list });
  } catch (zhang_err) {
    console.error('[zhang] 获取桌游列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取桌游列表失败', data: null });
  }
};

// GET /api/games/:id
const zhang_getDetail = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }

  try {
    const zhang_game = await zhang_boardgameModel.zhang_findById(zhang_id);
    if (!zhang_game) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    zhang_res.json({ code: 0, msg: '获取桌游详情成功', data: zhang_game });
  } catch (zhang_err) {
    console.error('[zhang] 获取桌游详情失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取桌游详情失败', data: null });
  }
};

module.exports = { zhang_getList, zhang_getDetail };
