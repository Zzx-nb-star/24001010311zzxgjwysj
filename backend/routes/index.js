/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 路由层：统一挂在 /api 前缀下
 */
const zhang_express = require('express');
const zhang_healthController = require('../controllers/zhang_healthController');

const zhang_router = zhang_express.Router();

// GET /api/health 服务健康检查
zhang_router.get('/health', zhang_healthController.zhang_getHealth);

module.exports = zhang_router;
