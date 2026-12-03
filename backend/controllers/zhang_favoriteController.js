/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：当前用户的收藏
 */
const zhang_favoriteModel = require('../models/zhang_favoriteModel');
const zhang_boardgameModel = require('../models/zhang_boardgameModel');

// GET /api/favorites
const zhang_getList = async (zhang_req, zhang_res) => {
  try {
    const zhang_list = await zhang_favoriteModel.zhang_findByUser(zhang_req.zhang_user.zhang_id);
    zhang_res.json({ code: 0, msg: '获取收藏列表成功', data: zhang_list });
  } catch (zhang_err) {
    console.error('[zhang] 获取收藏列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取收藏列表失败', data: null });
  }
};

// POST /api/favorites/:gameId
const zhang_add = async (zhang_req, zhang_res) => {
  const zhang_gameId = Number(zhang_req.params.gameId);
  if (!Number.isInteger(zhang_gameId) || zhang_gameId <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }

  try {
    const zhang_game = await zhang_boardgameModel.zhang_findById(zhang_gameId);
    if (!zhang_game) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    await zhang_favoriteModel.zhang_add(zhang_req.zhang_user.zhang_id, zhang_gameId);
    zhang_res.json({ code: 0, msg: '收藏成功', data: { favorited: true } });
  } catch (zhang_err) {
    console.error('[zhang] 添加收藏失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '收藏失败，请稍后重试', data: null });
  }
};

// DELETE /api/favorites/:gameId
const zhang_remove = async (zhang_req, zhang_res) => {
  const zhang_gameId = Number(zhang_req.params.gameId);
  if (!Number.isInteger(zhang_gameId) || zhang_gameId <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }

  try {
    await zhang_favoriteModel.zhang_remove(zhang_req.zhang_user.zhang_id, zhang_gameId);
    zhang_res.json({ code: 0, msg: '已取消收藏', data: { favorited: false } });
  } catch (zhang_err) {
    console.error('[zhang] 取消收藏失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '取消收藏失败，请稍后重试', data: null });
  }
};

module.exports = { zhang_getList, zhang_add, zhang_remove };
