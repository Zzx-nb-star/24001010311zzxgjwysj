/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 路由层：统一挂在 /api 前缀下
 */
const zhang_express = require('express');
const zhang_healthController = require('../controllers/zhang_healthController');
const zhang_boardgameController = require('../controllers/zhang_boardgameController');
const zhang_dbController = require('../controllers/zhang_dbController');

const zhang_router = zhang_express.Router();

// GET /api/health 服务健康检查
zhang_router.get('/health', zhang_healthController.zhang_getHealth);

// GET /api/games 桌游列表
zhang_router.get('/games', zhang_boardgameController.zhang_getList);

// GET /api/games/:id 桌游详情
zhang_router.get('/games/:id', zhang_boardgameController.zhang_getDetail);

// POST /api/db/test 数据库连接测试
zhang_router.post('/db/test', zhang_dbController.zhang_testConnection);

module.exports = zhang_router;
