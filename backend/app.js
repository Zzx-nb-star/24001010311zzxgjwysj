/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后端入口：Express 服务，端口 9311，托管 frontend 静态目录，接口统一 /api/ 前缀
 */
const zhang_express = require('express');
const zhang_cors = require('cors');
const zhang_path = require('path');
require('dotenv').config();

const zhang_indexRouter = require('./routes/index');

const zhang_app = zhang_express();
const zhang_port = process.env.PORT || 9311;

// 支持所有跨域访问
zhang_app.use(zhang_cors());
zhang_app.use(zhang_express.json());
zhang_app.use(zhang_express.urlencoded({ extended: true }));

// 托管前端静态目录
zhang_app.use(zhang_express.static(zhang_path.join(__dirname, '../frontend')));

// 所有接口统一 /api/ 前缀
zhang_app.use('/api', zhang_indexRouter);

// 未匹配接口统一返回 JSON
zhang_app.use((zhang_req, zhang_res) => {
  zhang_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误处理：请求体解析失败等统一返回 JSON
zhang_app.use((zhang_err, zhang_req, zhang_res, zhang_next) => {
  console.error('[zhang] 请求处理失败：', zhang_err.message);
  const zhang_status = zhang_err.status === 400 || zhang_err.statusCode === 400 ? 400 : 500;
  const zhang_msg = zhang_status === 400 ? '请求参数格式错误' : '服务器内部错误';
  zhang_res.status(zhang_status).json({ code: zhang_status, msg: zhang_msg, data: null });
});

zhang_app.listen(zhang_port, () => {
  console.log(`[zhang] 服务已启动：http://localhost:${zhang_port}`);
});
