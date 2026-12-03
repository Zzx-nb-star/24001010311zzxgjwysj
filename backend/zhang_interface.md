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

---

## 2026-12-03 接口批量新增与改造
> 说明：统一响应格式 `{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功；
> 未登录返回 HTTP 401 + code 401，非管理员访问管理接口返回 HTTP 403 + code 403；
> 参数错误返回 400，资源不存在返回 404，用户名冲突返回 409，服务器错误返回 500。

## POST /api/auth/register
- HTTP 方法：POST
- 请求参数（JSON Body，username 3-20 位且唯一、password ≥6 位、nickname 非空）：
```json
{ "username": "newplayer", "password": "123456", "nickname": "新玩家" }
```
- 请求示例：`POST http://localhost:9311/api/auth/register`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "<JWT token>",
    "user": {
      "zhang_id": 9,
      "zhang_username": "newplayer",
      "zhang_nickname": "新玩家",
      "zhang_avatar": "",
      "zhang_bio": "",
      "zhang_role": "user",
      "zhang_created_at": "2026-12-03T08:50:00.000Z"
    }
  }
}
```
- 错误示例：`{"code":400,"msg":"用户名长度需为 3-20 位","data":null}`；`{"code":409,"msg":"用户名已存在","data":null}`
- 修改时间：2026-12-03 16:49

## POST /api/auth/login
- HTTP 方法：POST
- 请求参数（JSON Body）：
```json
{ "username": "admin", "password": "admin123" }
```
- 请求示例：`POST http://localhost:9311/api/auth/login`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "<JWT token>",
    "user": {
      "zhang_id": 1,
      "zhang_username": "admin",
      "zhang_nickname": "管理员",
      "zhang_avatar": "",
      "zhang_bio": "桌游站点的维护者，负责内容审核与分类整理。",
      "zhang_role": "admin",
      "zhang_created_at": "2026-11-20T01:30:00.000Z"
    }
  }
}
```
- 错误示例：`{"code":401,"msg":"用户名或密码错误","data":null}`
- 修改时间：2026-12-03 16:49

## GET /api/auth/me
- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <token>`
- 请求示例：`GET http://localhost:9311/api/auth/me`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "获取当前用户成功",
  "data": {
    "zhang_id": 1,
    "zhang_username": "admin",
    "zhang_nickname": "管理员",
    "zhang_avatar": "",
    "zhang_bio": "桌游站点的维护者，负责内容审核与分类整理。",
    "zhang_role": "admin",
    "zhang_created_at": "2026-11-20T01:30:00.000Z"
  }
}
```
- 错误示例：`{"code":401,"msg":"请先登录","data":null}`（HTTP 401）
- 修改时间：2026-12-03 16:49

## PUT /api/auth/me
- HTTP 方法：PUT
- 请求参数：Header `Authorization: Bearer <token>`；JSON Body：
```json
{ "nickname": "棋圣小张", "bio": "喜欢中国象棋和围棋。" }
```
- 请求示例：`PUT http://localhost:9311/api/auth/me`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "资料更新成功",
  "data": {
    "zhang_id": 2,
    "zhang_username": "zhangzixuan",
    "zhang_nickname": "棋圣小张",
    "zhang_avatar": "",
    "zhang_bio": "喜欢中国象棋和围棋。",
    "zhang_role": "user",
    "zhang_created_at": "2026-11-21T02:15:00.000Z"
  }
}
```
- 错误示例：`{"code":400,"msg":"昵称不能为空","data":null}`
- 修改时间：2026-12-03 16:49

## GET /api/categories
- HTTP 方法：GET
- 请求参数：无（公开接口）
- 请求示例：`GET http://localhost:9311/api/categories`
- 响应格式（JSON，按 zhang_sort 升序，zhang_game_count 为该分类下桌游数）：
```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": [
    {
      "zhang_id": 1,
      "zhang_name": "棋类对弈",
      "zhang_en_name": "Category of Chess",
      "zhang_desc": "以棋盘为战场，讲究计算、布局与临场应变的传统对弈游戏。",
      "zhang_sort": 1,
      "zhang_game_count": 2
    }
  ]
}
```
- 修改时间：2026-12-03 16:49

