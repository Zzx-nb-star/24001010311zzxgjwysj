/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 中间件：JWT 登录鉴权与管理权限校验
 */
const zhang_jwt = require('jsonwebtoken');
const zhang_userModel = require('../models/zhang_userModel');

// JWT 密钥统一从 .env 读取
const zhang_getSecret = () => process.env.JWT_SECRET || 'zhang_zixuan_jwt_2026_secret';

// 生成登录令牌，有效期 7 天
const zhang_signToken = (zhang_user) => {
  return zhang_jwt.sign(
    {
      zhang_id: zhang_user.zhang_id,
      zhang_username: zhang_user.zhang_username,
      zhang_role: zhang_user.zhang_role
    },
    zhang_getSecret(),
    { expiresIn: '7d' }
  );
};

// 必须登录：解析 Authorization: Bearer <token>，并把用户信息挂到请求上
const zhang_requireLogin = async (zhang_req, zhang_res, zhang_next) => {
  const zhang_header = zhang_req.headers.authorization || '';
  if (!zhang_header.startsWith('Bearer ')) {
    zhang_res.status(401).json({ code: 401, msg: '请先登录', data: null });
    return;
  }

  const zhang_token = zhang_header.slice(7).trim();
  try {
    const zhang_payload = zhang_jwt.verify(zhang_token, zhang_getSecret());
    const zhang_user = await zhang_userModel.zhang_findById(zhang_payload.zhang_id);
    if (!zhang_user) {
      zhang_res.status(401).json({ code: 401, msg: '登录状态已失效，请重新登录', data: null });
      return;
    }
    zhang_req.zhang_user = zhang_user;
    zhang_next();
  } catch (zhang_err) {
    console.error('[zhang] 登录鉴权失败：', zhang_err.message);
    zhang_res.status(401).json({ code: 401, msg: '登录状态已失效，请重新登录', data: null });
  }
};

// 必须是管理员（需先经过 zhang_requireLogin）
const zhang_requireAdmin = (zhang_req, zhang_res, zhang_next) => {
  if (!zhang_req.zhang_user || zhang_req.zhang_user.zhang_role !== 'admin') {
    zhang_res.status(403).json({ code: 403, msg: '无权访问，仅管理员可操作', data: null });
    return;
  }
  zhang_next();
};

module.exports = { zhang_signToken, zhang_requireLogin, zhang_requireAdmin };
