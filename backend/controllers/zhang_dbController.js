/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：按页面输入的用户名与密码测试 MySQL 连接（不保存凭据）
 */
const zhang_mysql = require('mysql2/promise');

// 根据 MySQL 错误码生成友好提示
function zhang_getErrorMsg(zhang_err) {
  const zhang_code = zhang_err && zhang_err.code;
  if (zhang_code === 'ER_ACCESS_DENIED_ERROR') {
    return '用户名或密码错误，数据库拒绝访问';
  }
  if (zhang_code === 'ECONNREFUSED') {
    return '无法连接数据库服务，请确认 MySQL 已启动且端口正确';
  }
  if (zhang_code === 'ER_BAD_DB_ERROR') {
    return '数据库不存在，请先在 MySQL 中创建 zhang_web_db';
  }
  if (zhang_code === 'ETIMEDOUT') {
    return '连接数据库超时，请检查网络与主机地址';
  }
  return '连接失败：' + (zhang_err.message || '未知错误');
}

// POST /api/db/test
const zhang_testConnection = async (zhang_req, zhang_res) => {
  const zhang_user = String((zhang_req.body && zhang_req.body.zhang_user) || '').trim();
  const zhang_password = String((zhang_req.body && zhang_req.body.zhang_password) || '');

  if (!zhang_user) {
    zhang_res.json({ code: 1, msg: '请输入用户名', data: null });
    return;
  }

  let zhang_conn = null;
  try {
    zhang_conn = await zhang_mysql.createConnection({
      host: process.env.DB_HOST,
      user: zhang_user,
      password: zhang_password,
      database: process.env.DB_NAME,
      charset: 'utf8mb4',
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true
    });

    const [zhang_rows] = await zhang_conn.query(
      'SELECT VERSION() AS zhang_version, DATABASE() AS zhang_database'
    );

    zhang_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        zhang_host: process.env.DB_HOST,
        zhang_database: zhang_rows[0].zhang_database,
        zhang_version: zhang_rows[0].zhang_version,
        zhang_user: zhang_user
      }
    });
  } catch (zhang_err) {
    console.error('[zhang] 数据库连接测试失败：', zhang_err.code, zhang_err.message);
    zhang_res.json({
      code: 1,
      msg: zhang_getErrorMsg(zhang_err),
      data: { zhang_error_code: (zhang_err && zhang_err.code) || 'UNKNOWN' }
    });
  } finally {
    if (zhang_conn) {
      try {
        await zhang_conn.end();
      } catch (zhang_endErr) {
        console.error('[zhang] 关闭测试连接失败：', zhang_endErr.message);
      }
    }
  }
};

module.exports = { zhang_testConnection };