## GET /api/games
- HTTP 方法：GET
- 请求参数（Query，均可选）：
  - `keyword`：匹配中文名 / 英文名 / 简介
  - `categoryId`：分类 ID
  - `region`：流派（中国 / 世界）
  - `difficulty`：难度（低 / 中等 / 高）
  - `sort`：default | hot | difficulty | players，默认 default
  - `page`：默认 1；`pageSize`：默认 8，最大 30
- 请求示例：`GET http://localhost:9311/api/games?keyword=棋&region=中国&page=1&pageSize=4`
- 响应格式（JSON，旧版返回数组，现改造为分页对象）：
```json
{
  "code": 0,
  "msg": "获取桌游列表成功",
  "data": {
    "list": [
      {
        "zhang_id": 1,
        "zhang_name": "中国象棋",
        "zhang_en_name": "Xiangqi / Chinese Chess",
        "zhang_region": "中国",
        "zhang_players": "2 人",
        "zhang_duration": "15–60 分钟",
        "zhang_difficulty": "中等",
        "zhang_year": "唐宋时期定型",
        "zhang_summary": "以楚河汉界为界，双方各执十六子对弈的东方象棋。",
        "zhang_category_id": 1,
        "zhang_cover": "images/zhang_game_xiangqi.jpg",
        "zhang_views": 1287,
        "zhang_created_at": "2026-11-30T08:02:17.000Z",
        "zhang_category_name": "棋类对弈",
        "zhang_favorite_count": 1
      }
    ],
    "total": 3,
    "page": 1,
    "pageSize": 4
  }
}
```
- 修改时间：2026-12-03 16:49

## GET /api/games/:id
- HTTP 方法：GET
- 请求参数：路径参数 `id`（正整数）；每次访问浏览量 +1
- 请求示例：`GET http://localhost:9311/api/games/1`
- 响应格式（JSON，含分类名、封面、浏览量、收藏数）：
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
    "zhang_category_id": 1,
    "zhang_cover": "images/zhang_game_xiangqi.jpg",
    "zhang_views": 1287,
    "zhang_created_at": "2026-11-30T08:02:17.000Z",
    "zhang_category_name": "棋类对弈",
    "zhang_favorite_count": 1
  }
}
```
- 错误示例：`{"code":404,"msg":"桌游不存在","data":null}`
- 修改时间：2026-12-03 16:49

## GET /api/games/:id/related
- HTTP 方法：GET
- 请求参数：路径参数 `id`；Query `limit` 默认 3（最大 12）
- 请求示例：`GET http://localhost:9311/api/games/1/related?limit=3`
- 响应格式（JSON，同分类或同流派优先，不足时用浏览量补足）：
```json
{
  "code": 0,
  "msg": "获取相关推荐成功",
  "data": [
    {
      "zhang_id": 2,
      "zhang_name": "围棋",
      "zhang_region": "中国",
      "zhang_category_name": "棋类对弈",
      "zhang_views": 964,
      "zhang_cover": "images/zhang_game_go.jpg",
      "zhang_favorite_count": 1
    }
  ]
}
```
- 修改时间：2026-12-03 16:49

## GET /api/games/:id/comments
- HTTP 方法：GET
- 请求参数：路径参数 `id`
- 请求示例：`GET http://localhost:9311/api/games/1/comments`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "获取评论列表成功",
  "data": [
    {
      "zhang_id": 1,
      "zhang_content": "中局搏杀太刺激了，楚河汉界之间步步惊心。",
      "zhang_created_at": "2026-11-22T02:12:00.000Z",
      "zhang_username": "zhangzixuan",
      "zhang_nickname": "张梓轩",
      "zhang_avatar": ""
    }
  ]
}
```
- 修改时间：2026-12-03 16:49

## POST /api/games/:id/comments
- HTTP 方法：POST
- 请求参数：Header `Authorization: Bearer <token>`；路径参数 `id`；JSON Body（content 非空且 ≤500 字）：
```json
{ "content": "规则讲解很清楚，周末就约朋友玩一局。" }
```
- 请求示例：`POST http://localhost:9311/api/games/1/comments`
- 响应格式（JSON，返回新评论对象）：
```json
{
  "code": 0,
  "msg": "评论发表成功",
  "data": {
    "zhang_id": 9,
    "zhang_content": "规则讲解很清楚，周末就约朋友玩一局。",
    "zhang_created_at": "2026-12-03T08:52:00.000Z",
    "zhang_username": "admin",
    "zhang_nickname": "管理员",
    "zhang_avatar": ""
  }
}
```
- 错误示例：`{"code":400,"msg":"评论内容不能为空","data":null}`；`{"code":401,"msg":"请先登录","data":null}`
- 修改时间：2026-12-03 16:49

