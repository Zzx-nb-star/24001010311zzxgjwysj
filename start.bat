@echo off
chcp 936 >nul
rem ============================================================
rem 姓名：张梓轩 ^| 学号：24001010311
rem 时间：2026-11-30 ^| 大模型：DeepSeek-V4.1-Flash
rem 说明：一键启动后端服务，并自动打开前端首页
rem 注意：本文件以 GBK(936) 编码保存，避免控制台中文乱码
rem ============================================================
setlocal
title 经典桌游介绍 - 张梓轩 24001010311

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 后重试。
  pause
  exit /b 1
)

cd /d "%~dp0backend"

if not exist "node_modules" (
  echo [提示] 首次运行，正在安装后端依赖...
  call npm i
  if errorlevel 1 (
    echo [提示] npm 安装失败，改用 cnpm 重试...
    call cnpm i
  )
)

echo [信息] 正在启动服务：http://localhost:9311
echo [信息] 关闭本窗口即可停止服务。
echo.

rem 延迟 2 秒后自动打开浏览器访问前端首页
start "" cmd /c "timeout /t 2 >nul & start http://localhost:9311"

node app.js

echo.
echo [信息] 服务已退出。
pause
