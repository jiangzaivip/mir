# Rust 传奇游戏服务端计划

## 决策

项目不再对接 OpenMir2，改为自研 Rust 游戏服务端。

## 目标架构

```text
浏览器前端 Vite/React
  ↓ HTTP API / WebSocket
Rust Mir Server
  ├─ Account：登录、会话 token
  ├─ Character：角色列表、创建、删除、改名
  ├─ World：地图、坐标、场景对象
  ├─ Combat：普通攻击、技能、伤害、冷却
  ├─ Monster AI：刷怪、寻敌、攻击、掉落
  └─ Persistence：后续接 PostgreSQL / SQLite
```

## 第一阶段 API

- `GET /health`
- `GET /api/servers`
- `POST /api/login`
- `GET /api/characters`
- `POST /api/enter-game`

第一阶段先返回和前端 `MirClient` 一致的数据结构，让前端能从 Mock 平滑切换到真实 Rust 服务端。

## 第二阶段

- WebSocket 连接 `/ws/game`
- 客户端发送：移动、选中目标、普通攻击、释放技能、聊天
- 服务端广播：玩家状态、怪物状态、伤害、掉落、聊天、任务进度

## 第三阶段

- 数据库持久化
- 地图配置
- 怪物刷新配置
- 技能表、装备表、掉落表
- 管理后台 / GM 命令