## DELETE /api/comments/:id
- HTTP 方法：DELETE
- 请求参数：Header `Authorization: Bearer <token>`；路径参数 `id`
- 请求示例：`DELETE http://localhost:9311/api/comments/9`
- 响应格式（JSON，仅评论作者或管理员可删除）：
```json
{ "code": 0, "msg": "评论删除成功", "data": null }
```
- 错误示例：`{"code":403,"msg":"只能删除自己的评论","data":null}`；`{"code":404,"msg":"评论不存在","data":null}`
- 修改时间：2026-12-03 16:49

## GET /api/favorites
- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <token>`
- 请求示例：`GET http://localhost:9311/api/favorites`
- 响应格式（JSON，返回该用户收藏的桌游数组）：
```json
{
  "code": 0,
  "msg": "获取收藏列表成功",
  "data": [
    {
      "zhang_id": 5,
      "zhang_name": "国际象棋",
      "zhang_region": "世界",
      "zhang_cover": "images/zhang_game_chess.jpg",
      "zhang_views": 742,
      "zhang_category_name": "竞技赛事",
      "zhang_favorite_count": 1,
      "zhang_favorited_at": "2026-12-02T09:10:00.000Z"
    }
  ]
}
```
- 错误示例：`{"code":401,"msg":"请先登录","data":null}`
- 修改时间：2026-12-03 16:49

## POST /api/favorites/:gameId
- HTTP 方法：POST
- 请求参数：Header `Authorization: Bearer <token>`；路径参数 `gameId`
- 请求示例：`POST http://localhost:9311/api/favorites/1`
- 响应格式（JSON，重复收藏幂等返回成功）：
```json
{ "code": 0, "msg": "收藏成功", "data": { "favorited": true } }
```
- 错误示例：`{"code":404,"msg":"桌游不存在","data":null}`
- 修改时间：2026-12-03 16:49

## DELETE /api/favorites/:gameId
- HTTP 方法：DELETE
- 请求参数：Header `Authorization: Bearer <token>`；路径参数 `gameId`
- 请求示例：`DELETE http://localhost:9311/api/favorites/1`
- 响应格式（JSON）：
```json
{ "code": 0, "msg": "已取消收藏", "data": { "favorited": false } }
```
- 修改时间：2026-12-03 16:49

## GET /api/admin/stats
- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <admin token>`
- 请求示例：`GET http://localhost:9311/api/admin/stats`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "games": 8,
    "users": 8,
    "comments": 8,
    "favorites": 8,
    "regionStats": [{ "name": "中国", "value": 4 }, { "name": "世界", "value": 4 }],
    "difficultyStats": [{ "name": "中等", "value": 4 }, { "name": "低", "value": 3 }, { "name": "高", "value": 1 }],
    "categoryStats": [{ "name": "棋类对弈", "value": 2 }]
  }
}
```
- 错误示例：`{"code":403,"msg":"无权访问，仅管理员可操作","data":null}`（HTTP 403）
- 修改时间：2026-12-03 16:49

## GET /api/admin/games
- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <admin token>`；Query `keyword`、`page`（默认 1）、`pageSize`（默认 8，最大 30）
- 请求示例：`GET http://localhost:9311/api/admin/games?keyword=棋&page=1&pageSize=5`
- 响应格式（JSON，列表含分类名与全部字段）：
```json
{
  "code": 0,
  "msg": "获取桌游列表成功",
  "data": {
    "list": [
      {
        "zhang_id": 1,
        "zhang_name": "中国象棋",
        "zhang_category_id": 1,
        "zhang_category_name": "棋类对弈",
        "zhang_cover": "images/zhang_game_xiangqi.jpg",
        "zhang_views": 1287,
        "zhang_favorite_count": 1
      }
    ],
    "total": 4,
    "page": 1,
    "pageSize": 5
  }
}
```
- 修改时间：2026-12-03 16:49

