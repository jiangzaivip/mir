# 原型图拆解

更新时间：2026-04-26

## 原型图文件

已归档到：`/soft/mir/docs/prototypes/`

| 文件 | 尺寸 | 页面 | 说明 |
|---|---:|---|---|
| `login-landscape-v1.png` | 1672×941 | 登录页 | 横屏登录，标题、账号密码、服务器、公告栏 |
| `login-mobile-v2.png` | 941×1672 | 登录页 | 竖屏登录，移动端优先版 |
| `character-mobile-v1.png` | 941×1672 | 角色选择 | 竖屏角色选择，三职业卡片式布局 |
| `character-landscape-v2.png` | 1672×941 | 角色选择 | 横屏角色选择，三职业 + 右侧属性面板 |
| `game-mobile-v1.png` | 941×1672 | 战斗主界面 | 竖屏 ARPG 操作，摇杆 + 技能按钮 |
| `game-landscape-v2.png` | 1672×941 | 战斗主界面 | 横屏 ARPG 操作，底部技能栏 + 小地图 |

## 整体美术方向

- 暗黑传奇 / 魔幻攻城 / 炼狱废墟风格。
- 关键词：黑石、赤焰、黄金描边、青铜金属、恶魔雕像、城堡、锁链、岩浆、火星、战旗。
- UI 材质：深色半透明面板 + 金色 / 青铜描边 + 红色主按钮。
- 字体建议：标题用书法 / 金属质感字，正文用可读性强的中文黑体或思源黑体。
- 响应式：目前同时存在竖屏和横屏原型。建议优先实现竖屏移动端，再适配横屏 / PC。

## 页面 1：登录页

### 视觉结构

- 背景：暗黑城堡入口、恶魔雕像、火盆、飘散火星。
- 顶部：游戏 Logo `烈焰远征`，移动版有副标题 `战火不熄 · 传奇永恒`。
- 中央：登录面板。
- 底部：公告栏。

### 组件拆分

```text
LoginPage
  GameLogo
  LoginPanel
    AccountInput
    PasswordInput
    ServerSelect
    ServerStatus
    EnterGameButton
    RegisterButton
    ForgotPasswordButton
  AnnouncementBar
```

### 交互

- 输入账号。
- 输入密码。
- 密码显示 / 隐藏。
- 选择服务器。
- 查看服务器状态。
- 点击进入游戏。
- 注册账号。
- 找回密码。
- 查看更多公告。

### 后端数据需求

- 服务器列表：名称、推荐标识、状态、延迟、是否维护。
- 登录接口：账号、密码、服务器 ID。
- 公告列表。

## 页面 2：角色选择

### 视觉结构

- 背景：地下神殿 / 魔幻大厅 / 龙雕 / 火焰 / 锁链。
- 主体：战士、法师、道士三职业。
- 选中角色：高亮展示，显示等级、战力、属性、装备预览。
- 底部：创建、删除、改名、返回、进入游戏。

### 组件拆分

```text
CharacterSelectPage
  PageTitle
  CharacterStage
    CharacterModelCard / CharacterSprite
    SwitchArrowLeft
    SwitchArrowRight
  ClassInfoPanel
    ClassName
    ClassTags
    LevelAndPower
    StatBars
    EquipmentPreview
  CharacterActions
    CreateButton
    DeleteButton
    RenameButton
    BackButton
    EnterGameButton
```

### 职业

- 战士：近战、物理、高防、高血、冲锋陷阵。
- 法师：远程、魔法、爆发、火焰技能。
- 道士：辅助、召唤、治疗、毒符 / 灵兽。

### 后端数据需求

- 角色列表。
- 角色等级、战力、职业、外观、属性。
- 装备预览。
- 创建角色、删除角色、改名。
- 选择角色进入游戏。

## 页面 3：战斗主界面

### 视觉结构

- 场景：等距 / 斜 45° 暗黑地图，黑石地砖、岩浆裂缝、火焰、怪物。
- 玩家：战士角色，名字 `战神·无双`，血条。
- 怪物：血魔战士、血魔刀兵、血魔弓手、血牙魔兽等。
- 战斗特效：橙色剑气、伤害飘字。

### HUD 组件拆分

```text
GamePage
  GameCanvas / MapLayer
    TileMap
    PlayerEntity
    MonsterEntity
    SkillEffects
    FloatingDamageText
  PlayerStatusPanel
  TargetStatusPanel
  TopMenuButtons
  MiniMap
  QuestPanel
  ChatPanel
  Joystick / MovementControls
  SkillBar
  BagButton
  CharacterButton
```

### 竖屏布局重点

- 左下：虚拟摇杆。
- 右下：大攻击键 + 四个技能键。
- 左侧：任务面板。
- 底部：聊天栏。
- 右上：小地图。

### 横屏布局重点

- 底部中央：血蓝球 + 1~6 技能栏 + 经验条。
- 右下：背包 / 角色按钮。
- 左侧：任务面板。
- 顶部：角色状态、目标状态、小地图、地图 / 邮件 / 设置。

### 后端数据需求

- 玩家状态：HP、MP、等级、战力、经验、PK 模式。
- 地图：地图 ID、名称、坐标、障碍、出生点。
- 实体同步：玩家、怪物、NPC、掉落物。
- 行为：移动、攻击、释放技能、拾取、使用物品。
- 任务：任务列表、进度、完成状态。
- 聊天：系统、世界、行会、附近。

## 初期实现优先级

1. 建立前端工程和暗黑 UI 基础主题。
2. 先实现登录页静态还原。
3. 实现角色选择页静态还原。
4. 实现战斗主界面静态 HUD。
5. 做假数据状态管理，跑通页面切换。
6. 研究 OpenMir2 通信协议。
7. 接入登录 / 角色列表。
8. 接入地图与基础同步。

## 技术建议

### 前端框架

建议使用：`Vite + React + TypeScript`。

原因：

- 组件化适合大量 HUD/UI 面板。
- TypeScript 方便定义协议和游戏状态。
- React 生态适合后台 / 面板 / 表单。
- 游戏渲染可独立用 Canvas / PixiJS，不强绑 UI 框架。

### 渲染方案

分阶段：

1. 第一阶段：DOM/CSS 还原 UI，战斗场景先用背景图 + 绝对定位实体。
2. 第二阶段：接入 PixiJS，处理地图、角色、怪物、特效。
3. 第三阶段：优化资源加载、帧同步、动画和技能表现。

### 网关建议

如果 OpenMir2 后端是 TCP 私有协议：

```text
React Web 前端
  ↓ WebSocket / HTTP
Node.js Gateway
  ↓ TCP / OpenMir2 协议
OpenMir2 后端
```

Gateway 负责：

- WebSocket 会话。
- 账号登录转发。
- 协议编解码。
- 玩家状态同步。
- 心跳和断线重连。
- 浏览器友好的 JSON / 二进制消息封装。
