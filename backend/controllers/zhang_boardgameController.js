/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：桌游列表、详情、相关推荐、评论
 */
const zhang_boardgameModel = require('../models/zhang_boardgameModel');
const zhang_commentModel = require('../models/zhang_commentModel');

// 解析分页参数
const zhang_parsePage = (zhang_query) => {
  let zhang_page = parseInt(zhang_query.page, 10);
  let zhang_pageSize = parseInt(zhang_query.pageSize, 10);
  if (!Number.isInteger(zhang_page) || zhang_page < 1) zhang_page = 1;
  if (!Number.isInteger(zhang_pageSize) || zhang_pageSize < 1) zhang_pageSize = 8;
  if (zhang_pageSize > 30) zhang_pageSize = 30;
  return { zhang_page, zhang_pageSize, zhang_offset: (zhang_page - 1) * zhang_pageSize };
};

// GET /api/games
const zhang_getList = async (zhang_req, zhang_res) => {
  const zhang_query = zhang_req.query || {};
  const { zhang_page, zhang_pageSize, zhang_offset } = zhang_parsePage(zhang_query);
  const zhang_sortList = ['default', 'hot', 'difficulty', 'players'];
  const zhang_sort = zhang_sortList.includes(zhang_query.sort) ? zhang_query.sort : 'default';
  const zhang_filters = {
    zhang_keyword: String(zhang_query.keyword || '').trim(),
    zhang_categoryId: parseInt(zhang_query.categoryId, 10) || null,
    zhang_region: String(zhang_query.region || '').trim(),
    zhang_difficulty: String(zhang_query.difficulty || '').trim(),
    zhang_sort
  };

  try {
    const [zhang_list, zhang_total] = await Promise.all([
      zhang_boardgameModel.zhang_findList({ ...zhang_filters, zhang_offset, zhang_limit: zhang_pageSize }),
      zhang_boardgameModel.zhang_count(zhang_filters)
    ]);
    zhang_res.json({
      code: 0,
      msg: '获取桌游列表成功',
      data: { list: zhang_list, total: zhang_total, page: zhang_page, pageSize: zhang_pageSize }
    });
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
    const zhang_exist = await zhang_boardgameModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    await zhang_boardgameModel.zhang_incrementViews(zhang_id);
    const zhang_game = await zhang_boardgameModel.zhang_findById(zhang_id);
    zhang_res.json({ code: 0, msg: '获取桌游详情成功', data: zhang_game });
  } catch (zhang_err) {
    console.error('[zhang] 获取桌游详情失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取桌游详情失败', data: null });
  }
};

// GET /api/games/:id/related
const zhang_getRelated = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }
  let zhang_limit = parseInt(zhang_req.query.limit, 10);
  if (!Number.isInteger(zhang_limit) || zhang_limit < 1) zhang_limit = 3;
  if (zhang_limit > 12) zhang_limit = 12;

  try {
    const zhang_game = await zhang_boardgameModel.zhang_findById(zhang_id);
    if (!zhang_game) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    const zhang_list = await zhang_boardgameModel.zhang_findRelated(zhang_game, zhang_limit);
    zhang_res.json({ code: 0, msg: '获取相关推荐成功', data: zhang_list });
  } catch (zhang_err) {
    console.error('[zhang] 获取相关推荐失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取相关推荐失败', data: null });
  }
};

// GET /api/games/:id/comments
const zhang_getComments = async (zhang_req, zhang_res) => {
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
    const zhang_list = await zhang_commentModel.zhang_findByGame(zhang_id);
    zhang_res.json({ code: 0, msg: '获取评论列表成功', data: zhang_list });
  } catch (zhang_err) {
    console.error('[zhang] 获取评论列表失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '获取评论列表失败', data: null });
  }
};

// POST /api/games/:id/comments
const zhang_addComment = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '桌游 ID 不合法', data: null });
    return;
  }

  const zhang_content = String((zhang_req.body && zhang_req.body.content) || '').trim();
  if (!zhang_content) {
    zhang_res.status(400).json({ code: 400, msg: '评论内容不能为空', data: null });
    return;
  }
  if (zhang_content.length > 500) {
    zhang_res.status(400).json({ code: 400, msg: '评论内容不能超过 500 字', data: null });
    return;
  }

  try {
    const zhang_game = await zhang_boardgameModel.zhang_findById(zhang_id);
    if (!zhang_game) {
      zhang_res.status(404).json({ code: 404, msg: '桌游不存在', data: null });
      return;
    }
    const zhang_comment = await zhang_commentModel.zhang_create(
      zhang_id,
      zhang_req.zhang_user.zhang_id,
      zhang_content
    );
    zhang_res.json({ code: 0, msg: '评论发表成功', data: zhang_comment });
  } catch (zhang_err) {
    console.error('[zhang] 发表评论失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '发表评论失败，请稍后重试', data: null });
  }
};

// DELETE /api/comments/:id
const zhang_deleteComment = async (zhang_req, zhang_res) => {
  const zhang_id = Number(zhang_req.params.id);
  if (!Number.isInteger(zhang_id) || zhang_id <= 0) {
    zhang_res.status(400).json({ code: 400, msg: '评论 ID 不合法', data: null });
    return;
  }

  try {
    const zhang_comment = await zhang_commentModel.zhang_findById(zhang_id);
    if (!zhang_comment) {
      zhang_res.status(404).json({ code: 404, msg: '评论不存在', data: null });
      return;
    }
    const zhang_isAuthor = zhang_comment.zhang_user_id === zhang_req.zhang_user.zhang_id;
    if (!zhang_isAuthor && zhang_req.zhang_user.zhang_role !== 'admin') {
      zhang_res.status(403).json({ code: 403, msg: '只能删除自己的评论', data: null });
      return;
    }
    await zhang_commentModel.zhang_delete(zhang_id);
    zhang_res.json({ code: 0, msg: '评论删除成功', data: null });
  } catch (zhang_err) {
    console.error('[zhang] 删除评论失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '删除评论失败，请稍后重试', data: null });
  }
};

module.exports = {
  zhang_getList,
  zhang_getDetail,
  zhang_getRelated,
  zhang_getComments,
  zhang_addComment,
  zhang_deleteComment
};