## POST /api/admin/games
- HTTP 方法：POST
- 请求参数：Header `Authorization: Bearer <admin token>`；JSON Body（除 year / en_name / cover 外均为必填）：
```json
{
  "name": "卡坦岛",
  "en_name": "Catan",
  "region": "世界",
  "players": "3-4 人",
  "duration": "60-120 分钟",
  "difficulty": "中等",
  "year": "1995 年",
  "summary": "掷骰子获取资源，交易并建设聚落的经典经营桌游。",
  "rules": "每回合掷骰产出资源，玩家之间可自由交易，用资源修建道路、聚落与城市，先达到 10 分者获胜。",
  "history": "1995 年由 Klaus Teuber 设计，是推动现代桌面游戏走向大众的代表作。",
  "category_id": 4,
  "cover": "images/zhang_game_catan.jpg"
}
```
- 请求示例：`POST http://localhost:9311/api/admin/games`
- 响应格式（JSON，返回新建桌游，含分类名与收藏数）：
```json
{
  "code": 0,
  "msg": "桌游创建成功",
  "data": {
    "zhang_id": 9,
    "zhang_name": "卡坦岛",
    "zhang_category_id": 4,
    "zhang_category_name": "交易经营",
    "zhang_views": 0,
    "zhang_favorite_count": 0
  }
}
```
- 错误示例：`{"code":400,"msg":"桌游名称不能为空","data":null}`
- 修改时间：2026-12-03 16:49

## PUT /api/admin/games/:id
- HTTP 方法：PUT
- 请求参数：Header `Authorization: Bearer <admin token>`；路径参数 `id`；JSON Body 同 POST /api/admin/games
- 请求示例：`PUT http://localhost:9311/api/admin/games/9`
- 响应格式（JSON）：
```json
{ "code": 0, "msg": "桌游更新成功", "data": { "zhang_id": 9, "zhang_name": "卡坦岛（修订）" } }
```
- 错误示例：`{"code":404,"msg":"桌游不存在","data":null}`；`{"code":400,"msg":"分类不存在","data":null}`
- 修改时间：2026-12-03 16:49

## DELETE /api/admin/games/:id
- HTTP 方法：DELETE
- 请求参数：Header `Authorization: Bearer <admin token>`；路径参数 `id`
- 请求示例：`DELETE http://localhost:9311/api/admin/games/9`
- 响应格式（JSON，同时删除该桌游的评论与收藏）：
```json
{ "code": 0, "msg": "桌游删除成功", "data": null }
```
- 错误示例：`{"code":404,"msg":"桌游不存在","data":null}`
- 修改时间：2026-12-03 16:49

## GET /api/admin/categories
- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <admin token>`；Query `keyword`、`page`、`pageSize`
- 请求示例：`GET http://localhost:9311/api/admin/categories?keyword=棋&page=1&pageSize=5`
- 响应格式（JSON，含 zhang_game_count）：
```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "list": [
      {
        "zhang_id": 1,
        "zhang_name": "棋类对弈",
        "zhang_en_name": "Category of Chess",
        "zhang_desc": "以棋盘为战场……",
        "zhang_sort": 1,
        "zhang_created_at": "2026-11-20T01:00:00.000Z",
        "zhang_game_count": 2
      }
    ],
    "total": 8,
    "page": 1,
    "pageSize": 5
  }
}
```
- 修改时间：2026-12-03 16:49

## POST /api/admin/categories
- HTTP 方法：POST
- 请求参数：Header `Authorization: Bearer <admin token>`；JSON Body（name 必填）：
```json
{ "name": "策略经营", "en_name": "Strategy", "desc": "强调资源规划与长期布局的桌游。", "sort": 9 }
```
- 请求示例：`POST http://localhost:9311/api/admin/categories`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "分类创建成功",
  "data": { "zhang_id": 9, "zhang_name": "策略经营", "zhang_en_name": "Strategy", "zhang_desc": "强调资源规划与长期布局的桌游。", "zhang_sort": 9 }
}
```
- 错误示例：`{"code":409,"msg":"分类名称已存在","data":null}`
- 修改时间：2026-12-03 16:49

## PUT /api/admin/categories/:id
- HTTP 方法：PUT
- 请求参数：Header `Authorization: Bearer <admin token>`；路径参数 `id`；JSON Body 同 POST /api/admin/categories
- 请求示例：`PUT http://localhost:9311/api/admin/categories/9`
- 响应格式（JSON）：
```json
{ "code": 0, "msg": "分类更新成功", "data": { "zhang_id": 9, "zhang_name": "策略经营（修订）" } }
```
- 错误示例：`{"code":404,"msg":"分类不存在","data":null}`
- 修改时间：2026-12-03 16:49

