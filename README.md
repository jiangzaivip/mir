# mir

传奇 Web 项目工作目录。

## 项目定位

- 项目路径：`/soft/mir`
- 项目目标：重新制作网页版传奇，前端 + 自研 Rust 游戏服务端。
- 前端技术栈：Vite + React + TypeScript。
- 后端方向：不再对接 OpenMir2，改为使用 Rust 编写真正的传奇类游戏服务端。
- 当前阶段：美术还原、细节交互、真实素材接入、Rust 服务端雏形。
- 线上查看：`mir.zcaiai.com` 映射到 `/soft/mir/dist`。

## 快速启动前端

```bash
cd /soft/mir
npm install
npm run dev
```

构建发布：

```bash
npm run build
```

每次构建后，主人可以刷新：

```text
mir.zcaiai.com
```

## 快速启动 Rust 服务端

```bash
cd /soft/mir/server
cargo run
```

默认监听：

```text
http://127.0.0.1:8787
```

前端接真实 Rust 服务端构建：

```bash
cd /soft/mir
VITE_MIR_SERVER_URL=http://127.0.0.1:8787 npm run build
```

未设置 `VITE_MIR_SERVER_URL` 时，前端继续使用 Mock 模式，保证 `mir.zcaiai.com` 随时可预览。

## 已有页面

- 登录页：账号、密码、服务器状态、公告、服务器切换、弹窗。
- 角色选择页：战士 / 法师 / 道士，属性、装备预览、创建 / 删除 / 改名弹窗。
- 战斗主界面：战斗场景、HUD、小地图、任务、聊天、技能栏、目标切换、背包 / 角色抽屉。

## 前端 Client Facade

```text
src/api/types.ts
src/api/mockMirClient.ts
src/api/rustMirServerClient.ts
src/api/mirClient.ts
```

## Rust 服务端

```text
server/
```

第一阶段服务端目标：

1. HTTP API：服务器列表、登录、角色列表、进入游戏快照。
2. 内存态游戏世界：账号、角色、地图、怪物、任务、聊天。
3. 后续升级 WebSocket：移动、攻击、技能、怪物 AI、掉落、经验。
4. 再后续接数据库持久化。

## 真实素材

素材目录：

```text
public/assets/mir/
```

素材清单：

```text
docs/assets-manifest.md
```

后续需要图片素材时，直接调用本服务器 Codex 生成到 `public/assets/mir/...`。

## 原型资料

- 原型图：`docs/prototypes/`
- 原型拆解：`docs/prototype-breakdown.md`
- 第一阶段计划：`docs/plans/2026-04-26-phase1-static-prototype.md`

## 后续重点

1. 按设计图继续精修美术还原和细节交互。
2. 继续生成怪物、技能图标和 UI 切片素材。
3. 完善 Rust 服务端：账号、角色、战斗循环、地图、怪物 AI。
4. 前端从 Mock 逐步切换到 Rust 服务端真实数据。
