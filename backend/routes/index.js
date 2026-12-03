/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 路由层：统一挂在 /api 前缀下
 */
const zhang_express = require('express');
const zhang_healthController = require('../controllers/zhang_healthController');
const zhang_dbController = require('../controllers/zhang_dbController');
const zhang_authController = require('../controllers/zhang_authController');
const zhang_categoryController = require('../controllers/zhang_categoryController');
const zhang_boardgameController = require('../controllers/zhang_boardgameController');
const zhang_favoriteController = require('../controllers/zhang_favoriteController');
const zhang_adminController = require('../controllers/zhang_adminController');
const zhang_aiController = require('../controllers/zhang_aiController');
const { zhang_requireLogin, zhang_requireAdmin } = require('../middlewares/zhang_auth');

const zhang_router = zhang_express.Router();

// GET /api/health 服务健康检查
zhang_router.get('/health', zhang_healthController.zhang_getHealth);

// POST /api/db/test 数据库连接测试
zhang_router.post('/db/test', zhang_dbController.zhang_testConnection);

// 鉴权
zhang_router.post('/auth/register', zhang_authController.zhang_register);
zhang_router.post('/auth/login', zhang_authController.zhang_login);
zhang_router.get('/auth/me', zhang_requireLogin, zhang_authController.zhang_getMe);
zhang_router.put('/auth/me', zhang_requireLogin, zhang_authController.zhang_updateMe);

// 分类（公开）
zhang_router.get('/categories', zhang_categoryController.zhang_getList);

// 桌游（公开），具体子路径需写在 /games/:id 之前
zhang_router.get('/games', zhang_boardgameController.zhang_getList);
zhang_router.get('/games/:id/related', zhang_boardgameController.zhang_getRelated);
zhang_router.get('/games/:id/comments', zhang_boardgameController.zhang_getComments);
zhang_router.post('/games/:id/comments', zhang_requireLogin, zhang_boardgameController.zhang_addComment);
zhang_router.get('/games/:id', zhang_boardgameController.zhang_getDetail);

// 评论删除（作者或管理员）
zhang_router.delete('/comments/:id', zhang_requireLogin, zhang_boardgameController.zhang_deleteComment);

// 收藏（需登录）
zhang_router.get('/favorites', zhang_requireLogin, zhang_favoriteController.zhang_getList);
zhang_router.post('/favorites/:gameId', zhang_requireLogin, zhang_favoriteController.zhang_add);
zhang_router.delete('/favorites/:gameId', zhang_requireLogin, zhang_favoriteController.zhang_remove);

// 管理端（需管理员）
zhang_router.get('/admin/stats', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_getStats);
zhang_router.get('/admin/games', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_getGames);
zhang_router.post('/admin/games', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_createGame);
zhang_router.put('/admin/games/:id', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_updateGame);
zhang_router.delete('/admin/games/:id', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_deleteGame);
zhang_router.get('/admin/categories', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_getCategories);
zhang_router.post('/admin/categories', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_createCategory);
zhang_router.put('/admin/categories/:id', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_updateCategory);
zhang_router.delete('/admin/categories/:id', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_deleteCategory);
zhang_router.get('/admin/users', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_getUsers);
zhang_router.put('/admin/users/:id', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_updateUser);
zhang_router.delete('/admin/users/:id', zhang_requireLogin, zhang_requireAdmin, zhang_adminController.zhang_deleteUser);

// AI 桌游小助手
zhang_router.post('/ai/chat', zhang_aiController.zhang_chat);

module.exports = zhang_router;
