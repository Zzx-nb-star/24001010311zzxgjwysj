<!-- 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->
# 经典桌游介绍

- 学号：24001010311
- 姓名：张梓轩
- 项目类别：模仿

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（frontend/）
- 后端：Node.js + Express，RESTful + MVC，接口统一 `/api/` 前缀，端口 9311
- 数据库：MySQL（凭据见 `backend/.env`，不入库）

## 目录结构

```
.
├── frontend/            # 前端静态页面（由 Express 托管）
│   ├── index.html       # 首页：项目信息 + 页面导航
│   ├── zhang_games.html        # 桌游图鉴列表页（接口驱动）
│   ├── zhang_games_detail.html # 桌游详情页（接口驱动）
│   ├── database.html           # 数据库连接测试页（接口驱动）
│   ├── css/             # 样式（zhang_main.css / zhang_games.css）
│   ├── js/              # 脚本（zhang_main.js 背景动画等）
│   ├── fonts/           # iconfont 图标文件
│   └── images/          # 图片资源
├── backend/             # 后端服务
│   ├── app.js           # 入口：跨域、静态托管、/api 路由
│   ├── routes/          # 路由层
│   ├── controllers/     # 控制层
│   ├── models/          # 数据层
│   ├── config/          # 数据库连接池
│   ├── .env             # 数据库凭据（已被 .gitignore 排除）
│   ├── zhang_interface.md
│   └── zhang_database.md
└── zhangzixuan_prompt.md
```

## 启动方式

```bash
cd backend
npm i            # 或 cnpm i
npm start
```

浏览器访问：<http://localhost:9311>

Windows 下也可直接双击根目录的 `start.bat`：自动启动服务并打开前端首页（文件以 GBK + CRLF 保存，避免控制台中文乱码）。

## 接口一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/health | 服务健康检查 |
| GET | /api/games | 桌游列表 |
| GET | /api/games/:id | 桌游详情 |
| POST | /api/db/test | MySQL 连接测试 |

## 统一响应格式

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```