## DELETE /api/admin/categories/:id
- HTTP 方法：DELETE
- 请求参数：Header `Authorization: Bearer <admin token>`；路径参数 `id`
- 请求示例：`DELETE http://localhost:9311/api/admin/categories/9`
- 响应格式（JSON）：
```json
{ "code": 0, "msg": "分类删除成功", "data": null }
```
- 错误示例：`{"code":400,"msg":"该分类下还有桌游，不可删除","data":null}`；`{"code":404,"msg":"分类不存在","data":null}`
- 修改时间：2026-12-03 16:49

## GET /api/admin/users
- HTTP 方法：GET
- 请求参数：Header `Authorization: Bearer <admin token>`；Query `keyword`、`page`、`pageSize`
- 请求示例：`GET http://localhost:9311/api/admin/users?keyword=zhang&page=1&pageSize=10`
- 响应格式（JSON，不返回密码）：
```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "list": [
      {
        "zhang_id": 2,
        "zhang_username": "zhangzixuan",
        "zhang_nickname": "张梓轩",
        "zhang_avatar": "",
        "zhang_bio": "热爱中国象棋与围棋……",
        "zhang_role": "user",
        "zhang_created_at": "2026-11-21T02:15:00.000Z"
      }
    ],
    "total": 8,
    "page": 1,
    "pageSize": 10
  }
}
```
- 修改时间：2026-12-03 16:49

## PUT /api/admin/users/:id
- HTTP 方法：PUT
- 请求参数：Header `Authorization: Bearer <admin token>`；路径参数 `id`；JSON Body（password 有值才更新，MD5 存储）：
```json
{ "nickname": "新昵称", "role": "user", "password": "newpass123" }
```
- 请求示例：`PUT http://localhost:9311/api/admin/users/8`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "用户更新成功",
  "data": {
    "zhang_id": 8,
    "zhang_username": "uno_master",
    "zhang_nickname": "新昵称",
    "zhang_role": "user",
    "zhang_created_at": "2026-12-02T08:25:00.000Z"
  }
}
```
- 错误示例：`{"code":400,"msg":"角色只能是 user 或 admin","data":null}`；`{"code":404,"msg":"用户不存在","data":null}`
- 修改时间：2026-12-03 16:49

## DELETE /api/admin/users/:id
- HTTP 方法：DELETE
- 请求参数：Header `Authorization: Bearer <admin token>`；路径参数 `id`
- 请求示例：`DELETE http://localhost:9311/api/admin/users/8`
- 响应格式（JSON，同时删除其评论与收藏；禁止删除自己与最后一个管理员）：
```json
{ "code": 0, "msg": "用户删除成功", "data": null }
```
- 错误示例：`{"code":400,"msg":"不能删除当前登录账号","data":null}`；`{"code":400,"msg":"不能删除最后一个管理员","data":null}`
- 修改时间：2026-12-03 16:49

## POST /api/ai/chat
- HTTP 方法：POST
- 请求参数（JSON Body，messages 为 user / assistant 文本消息数组；服务端自动追加桌游小助手 system 提示词）：
```json
{ "messages": [{ "role": "user", "content": "推荐一款适合4人的桌游" }] }
```
- 请求示例：`POST http://localhost:9311/api/ai/chat`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "AI 回复成功",
  "data": { "reply": "为您首推《璀璨宝石》（Splendor）……" }
}
```
- 错误示例：`{"code":400,"msg":"messages 不能为空","data":null}`；`{"code":500,"msg":"AI 服务暂时不可用，请稍后重试","data":null}`
- 说明：服务端会 console.log 打印发送给大模型的完整 messages 与收到大模型的完整 reply
- 修改时间：2026-12-03 16:49

