/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 控制层：健康检查
 */
const zhang_getHealth = (zhang_req, zhang_res) => {
  zhang_res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      port: Number(process.env.PORT) || 9311,
      time: new Date().toISOString()
    }
  });
};

module.exports = { zhang_getHealth };
