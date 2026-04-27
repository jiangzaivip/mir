# 第一阶段实施计划：原型静态还原

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** 先基于主人提供的原型图，搭建 Web 前端工程并完成登录页、角色选择页、战斗主界面的静态可交互原型。

**Architecture:** 使用 Vite + React + TypeScript 搭建前端，页面 UI 先用 DOM/CSS 实现，战斗场景第一阶段用背景层 + 绝对定位实体/HUD 模拟；后续再接 PixiJS 和 OpenMir2 网关。

**Tech Stack:** Vite, React, TypeScript, CSS Modules 或普通 CSS, 后续预留 PixiJS。

---

## Task 1: 初始化前端工程

**Objective:** 在 `/soft/mir` 创建可运行的 Vite React TypeScript 项目。

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles/global.css`
- Create: `vite.config.ts`
- Create: `tsconfig.json`

**Steps:**
1. 初始化 package.json。
2. 安装 React、Vite、TypeScript。
3. 创建入口文件。
4. 创建全局样式。
5. 配置 `npm run dev`、`npm run build`。

**Verification:**

Run:

```bash
npm install
npm run build
```

Expected: build 成功。

## Task 2: 建立页面路由和假数据状态

**Objective:** 先不引入复杂路由库，用本地状态实现登录页、角色选择页、游戏页切换。

**Files:**
- Modify: `src/App.tsx`
- Create: `src/data/mock.ts`
- Create: `src/types/game.ts`

**Steps:**
1. 定义 `PageKey = 'login' | 'character-select' | 'game'`。
2. 创建 mock 服务器、角色、任务、聊天、怪物数据。
3. App 内部维护当前页面状态。
4. 登录按钮切到角色选择。
5. 角色选择进入游戏切到游戏页。

**Verification:** 点击按钮能切换三页。

## Task 3: 实现暗黑传奇 UI 基础主题

**Objective:** 创建可复用的面板、按钮、输入框、属性条样式。

**Files:**
- Create: `src/components/ui/FantasyButton.tsx`
- Create: `src/components/ui/FantasyPanel.tsx`
- Create: `src/components/ui/FantasyInput.tsx`
- Create: `src/components/ui/StatBar.tsx`
- Create: `src/components/ui/ui.css`

**Steps:**
1. 实现红金主按钮。
2. 实现金属暗色面板。
3. 实现输入框。
4. 实现属性条。
5. 统一颜色变量。

**Verification:** 后续页面都复用这些组件。

## Task 4: 实现登录页静态还原

**Objective:** 根据 `docs/prototypes/login-mobile-v2.png` 和 `login-landscape-v1.png` 实现登录页。

**Files:**
- Create: `src/pages/LoginPage/LoginPage.tsx`
- Create: `src/pages/LoginPage/LoginPage.css`

**UI Requirements:**
- 标题：`烈焰远征`
- 副标题：`战火不熄 · 传奇永恒`
- 账号输入：`请输入账号`
- 密码输入：`请输入密码`
- 服务器选择：`烈焰1服（推荐）`
- 状态：绿色点 + `流畅`
- 主按钮：`进入游戏`
- 次按钮：`注册账号`、`找回密码`
- 公告：`【公告】全新服务器 '烈焰1服' 已开启，热血征程等你来战！`

**Verification:** 移动端 941×1672 和横屏 1672×941 下布局接近原型。

## Task 5: 实现角色选择页静态还原

**Objective:** 根据角色选择两张原型图实现三职业选择界面。

**Files:**
- Create: `src/pages/CharacterSelectPage/CharacterSelectPage.tsx`
- Create: `src/pages/CharacterSelectPage/CharacterSelectPage.css`

**UI Requirements:**
- 标题：`角色选择`
- 三职业：战士、法师、道士。
- 选中战士：显示 `近战 · 物理 · 高防`、`Lv.50`、`战斗力 36856`。
- 属性：生命、魔法、攻击、防御、命中、闪避。
- 装备预览 8 格。
- 底部按钮：创建、删除、进入游戏、改名、返回。

**Verification:** 点击左右箭头可切换职业信息，进入游戏按钮切到 GamePage。

## Task 6: 实现战斗主界面静态 HUD

**Objective:** 根据战斗界面原型实现主要 HUD 和假战斗场景。

**Files:**
- Create: `src/pages/GamePage/GamePage.tsx`
- Create: `src/pages/GamePage/GamePage.css`
- Create: `src/game/mockScene.ts`

**UI Requirements:**
- 角色状态：战神·无双、Lv.50、HP/MP、战力。
- 目标状态：血牙魔兽、Lv.45、HP。
- 小地图：熔岩废墟、坐标。
- 任务面板：主线、支线。
- 聊天栏：系统、世界消息。
- 底部技能栏：1-6 技能 / 药水。
- 右下：背包、角色。
- 画面中有玩家、怪物、伤害数字、剑气特效。

**Verification:** 页面视觉接近横屏战斗原型；窄屏时切换为竖屏移动布局。

## Task 7: 构建和截图验收

**Objective:** 确认第一阶段静态原型可运行可构建。

**Files:**
- Modify: as needed

**Steps:**
1. 运行 `npm run build`。
2. 若有浏览器工具，打开本地预览检查三页。
3. 修复布局明显问题。
4. 更新 README 运行说明。

**Verification:** build 成功，三页都可访问和切换。
