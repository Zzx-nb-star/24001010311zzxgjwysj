/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：注册、登录、当前用户信息
 */
const zhang_crypto = require('crypto');
const zhang_userModel = require('../models/zhang_userModel');
const { zhang_signToken } = require('../middlewares/zhang_auth');

// MD5 加密
const zhang_md5 = (zhang_text) => {
  return zhang_crypto.createHash('md5').update(zhang_text).digest('hex');
};

// 去掉密码字段后返回
const zhang_sanitizeUser = (zhang_user) => {
  if (!zhang_user) return null;
  const { zhang_password, ...zhang_safeUser } = zhang_user;
  return zhang_safeUser;
};

// POST /api/auth/register
const zhang_register = async (zhang_req, zhang_res) => {
  const zhang_username = String((zhang_req.body && zhang_req.body.username) || '').trim();
  const zhang_password = String((zhang_req.body && zhang_req.body.password) || '');
  const zhang_nickname = String((zhang_req.body && zhang_req.body.nickname) || '').trim();

  if (zhang_username.length < 3 || zhang_username.length > 20) {
    zhang_res.status(400).json({ code: 400, msg: '用户名长度需为 3-20 位', data: null });
    return;
  }
  if (zhang_password.length < 6) {
    zhang_res.status(400).json({ code: 400, msg: '密码长度不能少于 6 位', data: null });
    return;
  }
  if (!zhang_nickname) {
    zhang_res.status(400).json({ code: 400, msg: '昵称不能为空', data: null });
    return;
  }
  if (zhang_nickname.length > 30) {
    zhang_res.status(400).json({ code: 400, msg: '昵称长度不能超过 30 位', data: null });
    return;
  }

  try {
    const zhang_exist = await zhang_userModel.zhang_findByUsername(zhang_username);
    if (zhang_exist) {
      zhang_res.status(409).json({ code: 409, msg: '用户名已存在', data: null });
      return;
    }

    const zhang_id = await zhang_userModel.zhang_create({
      zhang_username,
      zhang_password: zhang_md5(zhang_password),
      zhang_nickname
    });
    const zhang_user = await zhang_userModel.zhang_findById(zhang_id);
    const zhang_token = zhang_signToken(zhang_user);
    zhang_res.json({ code: 0, msg: '注册成功', data: { token: zhang_token, user: zhang_user } });
  } catch (zhang_err) {
    console.error('[zhang] 用户注册失败：', zhang_err.message);
    if (zhang_err.code === 'ER_DUP_ENTRY') {
      zhang_res.status(409).json({ code: 409, msg: '用户名已存在', data: null });
      return;
    }
    zhang_res.status(500).json({ code: 500, msg: '注册失败，请稍后重试', data: null });
  }
};

// POST /api/auth/login
const zhang_login = async (zhang_req, zhang_res) => {
  const zhang_username = String((zhang_req.body && zhang_req.body.username) || '').trim();
  const zhang_password = String((zhang_req.body && zhang_req.body.password) || '');

  if (!zhang_username || !zhang_password) {
    zhang_res.status(400).json({ code: 400, msg: '请输入用户名和密码', data: null });
    return;
  }

  try {
    const zhang_user = await zhang_userModel.zhang_findByUsername(zhang_username);
    if (!zhang_user || zhang_user.zhang_password !== zhang_md5(zhang_password)) {
      zhang_res.status(401).json({ code: 401, msg: '用户名或密码错误', data: null });
      return;
    }

    const zhang_safeUser = zhang_sanitizeUser(zhang_user);
    const zhang_token = zhang_signToken(zhang_safeUser);
    zhang_res.json({ code: 0, msg: '登录成功', data: { token: zhang_token, user: zhang_safeUser } });
  } catch (zhang_err) {
    console.error('[zhang] 用户登录失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '登录失败，请稍后重试', data: null });
  }
};

// GET /api/auth/me
const zhang_getMe = (zhang_req, zhang_res) => {
  zhang_res.json({ code: 0, msg: '获取当前用户成功', data: zhang_req.zhang_user });
};

// PUT /api/auth/me
const zhang_updateMe = async (zhang_req, zhang_res) => {
  const zhang_nickname = String((zhang_req.body && zhang_req.body.nickname) || '').trim();
  const zhang_bio = String((zhang_req.body && zhang_req.body.bio) || '').trim();

  if (!zhang_nickname) {
    zhang_res.status(400).json({ code: 400, msg: '昵称不能为空', data: null });
    return;
  }
  if (zhang_nickname.length > 30) {
    zhang_res.status(400).json({ code: 400, msg: '昵称长度不能超过 30 位', data: null });
    return;
  }
  if (zhang_bio.length > 255) {
    zhang_res.status(400).json({ code: 400, msg: '个人简介不能超过 255 字', data: null });
    return;
  }

  try {
    const zhang_user = await zhang_userModel.zhang_updateProfile(zhang_req.zhang_user.zhang_id, {
      zhang_nickname,
      zhang_bio
    });
    zhang_res.json({ code: 0, msg: '资料更新成功', data: zhang_user });
  } catch (zhang_err) {
    console.error('[zhang] 更新个人资料失败：', zhang_err.message);
    zhang_res.status(500).json({ code: 500, msg: '资料更新失败，请稍后重试', data: null });
  }
};

module.exports = { zhang_register, zhang_login, zhang_getMe, zhang_updateMe };
