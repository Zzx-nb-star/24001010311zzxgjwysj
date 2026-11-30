# 接口记录（追加写入）

<!-- 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

## GET /api/health
- HTTP 方法：GET
- 请求参数：无
- 请求示例：`GET http://localhost:9311/api/health`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "port": 9311,
    "time": "2026-11-30T08:00:00.000Z"
  }
}
```
- 修改时间：2026-11-30 15:56

## GET /api/games
- HTTP 方法：GET
- 请求参数：无
- 请求示例：`GET http://localhost:9311/api/games`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "获取桌游列表成功",
  "data": [
    {
      "zhang_id": 1,
      "zhang_name": "中国象棋",
      "zhang_en_name": "Xiangqi / Chinese Chess",
      "zhang_region": "中国",
      "zhang_players": "2 人",
      "zhang_duration": "15–60 分钟",
      "zhang_difficulty": "中等",
      "zhang_year": "唐宋时期定型",
      "zhang_summary": "以楚河汉界为界，双方各执十六子对弈的东方象棋。"
    }
  ]
}
```
- 修改时间：2026-11-30 16:01

## GET /api/games/:id
- HTTP 方法：GET
- 请求参数：路径参数 `id`（桌游主键，正整数）
- 请求示例：`GET http://localhost:9311/api/games/1`
- 响应格式（JSON，成功）：
```json
{
  "code": 0,
  "msg": "获取桌游详情成功",
  "data": {
    "zhang_id": 1,
    "zhang_name": "中国象棋",
    "zhang_en_name": "Xiangqi / Chinese Chess",
    "zhang_region": "中国",
    "zhang_players": "2 人",
    "zhang_duration": "15–60 分钟",
    "zhang_difficulty": "中等",
    "zhang_year": "唐宋时期定型",
    "zhang_summary": "以楚河汉界为界，双方各执十六子对弈的东方象棋。",
    "zhang_rules": "棋盘由九列十行组成……",
    "zhang_history": "象棋由古代六博、象戏逐步演变……",
    "zhang_created_at": "2026-11-30T08:01:00.000Z"
  }
}
```
- 响应格式（失败示例）：`{ "code": 404, "msg": "桌游不存在", "data": null }`
- 修改时间：2026-11-30 16:01

## POST /api/db/test
- HTTP 方法：POST
- 请求参数：JSON Body
```json
{ "zhang_user": "root", "zhang_password": "123456" }
```
- 请求示例：`POST http://localhost:9311/api/db/test`
- 响应格式（连接成功）：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "zhang_host": "localhost",
    "zhang_database": "zhang_web_db",
    "zhang_version": "8.4.x",
    "zhang_user": "root"
  }
}
```
- 响应格式（连接失败）：
```json
{
  "code": 1,
  "msg": "用户名或密码错误，数据库拒绝访问",
  "data": { "zhang_error_code": "ER_ACCESS_DENIED_ERROR" }
}
```
- 说明：仅做连接测试，不保存用户输入的凭据；host 与库名取自 backend/.env
- 修改时间：2026-11-30 16:18
