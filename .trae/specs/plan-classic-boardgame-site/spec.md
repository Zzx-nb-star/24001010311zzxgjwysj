# 经典桌游介绍网页  Spec

## Why
基于《高级网页设计 I 三级项目实验指导书》完成一个 PC 端「经典桌游介绍网页」，在已有首页、桌游列表、桌游详情、iconfont 图标与桌游配图的基础上，补齐用户体系、搜索、评论收藏、后台管理（3 个实体 CRUD）、ECharts 数据统计与 AI 助手，形成可演示、可评分、可重建数据库的完整项目。

## What Changes
- 前台补齐为 8 个页面：首页、桌游图鉴（列表）、桌游详情、搜索、关于、登录、注册、个人中心（我的）。
- 后台新增 5 个页面：管理员登录、管理端首页（仪表盘）、桌游管理、分类管理、用户管理；管理端首页地址固定为 `http://localhost:9311/zhang_admin_index.html`，并在「我的」页面与首页导航中加入该地址入口。
- 数据库由 1 张表扩展为 5 张表：`zhang_boardgame`、`zhang_category`、`zhang_user`、`zhang_comment`、`zhang_favorite`，每表插入 ≥ 8 条真实业务数据；沿用 MySQL + `zhang_` 命名（说明文档中的 SQLite / `zhou_` 仅作示例，以 AGENTS.md 规范为准）。
- 后端新增登录鉴权（JWT + MD5 密码）、分类、评论、收藏、管理端 CRUD、统计、AI 对话代理等接口，统一 `/api/` 前缀与 `{ code, msg, data }` 响应格式。
- 前端补齐数据对接、搜索与加权排序算法、轮播、Tab、分页、返回顶部、收藏、评论、AI 悬浮助手、ECharts 统计图表，并继续将接口数据与错误输出到浏览器控制台。
- 按规范补齐记录文件：`zhangzixuan_prompt.md`（≥ 10 条）、`backend/zhang_interface.md`、`backend/zhang_database.md`、`sql/zhang_web_db.sql`、`readme.md`。

## Impact
- 影响能力：前台展示、用户与权限、搜索、评论与收藏、后台管理、数据统计、AI 问答、项目文档与数据库可重建性。
- 影响代码：
  - 前端：`frontend/*.html`、`frontend/css/*.css`、`frontend/js/*.js`、`frontend/fonts/*`、`frontend/images/*`
  - 后端：`backend/app.js`、`backend/routes/*`、`backend/controllers/*`、`backend/models/*`、`backend/middlewares/*`、`backend/config/*`、`backend/.env`、`backend/package.json`
  - 数据与文档：`backend/zhang_database.md`、`backend/zhang_interface.md`、`sql/zhang_web_db.sql`、`zhangzixuan_prompt.md`、`readme.md`、`start.bat`
- 技术约束：PC 端（1366–1920 宽），原生 HTML/CSS/JS，不引入第三方框架、CDN；ECharts、iconfont、图片全部本地化；端口 9311；后端开启全部跨域并静态托管 `frontend/`。

## ADDED Requirements

### Requirement: 前台页面结构（PC 端）
系统 SHALL 提供 8 个前台页面，统一顶部导航（首页 / 桌游图鉴 / 分类 / 搜索 / 关于 / 我的）与页脚，桌面端布局宽度 1200px 起，所有新建页面在 `frontend/index.html` 中提供超链接入口（文件名含 detail 的页面除外）。

#### Scenario: 导航可达
- **WHEN** 用户访问 `http://localhost:9311/index.html`
- **THEN** 可通过导航进入桌游图鉴、搜索、关于、登录/个人中心，且各页面顶部导航状态一致

#### Scenario: 页面不存在无关文件引用
- **WHEN** 打开任一前台页面并查看网络面板
- **THEN** 不出现任何外部 CDN、第三方库或框架请求，图标来自 `fonts/iconfont.css`，图片来自 `images/`

### Requirement: 首页（index.html）
系统 SHALL 在首页提供：轮播横幅（≥ 3 张，使用已下载配图）、站点数据概览、热门桌游推荐（≥ 8 条，来自接口）、分类 Tab 切换、后台管理入口，并保留 canvas 粒子背景动画。

#### Scenario: 轮播与推荐展示
- **WHEN** 打开首页
- **THEN** 横幅每 5 秒自动切换且支持圆点手动切换；热门推荐展示桌游封面、名称、人数、时长、难度，点击进入详情

#### Scenario: 管理端入口
- **WHEN** 打开首页或「我的」页面
- **THEN** 可见「管理端首页」入口，指向 `http://localhost:9311/zhang_admin_index.html`

### Requirement: 桌游图鉴（zhang_games.html）
系统 SHALL 依据分类、流派、难度、排序（默认 / 难度 / 人数）与关键字组合筛选桌游，卡片展示封面、名称、简介、元信息，并支持分页。

#### Scenario: 组合筛选
- **WHEN** 用户选择「中国」流派、难度「低」并输入关键字
- **THEN** 列表仅展示同时满足条件的桌游，控制台打印请求参数与响应数据

#### Scenario: 分页
- **WHEN** 结果超过每页 8 条
- **THEN** 显示分页控件，翻页后保持当前筛选条件

### Requirement: 桌游详情（zhang_games_detail.html）
系统 SHALL 通过 URL 参数 `?id=` 加载桌游详情，展示封面、名称、外文名、元信息、玩法规则、历史趣闻、相关推荐，并提供收藏按钮与评论区（评论需登录）。

