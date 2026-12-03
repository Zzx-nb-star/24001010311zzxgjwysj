<!-- 姓名：张梓轩 | 学号：24001010311 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->
# 经典桌游介绍网页

- 学号：24001010311
- 姓名：张梓轩
- 项目类别：模仿
- 形态：PC 端网站（1366×768 / 1920×1080）

## 项目简介

展示 8 款中外经典桌游（中国象棋、围棋、五子棋、麻将、国际象棋、UNO、大富翁、狼人杀）的规则、历史与趣闻。前台支持浏览、搜索、收藏、评论与 AI 桌游助手；后台管理员可对桌游、分类、用户进行完整增删改查、搜索分页，并在仪表盘查看统计图表。

## 技术栈

- 前端：原生 HTML / CSS / JavaScript，无框架、无 CDN；ECharts 5.5.1 与 iconfont 均本地化
- 后端：Node.js + Express，RESTful + MVC，接口统一 `/api/` 前缀，端口 9311，全部跨域
- 数据库：MySQL（5 张表，读写分离于 models 层）
- 鉴权：MD5 密码 + JWT（Bearer Token）
- AI：SiliconFlow `deepseek-ai/DeepSeek-V4-Flash`，Key 仅存 `backend/.env`

## 页面清单

前台 8 页：

| 文件 | 页面 | 说明 |
| --- | --- | --- |
| index.html | 首页 | 轮播、数据概览、分类 Tab、热门推荐、管理端入口 |
| zhang_games.html | 桌游图鉴 | 分类/流派/难度/排序筛选、分页 |
| zhang_games_detail.html | 桌游详情 | `?id=` 传参、收藏、评论、相关推荐 |
| zhang_search.html | 搜索 | 热词、历史、前端加权排序 |
| zhang_about.html | 关于本站 | 项目与作者信息、技术栈 |
| zhang_login.html | 登录 | 表单校验、JWT 保存 |
| zhang_register.html | 注册 | MD5 密码、用户名查重 |
| zhang_profile.html | 个人中心（我的） | 资料编辑、我的收藏、我的评论、后台入口 |

管理端 5 页：

| 文件 | 页面 |
| --- | --- |
| zhang_admin_login.html | 管理员登录 |
| zhang_admin_index.html | 仪表盘（管理端首页） |
| zhang_admin_boardgame.html | 桌游管理 |
| zhang_admin_category.html | 分类管理 |
| zhang_admin_user.html | 用户管理 |

管理端首页地址：<http://localhost:9311/zhang_admin_index.html>（同时展示在首页导航与「我的」页面）。

## 目录结构

```
.
├── index.html / zhang_*.html      # 由 Express 托管的前端页面（frontend/）
├── frontend/
│   ├── css/                       # zhang_common.css 及页面样式
│   ├── js/                        # 公共脚本、页面脚本、echarts.min.js
│   ├── fonts/                     # iconfont 图标（13 个）
│   ├── images/                    # 9 张本地配图
│   └── database.html              # 数据库连通性自测页（不放入正式导航）
├── backend/
│   ├── app.js                     # 入口：跨域、静态托管、/api 路由、统一错误处理
│   ├── routes/                    # 路由层
│   ├── controllers/               # 控制层
│   ├── models/                    # 数据层
│   ├── middlewares/zhang_auth.js  # JWT 权限校验
│   ├── config/zhang_db.js         # MySQL 连接池
│   ├── .env                       # 数据库与 AI 配置（.gitignore 已排除）
│   ├── zhang_interface.md         # 接口文档
│   └── zhang_database.md          # 数据库演进记录
├── sql/zhang_web_db.sql           # 一键重建数据库
├── zhangzixuan_prompt.md          # AI 提示词记录
└── start.bat                      # Windows 一键启动（GBK + CRLF）
```

## 启动方式

1. 确认本机 MySQL 已启动，`backend/.env` 中 `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_NAME` 正确。
2. 初始化数据库（新机器执行一次）：

```bash
mysql -uroot -p --default-character-set=utf8mb4 < sql/zhang_web_db.sql
```

3. 安装依赖并启动：

```bash
cd backend
npm i        # 或 cnpm i
npm start
```

4. 浏览器访问 <http://localhost:9311>。

Windows 也可直接双击根目录 `start.bat`：自动安装依赖、启动服务并打开首页（文件以 GBK + CRLF 保存，避免控制台中文乱码）。

## 测试账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | admin | admin123 |
| 普通用户 | zhangzixuan | 123456 |

## 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | /api/auth/register / login | 注册、登录（返回 JWT） |
| GET/PUT | /api/auth/me | 当前用户资料 |
| GET | /api/categories | 分类列表 |
| GET | /api/games | 筛选、搜索、排序、分页 |
| GET | /api/games/:id | 详情（浏览量 +1） |
| GET | /api/games/:id/related | 相关推荐 |
| GET/POST | /api/games/:id/comments | 评论列表 / 发表评论 |
| GET | /api/favorites | 我的收藏 |
| POST/DELETE | /api/favorites/:gameId | 收藏 / 取消收藏 |
| GET | /api/admin/stats | 后台统计 |
| CRUD | /api/admin/games、categories、users | 后台三实体管理 |
| POST | /api/ai/chat | AI 桌游助手 |

完整参数与响应示例见 `backend/zhang_interface.md`。

## 统一响应格式

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```
