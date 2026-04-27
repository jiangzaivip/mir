import type { CharacterClass, ServerInfo } from '../types/game';

export const servers: ServerInfo[] = [
  { id: 'ly-1', name: '烈焰1服', recommended: true, status: 'smooth' },
];

export const characters: CharacterClass[] = [
  {
    id: 'warrior',
    name: '战士',
    roleName: '战神·无双',
    tags: '近战 · 物理 · 高防',
    description: '近战物理 · 高防高血 · 冲锋陷阵',
    level: 50,
    power: 36856,
    color: '#ffb33e',
    element: '烈焰剑气',
    weapon: '屠龙重刃',
    stats: [
      { label: '生命', value: 8520, max: 10000, color: '#d83a2e' },
      { label: '魔法', value: 720, max: 2000, color: '#2e82d8' },
      { label: '攻击', value: 950, max: 1200, color: '#ff9d24' },
      { label: '防御', value: 980, max: 1200, color: '#3bbf68' },
      { label: '命中', value: 120, max: 200, color: '#9b61ff' },
      { label: '闪避', value: 80, max: 200, color: '#28d7d7' },
    ],
  },
  {
    id: 'mage',
    name: '法师',
    roleName: '赤焰·灵月',
    tags: '远程 · 魔法 · 爆发',
    description: '烈焰法术 · 群体伤害 · 高爆输出',
    level: 50,
    power: 32980,
    color: '#ff4949',
    element: '陨火焚城',
    weapon: '炎魂法杖',
    stats: [
      { label: '生命', value: 5200, max: 10000, color: '#d83a2e' },
      { label: '魔法', value: 3600, max: 4000, color: '#2e82d8' },
      { label: '攻击', value: 1280, max: 1500, color: '#ff9d24' },
      { label: '防御', value: 520, max: 1200, color: '#3bbf68' },
      { label: '命中', value: 150, max: 200, color: '#9b61ff' },
      { label: '闪避', value: 95, max: 200, color: '#28d7d7' },
    ],
  },
  {
    id: 'taoist',
    name: '道士',
    roleName: '玄符·青冥',
    tags: '辅助 · 召唤 · 毒符',
    description: '治疗召唤 · 持续消耗 · 团队辅助',
    level: 50,
    power: 34120,
    color: '#59d071',
    element: '玄灵符阵',
    weapon: '镇魂幡',
    stats: [
      { label: '生命', value: 6900, max: 10000, color: '#d83a2e' },
      { label: '魔法', value: 2480, max: 4000, color: '#2e82d8' },
      { label: '攻击', value: 780, max: 1500, color: '#ff9d24' },
      { label: '防御', value: 760, max: 1200, color: '#3bbf68' },
      { label: '命中', value: 130, max: 200, color: '#9b61ff' },
      { label: '闪避', value: 130, max: 200, color: '#28d7d7' },
    ],
  },
];

export const quests: Array<[string, string]> = [
  ['[主线] 再战幽冥', '击败幽冥教主 (0/1)'],
  ['[支线] 装备强化', '强化任意装备至+5 (2/5)'],
];

export const skills = ['烈火剑法', '半月弯刀', '逐日剑法', '野蛮冲撞', '开天斩', '金创药'];