#### Scenario: 详情加载
- **WHEN** 访问 `zhang_games_detail.html?id=1`
- **THEN** 展示对应桌游完整信息，浏览量 +1，控制台打印接口返回

#### Scenario: 评论
- **WHEN** 已登录用户在评论区提交非空评论
- **THEN** 评论写入数据库并即时追加到列表；未登录时提示先登录

### Requirement: 用户体系（登录 / 注册 / 个人中心）
系统 SHALL 提供注册、登录、个人中心页面；密码使用 MD5 存储；登录成功返回 JWT，前端存于 localStorage；个人中心展示昵称、头像、注册时间、我的收藏、我的评论，并提供后台管理入口（管理员可见管理端首页地址）。

#### Scenario: 注册与登录
- **WHEN** 用户提交不重复的用户名、密码、昵称完成注册，再用该账号登录
- **THEN** 接口返回 `code=0` 与 token，页面跳转个人中心并显示用户信息

#### Scenario: 鉴权保护
- **WHEN** 未登录用户访问 `/api/favorites` 或调用管理端接口
- **THEN** 返回 `code=401`（未登录）或 `code=403`（非管理员），前端提示并跳转登录页

### Requirement: 搜索（zhang_search.html）
系统 SHALL 提供关键字搜索桌游，支持热门搜索词、搜索历史（localStorage，最多 10 条）、结果计数与空结果提示，并使用项目自研加权算法排序（名称命中权重 > 英文名 > 简介 > 规则）。

#### Scenario: 搜索与历史
- **WHEN** 输入「棋」并回车
- **THEN** 结果按加权得分从高到低展示，「棋」写入搜索历史，刷新页面后历史仍存在

### Requirement: 关于页面（zhang_about.html）
系统 SHALL 展示项目名称、项目类别、作者姓名学号、技术栈说明与数据来源说明，风格与其他页面一致。

### Requirement: 后台管理（5 个页面）
系统 SHALL 提供管理员登录、管理端首页仪表盘、桌游管理、分类管理、用户管理页面；管理端首页地址为 `http://localhost:9311/zhang_admin_index.html`；所有管理接口需管理员 token。

#### Scenario: 管理员登录
- **WHEN** 使用种子管理员账号登录
- **THEN** 返回管理员 token 并进入仪表盘；普通用户登录后台时提示无权限

#### Scenario: 实体 CRUD
- **WHEN** 管理员在桌游 / 分类 / 用户管理页进行新增、编辑、删除、按关键字搜索、分页
- **THEN** 数据实时更新，操作结果以统一 JSON 格式返回并输出到控制台；删除前有二次确认

#### Scenario: 仪表盘统计
- **WHEN** 打开管理端首页
- **THEN** 展示桌游数、用户数、评论数、收藏数 4 个统计卡片，以及流派分布饼图、难度分布柱状图（ECharts 本地文件渲染，数据来自统计接口）

### Requirement: AI 助手
系统 SHALL 在页面右下角提供「桌游小助手」悬浮对话面板，后端代理调用 SiliconFlow 的 `deepseek-ai/DeepSeek-V4-Flash` 模型；API Key 仅存 `backend/.env`；前端与后端均将发送/接收内容打印到控制台。

#### Scenario: 问答
- **WHEN** 用户询问「推荐适合 4 人的桌游」
- **THEN** 面板流式或一次性返回模型回答；断网/密钥缺失时返回友好错误提示

### Requirement: 数据与记录
系统 SHALL 提供 5 张数据表（每表 ≥ 8 条测试数据）、完整可重建 SQL 文件与接口文档；所有新增/修改接口与建表、改表、插入数据均追加记录。

#### Scenario: 新机器重建
- **WHEN** 在新环境依次执行 `sql/zhang_web_db.sql`（或按 `backend/zhang_database.md` 顺序执行）
- **THEN** 数据库结构与测试数据完整可重现，后端启动后所有页面正常取数

#### Scenario: 接口文档完整
- **WHEN** 查看 `backend/zhang_interface.md`
- **THEN** 每个接口包含路径、方法、请求参数示例、响应 JSON 示例与修改时间

## MODIFIED Requirements

### Requirement: 桌游数据接口
`GET /api/games` 由「返回全部桌游」扩展为支持 `keyword`、`categoryId`、`region`、`difficulty`、`sort`、`page`、`pageSize` 查询参数，返回 `{ list, total, page, pageSize }`；`GET /api/games/:id` 返回内容增加封面、分类、浏览量、收藏数，并在请求时浏览量 +1。

### Requirement: 首页脚本
`frontend/js/zhang_main.js` 的 canvas 粒子背景保留，首页新增交互拆分到 `frontend/js/zhang_home.js`，避免单文件职责混杂；分页、轮播、Tab、返回顶部等交互统一封装在 `frontend/js/zhang_common.js`。

### Requirement: 数据库结构
`zhang_boardgame` 表新增 `zhang_category_id`、`zhang_cover`、`zhang_views` 字段并更新已有 8 条数据；原 `zhang_region` 保留作为「流派」筛选维度。

## REMOVED Requirements
### Requirement: 无
**Reason**: 本次为增量建设，不删除既有页面与接口；`frontend/database.html` 保留为本地数据库连通性自测页，不放入正式导航。
**Migration**: 不涉及。
