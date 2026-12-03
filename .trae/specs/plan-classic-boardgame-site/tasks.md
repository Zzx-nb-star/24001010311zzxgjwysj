# Tasks

- [x] Task 1: 扩展数据库与测试数据
  - [ ] SubTask 1.1: 新建 `zhang_category`、`zhang_user`、`zhang_comment`、`zhang_favorite` 四张表
  - [ ] SubTask 1.2: `zhang_boardgame` 增加 `zhang_category_id`、`zhang_cover`、`zhang_views` 字段，并回填 8 条已有数据的分类与封面
  - [ ] SubTask 1.3: 每张表插入 ≥ 8 条真实业务数据（管理员与普通用户密码为 MD5）
  - [ ] SubTask 1.4: 将所有 SQL 按执行顺序追加到 `backend/zhang_database.md`，并导出 `sql/zhang_web_db.sql`

- [x] Task 2: 后端鉴权与基础设施
  - [x] SubTask 2.1: 安装 `jsonwebtoken`，在 `.env` 增加 `JWT_SECRET`、AI 相关变量；`.gitignore` 保持忽略 `.env`
  - [x] SubTask 2.2: 编写 `backend/middlewares/zhang_auth.js`（登录校验、管理员校验）
  - [x] SubTask 2.3: 补充全局 404 / 500 JSON 错误处理与请求日志格式

- [x] Task 3: 后端桌游与分类接口
  - [x] SubTask 3.1: 改造 `GET /api/games` 支持 keyword / categoryId / region / difficulty / sort / page / pageSize
  - [x] SubTask 3.2: 改造 `GET /api/games/:id`（浏览量 +1，返回分类名、封面、收藏数）并新增 `GET /api/games/:id/related`
  - [x] SubTask 3.3: 新增 `GET /api/categories` 公共分类接口

- [x] Task 4: 后端用户、评论、收藏接口
  - [x] SubTask 4.1: `POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me`（MD5 + JWT）
  - [x] SubTask 4.2: `GET/POST /api/games/:id/comments`、`DELETE /api/comments/:id`（仅本人或管理员）
  - [x] SubTask 4.3: `GET /api/favorites`、`POST/DELETE /api/favorites/:gameId`

- [x] Task 5: 后端管理端接口
  - [x] SubTask 5.1: 桌游、分类、用户三组管理员 CRUD（含关键字搜索与分页）
  - [x] SubTask 5.2: `GET /api/admin/stats` 返回四类总量、流派分布、难度分布
  - [x] SubTask 5.3: `POST /api/ai/chat` 代理 SiliconFlow `deepseek-ai/DeepSeek-V4-Flash`，双向内容打印到控制台
  - [x] SubTask 5.4: 所有新接口追加到 `backend/zhang_interface.md`

- [x] Task 6: 前端公共层
  - [x] SubTask 6.1: 新增 `zhang_common.css` / `zhang_common.js`（导航、登录态、请求封装、返回顶部、Toast、页脚）
  - [x] SubTask 6.2: 新增 `zhang_auth.js`（token 读写、登录跳转、管理员判断）与 `zhang_ai.js`（悬浮助手）
  - [x] SubTask 6.3: 下载 ECharts 到 `frontend/js/echarts.min.js`，建立桌游名→`images/` 封面映射

- [x] Task 7: 首页改版
  - [x] SubTask 7.1: 保留 canvas 粒子背景，新增 3 张轮播、数据概览、热门推荐、分类 Tab
  - [x] SubTask 7.2: 首页导航与页脚加入「管理端首页」链接（`zhang_admin_index.html`）
  - [x] SubTask 7.3: 所有渲染数据与错误输出到控制台

- [x] Task 8: 列表页与详情页
  - [x] SubTask 8.1: `zhang_games.html` 增加分类/流派/难度/排序筛选、关键字、分页，卡片展示封面
  - [x] SubTask 8.2: `zhang_games_detail.html` 增加封面、收藏按钮、评论列表与表单、相关推荐

- [x] Task 9: 搜索页与关于页
  - [x] SubTask 9.1: `zhang_search.html`：热词、历史（localStorage）、结果列表、加权排序
  - [x] SubTask 9.2: `zhang_about.html`：项目信息、作者信息、技术栈与数据说明

- [x] Task 10: 登录、注册与个人中心
  - [x] SubTask 10.1: `zhang_login.html` / `zhang_register.html` 表单校验与接口对接
  - [x] SubTask 10.2: `zhang_profile.html` 用户信息、我的收藏、我的评论
  - [x] SubTask 10.3: 在「我的」页面显著位置加入管理端首页地址入口

- [x] Task 11: 管理端页面
  - [x] SubTask 11.1: `zhang_admin_login.html` 与登录态守卫
  - [x] SubTask 11.2: `zhang_admin_index.html` 统计卡片 + 饼图 + 柱状图（ECharts）
  - [x] SubTask 11.3: `zhang_admin_boardgame.html` / `zhang_admin_category.html` / `zhang_admin_user.html` 三套 CRUD（搜索、分页、弹窗表单、二次确认）

- [x] Task 12: 文档、记录与联调
  - [x] SubTask 12.1: 补写 `readme.md`、`start.bat` 校验、`.gitignore`
  - [x] SubTask 12.2: `zhangzixuan_prompt.md` 补足 ≥ 10 条记录
  - [x] SubTask 12.3: 启动服务，逐页验证接口与控制台输出，git 分阶段提交（≥ 3 次）

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3、Task 4、Task 5 依赖 Task 2
- Task 6 依赖 Task 1
- Task 7、Task 8、Task 9、Task 10、Task 11 依赖 Task 3、Task 4、Task 5、Task 6
- Task 11 依赖 Task 6.3（ECharts）
- Task 12 依赖 Task 7–11 全部完成
