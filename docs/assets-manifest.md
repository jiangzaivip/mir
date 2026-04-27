# 美术素材接入清单

目标：逐步用真实传奇 / OpenMir2 美术资源替换当前 CSS 占位表现。

## 目录约定

```text
public/assets/mir/
  backgrounds/
    login-fortress.webp
    character-temple.webp
    lava-ruins.webp
  characters/
    warrior-idle.webp
    mage-idle.webp
    taoist-idle.webp
  monsters/
    blood-warrior.webp
    blood-soldier.webp
    blood-archer.webp
    blood-beast.webp
  ui/
    panel-gold.png
    button-red.png
    frame-gold.png
    minimap-frame.png
    skill-frame.png
  icons/
    user.png
    lock.png
    eye.png
    bag.png
    role.png
    map.png
    mail.png
    settings.png
  skills/
    skill-1.png
    skill-2.png
    skill-3.png
    skill-4.png
    skill-5.png
    potion.png
```

## 当前状态

- 还没有真实素材文件。
- 已先用 CSS 绘制暗黑城堡、神殿、岩浆废墟、角色剪影、怪物、技能按钮。
- 后续主人提供素材包或 OpenMir2 客户端资源目录后，按上面路径落位。

## 接入策略

1. 保持 CSS 占位层作为 fallback。
2. 如果对应真实素材存在，页面优先使用真实图片。
3. 每次替换一组素材后执行 `npm run build`，主人可在 `mir.zcaiai.com` 查看。
