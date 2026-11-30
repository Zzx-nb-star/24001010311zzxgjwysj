# 接口记录（追加写入）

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
