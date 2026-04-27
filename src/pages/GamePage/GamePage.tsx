import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent } from 'react';
import StatBar from '../../components/ui/StatBar';
import type { GameSnapshot } from '../../api/types';
import MirCombatRenderer from './MirCombatRenderer';
import './GamePage.css';

type Props = {
  snapshot: GameSnapshot | null;
  onBackCharacter: () => void;
};

type Point = { x: number; y: number };
type RenderPoint = Point & { moving: boolean; started: number; from: Point; to: Point; duration: number };
type Direction = 'down' | 'down-right' | 'right' | 'up-right' | 'up' | 'up-left' | 'left' | 'down-left';
type RoleClass = 'warrior' | 'mage' | 'taoist';
type MonsterKind = 'warrior' | 'archer' | 'beast';
type MonsterState = { name: string; kind: MonsterKind; x: number; y: number; hp: number; maxHp: number; level: number; aggro: boolean; elite?: boolean };
type FloatingText = { id: number; x: number; y: number; text: string; kind: 'damage' | 'loot' | 'move' | 'heal' | 'miss' | 'crit' | 'quest' };
type EquipmentRarity = 'normal' | 'rare' | 'epic' | 'legendary';
type EquipmentItem = { slot: string; name: string; rarity: EquipmentRarity; icon: string; stat: string; image: string };
type GroundDrop = { id: number; x: number; y: number; name: string; rarity: 'gold' | 'rare' | 'epic' | 'legendary'; icon?: string; beam?: boolean; image?: string };
type BagItem = { id: number; name: string; rarity: GroundDrop['rarity'] | 'normal'; icon: string; source?: 'drop' | 'quest' | 'supply'; image?: string };
type SkillFx = { id: number; x: number; y: number; className: string; label: string; fromX: number; fromY: number; beamLength: number; beamAngle: number };
type LootNotice = { id: number; name: string; rarity: GroundDrop['rarity'] | 'normal'; source: '掉落' | '拾取' | '任务' | '开箱' };
type ChestRevealReward = { name: string; rarity: BagItem['rarity']; icon: string; image?: string };
type ChestReveal = { id: number; name: string; rarity: BagItem['rarity']; icon: string; image?: string; bonus: string; rewards: ChestRevealReward[] };
type SummonedPet = Point & { active: boolean; name: string; hp: number; maxHp: number; target: number };
type DangerZone = Point & { id: number; radius: number; label: string; kind: 'claw' | 'elite' | 'arrow' };
type LootPillar = Point & { id: number; born: number; rarity: GroundDrop['rarity'] };
type SkillZone = Point & { id: number; born: number; kind: 'firewall' | 'poison' | 'blade'; label: string };

const fallback: GameSnapshot = {
  mapName: '熔岩废墟',
  coordinate: [98, 128],
  playerName: '战神·无双',
  hp: [12580, 12580],
  mp: [1280, 1280],
  power: 32856,
  quests: [['[主线] 再战幽冥', '击败幽冥教主 (0/1)'], ['[支线] 装备强化', '强化任意装备至+5 (2/5)']],
  chat: ['[系统] 欢迎来到《烈焰远征》！', '[世界] 风之子：有人一起打BOSS吗？'],
  monsters: ['血牙魔兽', '血魔战士', '血魔刀兵', '血魔弓手', '血魔战士', '血牙魔兽'],
};

const monsterSeeds: Array<Point & { kind: MonsterKind; level: number; hp: number; maxHp: number }> = [
  { x: 55, y: 45, kind: 'beast', level: 45, hp: 3560, maxHp: 9800 },
  { x: 64, y: 34, kind: 'warrior', level: 46, hp: 7600, maxHp: 10480 },
  { x: 43, y: 65, kind: 'warrior', level: 44, hp: 7200, maxHp: 8800 },
  { x: 68, y: 62, kind: 'archer', level: 43, hp: 6200, maxHp: 7600 },
  { x: 38, y: 41, kind: 'warrior', level: 42, hp: 5200, maxHp: 7000 },
  { x: 78, y: 45, kind: 'beast', level: 47, hp: 9300, maxHp: 11200 },
];
const equipmentIconByName: Record<string, string | undefined> = {
  '炼狱战斧': '/assets/mir/vendor/opengameart/equipment/mir-real-hammer.png',
  '战神盔甲': '/assets/mir/vendor/opengameart/equipment/mir-real-light-armor.png',
  '黑铁头盔': '/assets/mir/vendor/opengameart/equipment/mir-real-helm.png',
  '绿色项链': '/assets/mir/vendor/opengameart/equipment/mir-real-hood.png',
  '骑士手镯': '/assets/mir/vendor/opengameart/equipment/mir-real-bracelet.png',
  '阎罗手套': '/assets/mir/vendor/opengameart/equipment/mir-real-glove.png',
  '力量戒指': '/assets/mir/vendor/opengameart/equipment/mir-real-sword.png',
  '复活戒指': '/assets/mir/vendor/opengameart/equipment/mir-real-wand.png',
  '雷霆腰带': '/assets/mir/vendor/opengameart/equipment/mir-real-belt.png',
  '疾风靴': '/assets/mir/vendor/opengameart/equipment/mir-real-boots.png',
  '裁决碎片': '/assets/mir/vendor/opengameart/equipment/mir-real-sword.png',
  '恶魔长袍': '/assets/mir/vendor/opengameart/equipment/mir-real-robe.png',
  '魔杖': '/assets/mir/vendor/opengameart/equipment/mir-real-wand.png',
};
const baseLootTable: Array<{ name: string; rarity: GroundDrop['rarity']; icon?: string; beam?: boolean; image?: string }> = [
  { name: '金币 x1288', rarity: 'gold' },
  { name: '祝福油', rarity: 'rare', icon: '油' },
  { name: '黑铁矿', rarity: 'rare', icon: '矿', image: '/assets/mir/vendor/opengameart/equipment/mir-real-helm.png' },
  { name: '裁决碎片', rarity: 'epic', icon: '裁', beam: true, image: equipmentIconByName['裁决碎片'] },
  { name: '沃玛号角', rarity: 'epic', icon: '角', beam: true, image: '/assets/mir/vendor/opengameart/equipment/mir-real-wand.png' },
  { name: '炼狱战斧', rarity: 'legendary', icon: '斧', beam: true, image: equipmentIconByName['炼狱战斧'] },
  { name: '恶魔长袍', rarity: 'legendary', icon: '袍', beam: true, image: equipmentIconByName['恶魔长袍'] },
  { name: '魔杖', rarity: 'epic', icon: '杖', beam: true, image: equipmentIconByName['魔杖'] },
];
const equipmentSlots: EquipmentItem[] = [
  { slot: '武器', name: '炼狱战斧', rarity: 'legendary', icon: '斧', stat: '攻击 0-25', image: equipmentIconByName['炼狱战斧']! },
  { slot: '衣服', name: '战神盔甲', rarity: 'epic', icon: '甲', stat: '防御 5-12', image: equipmentIconByName['战神盔甲']! },
  { slot: '头盔', name: '黑铁头盔', rarity: 'rare', icon: '盔', stat: '魔御 2-3', image: equipmentIconByName['黑铁头盔']! },
  { slot: '项链', name: '绿色项链', rarity: 'epic', icon: '链', stat: '攻速 +1', image: equipmentIconByName['绿色项链']! },
  { slot: '左镯', name: '骑士手镯', rarity: 'rare', icon: '镯', stat: '攻击 2-2', image: equipmentIconByName['骑士手镯']! },
  { slot: '右镯', name: '阎罗手套', rarity: 'rare', icon: '镯', stat: '防御 0-4', image: equipmentIconByName['阎罗手套']! },
  { slot: '左戒', name: '力量戒指', rarity: 'epic', icon: '戒', stat: '攻击 0-6', image: equipmentIconByName['力量戒指']! },
  { slot: '右戒', name: '复活戒指', rarity: 'legendary', icon: '戒', stat: '濒死复活', image: equipmentIconByName['复活戒指']! },
  { slot: '腰带', name: '雷霆腰带', rarity: 'rare', icon: '带', stat: 'HP +180', image: equipmentIconByName['雷霆腰带']! },
  { slot: '靴子', name: '疾风靴', rarity: 'rare', icon: '靴', stat: '移速 +8%', image: equipmentIconByName['疾风靴']! },
];
const normalizeRarity = (rarity: string | undefined, fallback: GroundDrop['rarity'] = 'rare'): GroundDrop['rarity'] => {
  if (rarity === 'gold' || rarity === 'rare' || rarity === 'epic' || rarity === 'legendary') return rarity;
  if (rarity === 'normal') return fallback;
  return fallback;
};

const normalizeItemSource = (source: string | undefined): BagItem['source'] => {
  if (source === 'drop' || source === 'quest' || source === 'supply') return source;
  return 'supply';
};

const snapshotBagItem = (item: NonNullable<GameSnapshot['inventoryItems']>[number]): BagItem => ({
  id: item.id,
  name: item.name,
  rarity: item.rarity === 'normal' ? 'normal' : normalizeRarity(item.rarity, 'rare'),
  icon: item.icon || '装',
  source: normalizeItemSource(item.source),
  image: item.image ?? equipmentIconByName[item.name],
});

const snapshotGroundDrop = (item: NonNullable<GameSnapshot['groundDrops']>[number]): GroundDrop => ({
  id: item.id,
  x: item.x,
  y: item.y,
  name: item.name,
  rarity: normalizeRarity(item.rarity, 'rare'),
  icon: item.icon || '装',
  beam: item.beam,
  image: item.image ?? equipmentIconByName[item.name],
});

const snapshotLootPreview = (item: NonNullable<GameSnapshot['lootTable']>[number]): { name: string; rarity: GroundDrop['rarity']; icon?: string; beam?: boolean; image?: string } => ({
  name: item.name,
  rarity: normalizeRarity(item.rarity, 'rare'),
  icon: item.icon || undefined,
  beam: item.beam,
  image: item.image ?? equipmentIconByName[item.name],
});

const roleProfiles: Record<RoleClass, { name: string; label: string; title: string; hp: number; mp: number; power: number; buffs: string[]; skills: string[] }> = {
  warrior: { name: '战神·无双', label: '战士', title: '烈火剑法 · 半月弯刀', hp: 12580, mp: 1280, power: 32856, buffs: ['攻', '防', '烈'], skills: ['刺杀', '半月', '烈火', '开天', '野蛮', '太阳'] },
  mage: { name: '雷霆·法神', label: '法师', title: '雷电术 · 火墙 · 冰咆哮', hp: 6820, mp: 9680, power: 35210, buffs: ['盾', '雷', '火'], skills: ['雷电', '火墙', '冰咆', '疾光', '抗拒', '蓝药'] },
  taoist: { name: '玄天·道尊', label: '道士', title: '施毒术 · 灵魂火符 · 治愈术', hp: 9180, mp: 5260, power: 34118, buffs: ['毒', '隐', '愈'], skills: ['火符', '施毒', '召唤', '治愈', '幽灵', '太阳'] },
};
const skillClassMap: Record<RoleClass, string[]> = {
  warrior: ['fx-assassin', 'fx-halfmoon', 'fx-flame-slash', 'fx-sky-cleave', 'fx-savage', 'fx-potion'],
  mage: ['fx-lightning', 'fx-fire-wall', 'fx-ice-storm', 'fx-laser', 'fx-repulse', 'fx-potion'],
  taoist: ['fx-soul-charm', 'fx-poison', 'fx-summon', 'fx-heal-aura', 'fx-ghost-shield', 'fx-potion'],
};
const skillIconMap: Record<RoleClass, string[]> = {
  warrior: [
    '/assets/mir/skills/realmir/warrior-assassin-icon.webp',
    '/assets/mir/skills/realmir/warrior-halfmoon-icon.webp',
    '/assets/mir/skills/realmir/warrior-flame-icon.webp',
    '/assets/mir/skills/realmir/warrior-flame-icon.webp',
    '/assets/mir/skills/realmir/warrior-halfmoon-icon.webp',
    '/assets/mir/skills/realmir/taoist-heal-icon.webp',
  ],
  mage: [
    '/assets/mir/skills/realmir/mage-lightning-icon.webp',
    '/assets/mir/skills/realmir/mage-firewall-icon.webp',
    '/assets/mir/skills/realmir/mage-ice-icon.webp',
    '/assets/mir/skills/realmir/mage-lightning-icon.webp',
    '/assets/mir/skills/realmir/mage-ice-icon.webp',
    '/assets/mir/skills/realmir/taoist-heal-icon.webp',
  ],
  taoist: [
    '/assets/mir/skills/realmir/taoist-charm-icon.webp',
    '/assets/mir/skills/realmir/taoist-poison-icon.webp',
    '/assets/mir/skills/realmir/taoist-charm-icon.webp',
    '/assets/mir/skills/realmir/taoist-heal-icon.webp',
    '/assets/mir/skills/realmir/taoist-poison-icon.webp',
    '/assets/mir/skills/realmir/taoist-heal-icon.webp',
  ],
};
const roleEquipmentStats: Record<RoleClass, { setName: string; mastery: string; attack: string; defense: string; speed: string; special: string }> = {
  warrior: { setName: '雷霆战甲 6/10', mastery: '裁决系 · 烈火增伤', attack: '攻击 42-88', defense: '防御 26-51', speed: '攻速 +3', special: '烈火剑法伤害 +12%' },
  mage: { setName: '烈焰法袍 6/10', mastery: '骨玉系 · 雷火共鸣', attack: '魔法 39-92', defense: '魔御 31-58', speed: '施法 +4', special: '雷电/火墙范围 +10%' },
  taoist: { setName: '天尊道袍 6/10', mastery: '龙纹系 · 神兽强化', attack: '道术 36-84', defense: '防御 23-49', speed: '符速 +3', special: '神兽撕咬与治愈 +12%' },
};
const roleOrder: RoleClass[] = ['warrior', 'mage', 'taoist'];
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const easeOutCubic = (value: number) => 1 - Math.pow(1 - clamp(value, 0, 1), 3);
const lerpPoint = (from: Point, to: Point, t: number): Point => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
const makeRenderPoint = (from: Point, to: Point, duration = 680): RenderPoint => ({ ...from, moving: distance(from, to) > 0.45, started: performance.now(), from, to, duration });
const monsterAttackRange = (monster: Pick<MonsterState, 'kind' | 'elite'>) => monster.kind === 'archer' ? (monster.elite ? 26 : 23) : monster.elite ? 14 : 12;
const directionFromDelta = (dx: number, dy: number): Direction => {
  if (Math.abs(dx) < 1.5 && Math.abs(dy) < 1.5) return 'down';
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  if (angle >= -22.5 && angle < 22.5) return 'right';
  if (angle >= 22.5 && angle < 67.5) return 'down-right';
  if (angle >= 67.5 && angle < 112.5) return 'down';
  if (angle >= 112.5 && angle < 157.5) return 'down-left';
  if (angle >= 157.5 || angle < -157.5) return 'left';
  if (angle >= -157.5 && angle < -112.5) return 'up-left';
  if (angle >= -112.5 && angle < -67.5) return 'up';
  return 'up-right';
};

export default function GamePage({ snapshot, onBackCharacter }: Props) {
  const data = snapshot ?? fallback;
  const fieldRef = useRef<HTMLElement>(null);
  const textIdRef = useRef(0);
  const dropIdRef = useRef(0);
  const autoBattleRef = useRef(false);
  const aiTickRef = useRef(0);
  const [target, setTarget] = useState(0);
  const [cooldowns, setCooldowns] = useState<Record<number, number>>({});
  const [openPanel, setOpenPanel] = useState<'bag' | 'role' | 'chat' | null>(null);
  const [roleClass, setRoleClass] = useState<RoleClass>('warrior');
  const activeRole = roleProfiles[roleClass];
  const activeEquipmentStats = roleEquipmentStats[roleClass];
  const activeSkills = activeRole.skills;
  const [playerHp, setPlayerHp] = useState(activeRole.hp);
  const [playerMp, setPlayerMp] = useState(activeRole.mp);
  const [playerPos, setPlayerPos] = useState<Point>({ x: 49, y: 52 });
  const [renderPlayerPos, setRenderPlayerPos] = useState<RenderPoint>(() => makeRenderPoint({ x: 49, y: 52 }, { x: 49, y: 52 }, 1));
  const [destination, setDestination] = useState<Point | null>(null);
  const [direction, setDirection] = useState<Direction>('right');
  const [isMoving, setIsMoving] = useState(false);
  const [isAttacking, setIsAttacking] = useState(true);
  const [hitIndex, setHitIndex] = useState(0);
  const [autoBattle, setAutoBattle] = useState(false);
  const [pkMode, setPkMode] = useState<'和平' | '组队' | '行会' | '全体'>('和平');
  const [slainCount, setSlainCount] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [comboSeconds, setComboSeconds] = useState(0);
  const [comboDeadline, setComboDeadline] = useState(0);
  const [expPercent, setExpPercent] = useState(68.72);
  const [questRewardClaimed, setQuestRewardClaimed] = useState(false);
  const [inventoryItems, setInventoryItems] = useState<BagItem[]>(() => data.inventoryItems?.length ? data.inventoryItems.map(snapshotBagItem) : [
    { id: -101, name: '回城卷', rarity: 'normal', icon: '卷', source: 'supply' },
    { id: -102, name: '强效太阳水', rarity: 'rare', icon: '水', source: 'supply' },
    { id: -103, name: '随机传送石', rarity: 'rare', icon: '石', source: 'supply' },
  ]);
  const [drops, setDrops] = useState<GroundDrop[]>(() => data.groundDrops?.length ? data.groundDrops.map(snapshotGroundDrop) : [{ id: -1, x: 57, y: 56, name: '金币 x866', rarity: 'gold', icon: '金' }, { id: -2, x: 62, y: 58, name: '裁决碎片', rarity: 'epic', icon: '裁', beam: true, image: equipmentIconByName['裁决碎片'] }]);
  const activeLootTable = useMemo(() => data.lootTable?.length ? data.lootTable.map(snapshotLootPreview) : baseLootTable, [data.lootTable]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([{ id: 0, x: 56, y: 36, text: '-1526', kind: 'damage' }]);
  const [skillFx, setSkillFx] = useState<SkillFx[]>([{ id: 0, x: 54, y: 44, fromX: 49, fromY: 52, beamLength: 16, beamAngle: -28, className: 'fx-flame-slash', label: '烈火剑法' }]);
  const [lootNotices, setLootNotices] = useState<LootNotice[]>([{ id: -1, name: '裁决碎片', rarity: 'epic', source: '掉落' }]);
  const [chestReveal, setChestReveal] = useState<ChestReveal | null>(null);
  const [summonedPet, setSummonedPet] = useState<SummonedPet | null>(null);
  const [dangerZones, setDangerZones] = useState<DangerZone[]>([]);
  const [lootPillars, setLootPillars] = useState<LootPillar[]>([]);
  const [skillZones, setSkillZones] = useState<SkillZone[]>([]);
  const [recentHurts, setRecentHurts] = useState<Record<number, number>>({});
  const [playerHurtIndex, setPlayerHurtIndex] = useState(0);
  const [playerHurtUntil, setPlayerHurtUntil] = useState(0);
  const [combatLog, setCombatLog] = useState<string[]>(['[提示] 点击怪物攻击，开启自动可持续刷怪爆装']);
  const [monsters, setMonsters] = useState<MonsterState[]>(() => {
    const serverMonsters = data.worldMonsters;
    if (serverMonsters?.length) {
      return serverMonsters.map((monster) => ({
        name: monster.name,
        kind: monster.kind,
        x: monster.x,
        y: monster.y,
        hp: monster.hp,
        maxHp: monster.maxHp,
        level: monster.level,
        aggro: monster.aggro,
        elite: monster.elite,
      }));
    }
    return data.monsters.map((name, idx) => {
      const seed = monsterSeeds[idx] ?? monsterSeeds[0];
      const elite = idx === 1 || idx === 5;
      const maxHp = seed.maxHp + (elite ? 3200 : 0);
      return { name: elite ? `精英·${name}` : name, kind: seed.kind, x: seed.x, y: seed.y, hp: Math.min(maxHp, seed.hp + (elite ? 2200 : 0)), maxHp, level: seed.level + (elite ? 2 : 0), aggro: idx < 3 || elite, elite };
    });
  });

  useEffect(() => { autoBattleRef.current = autoBattle; }, [autoBattle]);

  useEffect(() => {
    if (!renderPlayerPos.moving) return undefined;
    let raf = 0;
    const tick = () => {
      const started = renderPlayerPos.started || performance.now();
      const duration = renderPlayerPos.duration || 680;
      const from = renderPlayerPos.from || { x: renderPlayerPos.x, y: renderPlayerPos.y };
      const to = renderPlayerPos.to || { x: renderPlayerPos.x, y: renderPlayerPos.y };
      const t = easeOutCubic((performance.now() - started) / duration);
      if (t >= 1) {
        setRenderPlayerPos((current) => ({ ...(current.to || to), moving: false, started: current.started, from: current.to || to, to: current.to || to, duration: current.duration || duration }));
        setIsMoving(false);
        return;
      }
      const nextPoint = lerpPoint(renderPlayerPos.from, renderPlayerPos.to, t);
      setRenderPlayerPos((current) => ({ ...current, x: nextPoint.x, y: nextPoint.y }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [renderPlayerPos.started, renderPlayerPos.moving]);

  useEffect(() => {
    if (!comboDeadline) {
      setComboSeconds(0);
      return undefined;
    }
    const tick = () => {
      const nextSeconds = Math.max(0, Math.ceil((comboDeadline - Date.now()) / 1000));
      setComboSeconds(nextSeconds);
      if (nextSeconds === 0) {
        setComboCount(0);
        setComboDeadline(0);
      }
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [comboDeadline]);

  const selectedMonster = monsters[target] ?? monsters[0];
  const aliveMonsters = monsters.filter((monster) => monster.hp > 0);
  const activePet = summonedPet?.active ? summonedPet : null;
  const playerDead = playerHp <= 0;
  const questKills = Math.min(slainCount, 12);
  const questReady = slainCount >= 12;
  const comboBonusTier = comboCount >= 10 ? '十连斩·极品爆率' : comboCount >= 6 ? '六连斩·经验翻涌' : comboCount >= 3 ? '三连斩·爆率预热' : '';
  const coordinate = useMemo<[number, number]>(() => [
    Math.round(data.coordinate[0] + playerPos.x - 49),
    Math.round(data.coordinate[1] + playerPos.y - 52),
  ], [data.coordinate, playerPos]);
  const canHitTarget = selectedMonster ? distance(playerPos, selectedMonster) < 15 : false;
  const mergedChat = useMemo(() => [...data.chat, ...combatLog].slice(-4), [data.chat, combatLog]);

  const pushText = (text: string, point: Point, kind: FloatingText['kind']) => {
    const id = ++textIdRef.current;
    setFloatingTexts((items) => [...items.filter((item) => item.id !== 0), { id, x: point.x, y: point.y, text, kind }]);
    window.setTimeout(() => setFloatingTexts((items) => items.filter((item) => item.id !== id)), 1250);
  };
  const pushSkillFx = (className: string, point: Point, label: string, from: Point = playerPos) => {
    const id = ++textIdRef.current;
    const dx = point.x - from.x;
    const dy = point.y - from.y;
    const beamLength = Math.max(8, Math.hypot(dx, dy) * 1.18);
    const beamAngle = Math.atan2(dy, dx) * 180 / Math.PI;
    setSkillFx((items) => [...items.filter((item) => item.id !== 0), { id, x: point.x, y: point.y, fromX: from.x, fromY: from.y, beamLength, beamAngle, className, label }]);
    window.setTimeout(() => setSkillFx((items) => items.filter((item) => item.id !== id)), 980);
  };
  const pushLog = (line: string) => setCombatLog((items) => [...items.slice(-3), line]);
  const pushLootNotice = (notice: Omit<LootNotice, 'id'>) => {
    const id = ++textIdRef.current;
    setLootNotices((items) => [{ id, ...notice }, ...items].slice(0, 4));
    window.setTimeout(() => setLootNotices((items) => items.filter((item) => item.id !== id)), 4200);
  };
  const pushDangerZone = (zone: Omit<DangerZone, 'id'>) => {
    const id = ++textIdRef.current;
    setDangerZones((items) => [...items.slice(-3), { id, ...zone }]);
    window.setTimeout(() => setDangerZones((items) => items.filter((item) => item.id !== id)), 920);
  };
  const pushLootPillar = (point: Point, rarity: GroundDrop['rarity']) => {
    if (rarity !== 'epic' && rarity !== 'legendary') return;
    const id = ++textIdRef.current;
    setLootPillars((items) => [...items.slice(-5), { id, x: point.x, y: point.y, rarity, born: performance.now() }]);
    window.setTimeout(() => setLootPillars((items) => items.filter((item) => item.id !== id)), 1500);
  };
  const pushSkillZone = (point: Point, kind: SkillZone['kind'], label: string) => {
    const id = ++textIdRef.current;
    setSkillZones((items) => [...items.slice(-5), { id, x: point.x, y: point.y, kind, label, born: performance.now() }]);
    window.setTimeout(() => setSkillZones((items) => items.filter((item) => item.id !== id)), 3250);
  };

  const moveTo = (point: Point) => {
    if (playerDead) {
      pushLog('[系统] 已倒地，点击原地复活后才能继续移动');
      return;
    }
    const next = { x: clamp(point.x, 14, 86), y: clamp(point.y, 25, 78) };
    setDirection(directionFromDelta(next.x - renderPlayerPos.x, next.y - renderPlayerPos.y));
    setDestination(next);
    setIsMoving(true);
    setRenderPlayerPos(makeRenderPoint({ x: renderPlayerPos.x, y: renderPlayerPos.y }, next, 680));
    setPlayerPos(next);
    setMonsters((items) => items.map((monster) => {
      if (monster.hp <= 0) return monster;
      const gap = distance(next, monster);
      if (gap > 18) return monster;
      const keepout = monster.kind === 'beast' ? 7.6 : monster.kind === 'archer' ? 6.8 : 7.2;
      const dx = monster.x - next.x;
      const dy = monster.y - next.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const push = keepout - gap;
      if (push <= 0) return monster;
      return {
        ...monster,
        aggro: true,
        x: clamp(monster.x + (dx / len) * push, 14, 86),
        y: clamp(monster.y + (dy / len) * push, 25, 78),
      };
    }));
    pushText('移动', next, 'move');
    pushLog(`[移动] ${data.playerName} 前往 (${Math.round(next.x)},${Math.round(next.y)})`);
  };

  const drinkPotion = () => {
    if (playerDead) return;
    const heal = 1680;
    setPlayerHp((value) => Math.min(activeRole.hp, value + heal));
    pushText(`+${heal}`, { x: playerPos.x + 3, y: playerPos.y - 8 }, 'heal');
    pushLog(`[药水] 使用强效太阳水，恢复 ${heal}`);
  };

  const summonDivineBeast = (targetIndex = target) => {
    const currentTarget = monsters[targetIndex] ?? selectedMonster;
    const spawn = { x: clamp(playerPos.x - 6, 14, 86), y: clamp(playerPos.y + 5, 25, 78) };
    const pet: SummonedPet = { ...spawn, active: true, name: '神兽', hp: 8800, maxHp: 8800, target: targetIndex };
    setSummonedPet(pet);
    pushSkillFx('fx-summon', currentTarget ? { x: currentTarget.x, y: currentTarget.y - 2 } : spawn, '召唤神兽', playerPos);
    pushText('神兽参战', spawn, 'quest');
    pushLog('[召唤] 道士召唤神兽参战，会贴近目标协助攻击');
  };

  const spawnDrop = (targetIndex: number, point: Point) => {
    const item = activeLootTable[(targetIndex + dropIdRef.current + (monsters[targetIndex]?.elite ? 3 : 0)) % activeLootTable.length];
    const id = ++dropIdRef.current;
    setDrops((items) => [...items.slice(-9), { id, x: point.x + (targetIndex % 2 ? 3 : -2), y: point.y + 5, name: item.name, rarity: item.rarity, icon: item.icon ?? (item.rarity === 'gold' ? '金' : '装'), beam: item.beam, image: item.image ?? equipmentIconByName[item.name] }]);
    pushLootPillar({ x: point.x + (targetIndex % 2 ? 3 : -2), y: point.y + 5 }, item.rarity);
    pushText(item.name, { x: point.x, y: point.y + 5 }, 'loot');
    pushLog(`[掉落] ${item.rarity === 'legendary' ? '传说光柱！' : item.rarity === 'epic' ? '极品！' : ''}${item.name} 掉在地上`);
    pushLootNotice({ name: item.name, rarity: item.rarity, source: '掉落' });
  };

  const pickupDrop = (drop: GroundDrop) => {
    setDrops((items) => items.filter((item) => item.id !== drop.id));
    const bagItem: BagItem = { id: drop.id, name: drop.name, rarity: drop.rarity, icon: drop.icon ?? (drop.rarity === 'gold' ? '金' : '装'), source: drop.name === '除魔宝箱' ? 'quest' : 'drop', image: drop.image ?? equipmentIconByName[drop.name] };
    setInventoryItems((items) => [bagItem, ...items].slice(0, 16));
    pushSkillFx(`fx-pickup-rune pickup-rune-${drop.rarity}`, { x: drop.x, y: drop.y }, '装备入包', playerPos);
    if (drop.rarity === 'epic' || drop.rarity === 'legendary') pushLootPillar(drop, drop.rarity);
    pushLog(`[拾取] ${drop.rarity === 'legendary' ? '传说装备入包：' : drop.rarity === 'epic' ? '极品装备入包：' : ''}获得 ${drop.name}`);
    pushText('入包', { x: drop.x, y: drop.y - 3 }, 'loot');
    pushLootNotice({ name: drop.name, rarity: drop.rarity, source: '拾取' });
  };

  const openTreasureChest = (bagId: number) => {
    const reward = activeLootTable[(dropIdRef.current + slainCount + 4) % activeLootTable.length];
    const bonusRewards = [
      reward,
      { name: '金币 x2888', rarity: 'gold' as const, icon: '金' },
      { name: slainCount >= 12 ? '祝福油' : '黑铁矿', rarity: 'rare' as const, icon: slainCount >= 12 ? '油' : '矿', image: equipmentIconByName['黑铁矿'] },
    ];
    const rewardItems: BagItem[] = bonusRewards.map((item) => ({
      id: ++dropIdRef.current,
      name: item.name,
      rarity: item.rarity,
      icon: item.icon ?? (item.rarity === 'gold' ? '金' : '装'),
      source: 'quest',
      image: item.image ?? equipmentIconByName[item.name],
    }));
    const rewardItem = rewardItems[0];
    setInventoryItems((items) => [...rewardItems, ...items.filter((item) => item.id !== bagId)].slice(0, 16));
    pushSkillFx('fx-treasure-open treasure-open', { x: playerPos.x, y: playerPos.y + 4 }, '宝箱爆开');
    pushLootPillar({ x: playerPos.x, y: playerPos.y + 4 }, reward.rarity);
    pushText(`开箱：${reward.name} +${bonusRewards.length - 1}`, { x: playerPos.x + 4, y: playerPos.y - 15 }, reward.rarity === 'legendary' || reward.rarity === 'epic' ? 'quest' : 'loot');
    pushLog(`[宝箱] 打开除魔宝箱，获得 ${bonusRewards.map((item) => item.name).join('、')}`);
    pushLootNotice({ name: reward.name, rarity: reward.rarity, source: '开箱' });
    bonusRewards.slice(1).forEach((item) => pushLootNotice({ name: item.name, rarity: item.rarity, source: '开箱' }));
    setChestReveal({
      id: rewardItem.id,
      name: reward.name,
      rarity: rewardItem.rarity,
      icon: rewardItem.icon,
      image: rewardItem.image,
      bonus: reward.rarity === 'legendary' ? '传说爆光 · 战力飙升' : reward.rarity === 'epic' ? '极品掉落 · 可装备/可强化' : reward.rarity === 'rare' ? '稀有材料 · 强化备用' : '金币收益 · 自动入包',
      rewards: rewardItems.map((item) => ({ name: item.name, rarity: item.rarity, icon: item.icon, image: item.image })),
    });
    window.setTimeout(() => setChestReveal((item) => item?.id === rewardItem.id ? null : item), 5200);
  };

  const reviveMonster = (targetIndex: number) => {
    window.setTimeout(() => setMonsters((items) => items.map((item, idx) => idx === targetIndex ? {
      ...item,
      hp: item.maxHp,
      x: clamp(32 + ((targetIndex * 11 + dropIdRef.current * 7) % 45), 20, 82),
      y: clamp(31 + ((targetIndex * 9 + dropIdRef.current * 5) % 38), 28, 74),
      aggro: true,
    } : item)), 2600);
  };

  const handleMonsterKillRewards = (targetIndex: number, monster: MonsterState, source: string) => {
    setComboCount((value) => {
      const nextCombo = value + 1;
      if (nextCombo === 3 || nextCombo === 6 || nextCombo === 10) {
        pushText(`${nextCombo}连斩奖励`, { x: monster.x, y: monster.y - 23 }, 'quest');
        pushLootNotice({ name: nextCombo >= 10 ? '极品爆率提升' : nextCombo >= 6 ? '经验连斩加成' : '连斩奖励启动', rarity: nextCombo >= 10 ? 'legendary' : nextCombo >= 6 ? 'epic' : 'rare', source: '任务' });
      }
      return nextCombo;
    });
    setComboDeadline(Date.now() + 6500);
    setExpPercent((value) => Math.min(99.99, Number((value + (monster.elite ? 0.38 : 0.16)).toFixed(2))));
    setSlainCount((value) => {
      const next = value + 1;
      if (next === 12) {
        pushText('任务完成', { x: monster.x, y: monster.y - 18 }, 'quest');
        pushLog('[任务] 除魔卫道完成，可领取经验与宝箱奖励');
      }
      return next;
    });
    pushText(source === '持续技能' ? '持续击杀' : '击杀', { x: monster.x, y: monster.y - 13 }, 'crit');
    pushLog(`[击杀] ${source} 击倒 ${monster.name}，${monster.elite ? '精英爆率提升！' : '等待刷新'}`);
    spawnDrop(targetIndex, monster);
    reviveMonster(targetIndex);
  };

  const attackTarget = (skillName = '烈火斩', targetIndex = target) => {
    if (playerDead) return;
    const currentTarget = monsters[targetIndex];
    if (!currentTarget || currentTarget.hp <= 0) return;
    setTarget(targetIndex);
    const roleRange = roleClass === 'mage' ? 19 : roleClass === 'taoist' ? 18 : 15;
    if (distance(playerPos, currentTarget) > roleRange) {
      const gap = Math.max(1, distance(playerPos, currentTarget));
      const desiredGap = roleClass === 'warrior' ? 8 : 13;
      moveTo({
        x: currentTarget.x - ((currentTarget.x - playerPos.x) / gap) * desiredGap,
        y: currentTarget.y - ((currentTarget.y - playerPos.y) / gap) * desiredGap,
      });
      return;
    }
    const isCrit = skillName.includes('烈火') || skillName.includes('雷电') || skillName.includes('火符') || hitIndex % 5 === 4;
    const roleBase = roleClass === 'warrior' ? 760 : roleClass === 'mage' ? 1350 : 980;
    const damage = (skillName === '烈火斩' || skillName === '刺杀' ? 760 : roleBase) + targetIndex * 96 + (isCrit ? 680 : 0);
    const fxPoint = roleClass === 'warrior'
      ? { x: (playerPos.x + currentTarget.x) / 2, y: (playerPos.y + currentTarget.y) / 2 }
      : { x: currentTarget.x, y: currentTarget.y - 3 };
    const skillIndex = Math.max(0, activeSkills.indexOf(skillName));
    const fxClass = skillClassMap[roleClass][skillIndex] ?? skillClassMap[roleClass][0];
    const windupMs = roleClass === 'warrior' ? 165 : roleClass === 'mage' ? 235 : 205;
    const recoveryMs = roleClass === 'warrior' ? 520 : roleClass === 'mage' ? 620 : 560;
    const zoneKind: SkillZone['kind'] | null = skillName.includes('火墙') ? 'firewall' : skillName.includes('施毒') ? 'poison' : (skillName.includes('半月') || skillName.includes('开天') ? 'blade' : null);
    setIsAttacking(true);
    setDirection(directionFromDelta(currentTarget.x - playerPos.x, currentTarget.y - playerPos.y));
    pushText(skillName === '自动追击' ? '追击' : '起手', { x: playerPos.x, y: playerPos.y - 13 }, 'move');
    pushLog(`[起手] ${activeRole.label} 准备 ${skillName}，等待命中帧`);

    window.setTimeout(() => {
      pushSkillFx(fxClass, fxPoint, skillName, playerPos);
      if (zoneKind) pushSkillZone(currentTarget, zoneKind, zoneKind === 'firewall' ? '火墙持续燃烧' : zoneKind === 'poison' ? '绿毒持续' : '刀痕压制');
      setHitIndex((value) => value + 1);
      setRecentHurts((items) => ({ ...items, [targetIndex]: Date.now() }));
      window.setTimeout(() => setRecentHurts((items) => {
        const next = { ...items };
        delete next[targetIndex];
        return next;
      }), 520);
      setMonsters((items) => items.map((item, idx) => idx === targetIndex ? { ...item, hp: Math.max(0, item.hp - damage), aggro: true } : item));
      pushText(`${isCrit ? '暴击 ' : ''}-${damage}`, { x: currentTarget.x + 1, y: currentTarget.y - 9 }, isCrit ? 'crit' : 'damage');
      pushLog(`[命中] ${skillName} 打中 ${currentTarget.name}，${isCrit ? '暴击 ' : ''}-${damage}`);
      if (currentTarget.hp - damage <= 0) {
        handleMonsterKillRewards(targetIndex, currentTarget, skillName);
      } else {
        window.setTimeout(() => {
          const counter = 220 + targetIndex * 45 + (currentTarget.kind === 'archer' ? 55 : 0);
          const counterKind: DangerZone['kind'] = currentTarget.kind === 'archer' ? 'arrow' : currentTarget.elite ? 'elite' : 'claw';
          const counterLabel = currentTarget.kind === 'archer' ? '箭雨拉弓' : currentTarget.elite ? '精英起手' : '反击前摇';
          pushDangerZone({ x: playerPos.x, y: playerPos.y, radius: currentTarget.kind === 'archer' ? 10 : currentTarget.elite ? 13 : 10, label: counterLabel, kind: counterKind });
          pushLog(`[预警] ${currentTarget.name} ${currentTarget.kind === 'archer' ? '远程拉弓' : '抬手反击'}，注意走位`);
          window.setTimeout(() => {
            setPlayerHp((value) => {
              const nextHp = Math.max(0, value - counter);
              if (nextHp === 0 && value > 0) {
                setAutoBattle(false);
                pushText('倒地', { x: playerPos.x, y: playerPos.y - 12 }, 'crit');
                pushLog('[死亡] 被怪物反击击倒，自动战斗已停止，可点击原地复活');
              }
              return nextHp;
            });
            setPlayerHurtIndex((value) => value + 1);
            setPlayerHurtUntil(Date.now() + 520);
            pushDangerZone({ x: playerPos.x, y: playerPos.y, radius: currentTarget.kind === 'archer' ? 10 : currentTarget.elite ? 13 : 10, label: currentTarget.kind === 'archer' ? '箭雨命中' : currentTarget.elite ? '精英重击命中' : '爪击命中', kind: counterKind });
            pushSkillFx(currentTarget.kind === 'archer' ? 'fx-monster-arrow' : currentTarget.elite ? 'fx-monster-elite-smash' : 'fx-monster-claw', { x: playerPos.x, y: playerPos.y - 3 }, currentTarget.kind === 'archer' ? '箭雨命中' : currentTarget.elite ? '精英重击命中' : '反击命中', currentTarget);
            pushText(`-${counter}`, { x: playerPos.x - 1, y: playerPos.y - 8 }, 'miss');
            pushLog(`[受击] ${currentTarget.name} 反击命中，-${counter}`);
          }, currentTarget.kind === 'archer' ? 360 : currentTarget.elite ? 330 : 260);
        }, 260);
      }
    }, windupMs);
    window.setTimeout(() => setIsAttacking(false), recoveryMs);
  };

  const castSkill = (index: number) => {
    if (playerDead) return;
    const skillName = activeSkills[index] ?? '技能';
    if ((cooldowns[index] ?? 0) > 0) return;
    setIsAttacking(true);
    if (index === 5) {
      drinkPotion();
      pushSkillFx('fx-potion', { x: playerPos.x, y: playerPos.y - 5 }, skillName, playerPos);
    }
    else {
      setPlayerMp((value) => Math.max(0, value - 80 - index * 25));
      if (roleClass === 'taoist' && skillName === '召唤') {
        summonDivineBeast(target);
      } else {
        attackTarget(skillName);
      }
    }
    setCooldowns((value) => ({ ...value, [index]: 100 }));
    const timer = window.setInterval(() => {
      setCooldowns((value) => {
        const next = Math.max(0, (value[index] ?? 0) - 16);
        if (next === 0) window.clearInterval(timer);
        return { ...value, [index]: next };
      });
    }, 350);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      aiTickRef.current += 1;
      setMonsters((items) => items.map((monster) => {
        if (monster.hp <= 0) return monster;
        const gap = distance(playerPos, monster);
        if (gap > 34) return monster;
        if (!monster.aggro && gap > 8) return monster;
        const attackRange = monsterAttackRange(monster);
        if (monster.kind === 'archer' && gap <= attackRange) return { ...monster, aggro: true };
        const step = monster.kind === 'beast' ? 2.2 : monster.kind === 'archer' ? 1.15 : 1.75;
        return {
          ...monster,
          x: clamp(monster.x + ((playerPos.x - monster.x) / gap) * step, 14, 86),
          y: clamp(monster.y + ((playerPos.y - monster.y) / gap) * step, 25, 78),
        };
      }));
      setSummonedPet((pet) => {
        if (!pet?.active) return pet;
        const prey = monsters[pet.target] && monsters[pet.target].hp > 0 ? monsters[pet.target] : aliveMonsters[0];
        if (!prey) return pet;
        const gap = distance(pet, prey);
        const nextPet = gap > 10 ? {
          ...pet,
          target: monsters.indexOf(prey),
          x: clamp(pet.x + ((prey.x - pet.x) / gap) * 2.4, 14, 86),
          y: clamp(pet.y + ((prey.y - pet.y) / gap) * 2.4, 25, 78),
        } : { ...pet, target: monsters.indexOf(prey) };
        if (gap <= 13 && aiTickRef.current % 2 === 0) {
          const petDamage = 520 + (roleClass === 'taoist' ? 260 : 0);
          const preyIndex = monsters.indexOf(prey);
          pushSkillFx('fx-summon', { x: prey.x, y: prey.y - 3 }, '神兽撕咬', nextPet);
          pushText(`神兽 -${petDamage}`, { x: prey.x + 2, y: prey.y - 12 }, 'damage');
          setRecentHurts((items) => ({ ...items, [preyIndex]: Date.now() }));
          window.setTimeout(() => setRecentHurts((items) => {
            const next = { ...items };
            delete next[preyIndex];
            return next;
          }), 520);
          setMonsters((items) => items.map((item, idx) => idx === preyIndex ? { ...item, hp: Math.max(0, item.hp - petDamage), aggro: true } : item));
          if (prey.hp - petDamage <= 0) {
            handleMonsterKillRewards(preyIndex, prey, '神兽撕咬');
          }
        }
        return nextPet;
      });
      if (aiTickRef.current % 5 === 1 && aliveMonsters.some((monster) => monster.aggro && distance(playerPos, monster) < 30)) {
        pushText('怪物逼近', { x: playerPos.x + 6, y: playerPos.y - 14 }, 'move');
        pushLog('[警戒] 周围怪物被仇恨吸引，正在向你逼近');
      }
      const nearest = monsters.map((monster, index) => ({ monster, index, dist: distance(playerPos, monster) })).filter(({ monster }) => monster.hp > 0).sort((a, b) => a.dist - b.dist)[0];
      if (!playerDead && nearest && nearest.dist < monsterAttackRange(nearest.monster) && nearest.monster.aggro) {
        const hit = 95 + nearest.index * 32 + (nearest.monster.elite ? 55 : 0) + (nearest.monster.kind === 'archer' ? 42 : 0);
        const warningRadius = nearest.monster.kind === 'archer' ? 10 : nearest.monster.elite ? 14 : 11;
        const warningLabel = nearest.monster.kind === 'archer' ? '箭雨拉弓' : nearest.monster.elite ? '精英蓄力' : '爪击前摇';
        const warningKind: DangerZone['kind'] = nearest.monster.kind === 'archer' ? 'arrow' : nearest.monster.elite ? 'elite' : 'claw';
        pushDangerZone({ x: playerPos.x, y: playerPos.y, radius: warningRadius, label: warningLabel, kind: warningKind });
        pushLog(`[预警] ${nearest.monster.name} 起手${nearest.monster.kind === 'archer' ? '射击' : '攻击'}，即将命中`);
        window.setTimeout(() => {
          setPlayerHp((value) => {
            const nextHp = Math.max(0, value - hit);
            if (nextHp === 0 && value > 0) {
              setAutoBattle(false);
              pushText('倒地', { x: playerPos.x, y: playerPos.y - 12 }, 'crit');
              pushLog('[死亡] 被怪物围攻击倒，自动战斗已停止，可点击原地复活');
            }
            return nextHp;
          });
          setPlayerHurtIndex((value) => value + 1);
          setPlayerHurtUntil(Date.now() + 520);
          pushDangerZone({ x: playerPos.x, y: playerPos.y, radius: warningRadius, label: nearest.monster.kind === 'archer' ? '箭雨命中' : nearest.monster.elite ? '精英重击' : '爪击命中', kind: warningKind });
          pushSkillFx(nearest.monster.kind === 'archer' ? 'fx-monster-arrow' : nearest.monster.elite ? 'fx-monster-elite-smash' : 'fx-monster-claw', { x: playerPos.x, y: playerPos.y - 3 }, nearest.monster.kind === 'archer' ? '箭雨命中' : nearest.monster.elite ? '精英重击' : '怪物命中', nearest.monster);
          pushText(`-${hit}`, { x: playerPos.x - 2, y: playerPos.y - 10 }, 'miss');
          pushLog(`[受击] ${nearest.monster.name} 命中你，-${hit}`);
        }, nearest.monster.kind === 'archer' ? 360 : nearest.monster.elite ? 330 : 260);
      }
      if (!playerDead && autoBattleRef.current) {
        const next = nearest ?? aliveMonsters.map((monster, index) => ({ monster, index, dist: distance(playerPos, monster) }))[0];
        if (next) {
          const autoSkill = activeSkills[hitIndex % Math.min(4, activeSkills.length)] ?? activeSkills[0] ?? '烈火斩';
          const roleRange = roleClass === 'mage' ? 19 : roleClass === 'taoist' ? 18 : 15;
          attackTarget(next.dist < roleRange ? autoSkill : '自动追击', next.index);
        }
      }
    }, 1300);
    return () => window.clearInterval(timer);
  }, [aliveMonsters, playerPos, target, activeSkills, hitIndex, monsters, roleClass, playerDead]);

  useEffect(() => {
    if (!skillZones.length) return undefined;
    const timer = window.setInterval(() => {
      const liveZones = skillZones.filter((zone) => performance.now() - zone.born < 3200);
      if (!liveZones.length) return;
      setMonsters((items) => items.map((monster, index) => {
        if (monster.hp <= 0) return monster;
        const zone = liveZones.find((item) => distance(monster, item) < (item.kind === 'blade' ? 12 : item.kind === 'poison' ? 11 : 10));
        if (!zone) return monster;
        const tickDamage = zone.kind === 'firewall' ? 210 : zone.kind === 'poison' ? 150 : 260;
        const nextHp = Math.max(0, monster.hp - tickDamage);
        setRecentHurts((hurts) => ({ ...hurts, [index]: Date.now() }));
        window.setTimeout(() => setRecentHurts((hurts) => {
          const next = { ...hurts };
          delete next[index];
          return next;
        }), 420);
        pushText(`${zone.label} -${tickDamage}`, { x: monster.x + 1, y: monster.y - 11 }, zone.kind === 'poison' ? 'heal' : 'damage');
        if (nextHp === 0 && monster.hp > 0) {
          handleMonsterKillRewards(index, monster, '持续技能');
        }
        return { ...monster, hp: nextHp, aggro: true };
      }));
    }, 840);
    return () => window.clearInterval(timer);
  }, [skillZones]);

  const onBattlefieldClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target !== fieldRef.current) return;
    const rect = fieldRef.current.getBoundingClientRect();
    moveTo({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
  };

  const cyclePkMode = () => setPkMode((mode) => mode === '和平' ? '组队' : mode === '组队' ? '行会' : mode === '行会' ? '全体' : '和平');
  const claimQuestReward = () => {
    if (!questReady || questRewardClaimed) return;
    setQuestRewardClaimed(true);
    const rewardDrop: GroundDrop = { id: ++dropIdRef.current, x: playerPos.x + 5, y: playerPos.y + 4, name: '除魔宝箱', rarity: 'legendary', icon: '箱', beam: true, image: equipmentIconByName['复活戒指'] };
    setDrops((items) => [...items.slice(-8), rewardDrop]);
    pushSkillFx('fx-heal-aura', { x: playerPos.x, y: playerPos.y - 6 }, '任务奖励');
    pushText('+经验 280万', { x: playerPos.x, y: playerPos.y - 15 }, 'quest');
    pushLog('[任务] 领取除魔卫道奖励：经验 280万、除魔宝箱 x1');
    pushLootNotice({ name: '除魔宝箱', rarity: 'legendary', source: '任务' });
  };
  const revivePlayer = () => {
    setPlayerHp(Math.floor(activeRole.hp * 0.38));
    setPlayerMp(Math.floor(activeRole.mp * 0.46));
    setPlayerPos({ x: 49, y: 52 });
    setRenderPlayerPos(makeRenderPoint({ x: 49, y: 52 }, { x: 49, y: 52 }, 1));
    setDestination(null);
    setPlayerHurtIndex(0);
    setPlayerHurtUntil(0);
    pushSkillFx('fx-heal-aura', { x: 49, y: 48 }, '原地复活', { x: 49, y: 52 });
    pushText('复活', { x: 49, y: 42 }, 'heal');
    pushLog('[复活] 原地复活成功，恢复部分 HP/MP，重新进入战斗');
  };
  const switchRole = (nextRole: RoleClass) => {
    const profile = roleProfiles[nextRole];
    setRoleClass(nextRole);
    setPlayerHp(profile.hp);
    setPlayerMp(profile.mp);
    setCooldowns({});
    if (nextRole !== 'taoist') setSummonedPet(null);
    pushSkillFx(nextRole === 'warrior' ? 'fx-flame-slash' : nextRole === 'mage' ? 'fx-lightning' : 'fx-heal-aura', { x: playerPos.x, y: playerPos.y - 4 }, profile.label);
    pushLog(`[职业] 切换为${profile.label}：${profile.title}`);
  };

  return (
    <main className="game-page mir-reference-page">
      <section ref={fieldRef} className="battlefield mir-field" onClick={onBattlefieldClick}>
        <div className="battle-darkness" />
        <div className="safe-zone">危险区 · 可PK · 怪物主动攻击</div>
        <div className="realmir-stage-badge">真实传奇强化版</div>
        <div className="lava-glow lava-glow-left" />
        <div className="lava-glow lava-glow-right" />
        <div className="stone-grid" />
        <div className="mir-tile-collision-grid" />
        <div className="mir-ground-depth-cues" />
        <div className="realmir-woma-stone-tomb-overlay" />
        <div className="realmir-ground-contact-vignette" />
        <div className="realmir-floor-obstacles" />
        <div className="map-depth-shadow" />
        <div className="realmir-mid-depth-layer" />
        <div className="realmir-light-fog-layer" />
        <div className="cave-rib cave-rib-a" />
        <div className="cave-rib cave-rib-b" />
        <div className="cave-rib cave-rib-c" />
        <div className="lava-crack crack-a" />
        <div className="lava-crack crack-b" />
        <div className="lava-crack crack-c" />
        <div className="ruin-torch torch-a" />
        <div className="ruin-torch torch-b" />
        <div className="ruin-torch torch-c" />
        <div className="broken-wall wall-left" />
        <div className="broken-wall wall-right" />

        {drops.map((drop) => <button key={drop.id} className={`ground-drop ${drop.rarity} ${drop.beam ? 'with-beam' : ''} ${drop.image ? 'with-icon' : ''}`} style={{ left: `${drop.x}%`, top: `${drop.y}%`, zIndex: Math.round(9 + drop.y / 8) } as CSSProperties} onClick={(event) => { event.stopPropagation(); pickupDrop(drop); }}><i>{drop.image ? <img src={drop.image} alt="" /> : (drop.icon ?? '')}</i>{drop.name}</button>)}

        {monsters.map((monster, idx) => (
          <button
            key={`${monster.name}-${idx}`}
            aria-label={`攻击 ${monster.name}`}
            className={`monster-hitbox monster-${monster.kind} ${monster.elite ? 'elite' : ''} ${target === idx ? 'targeted' : ''} ${monster.hp <= 0 ? 'dead corpse-fading' : ''} ${monster.aggro ? 'aggro' : ''} ${recentHurts[idx] ? 'hurt-flash' : ''} ${monster.aggro && monster.hp > 0 && distance(playerPos, monster) < 30 ? 'chasing' : ''}`}
            style={{ left: `${monster.x}%`, top: `${monster.y}%`, zIndex: Math.round(18 + monster.y / 7) } as CSSProperties}
            onClick={(event) => { event.stopPropagation(); attackTarget('烈火斩', idx); }}
          />
        ))}

        <div className={`hero-hitbox hero-${roleClass} dir-${direction} ${isMoving ? 'walking' : ''} ${isAttacking ? 'attacking' : ''} ${playerDead ? 'dead-player' : ''}`} style={{ left: `${renderPlayerPos.x}%`, top: `${renderPlayerPos.y}%`, zIndex: Math.round(18 + renderPlayerPos.y / 7) } as CSSProperties} />
        <MirCombatRenderer
          player={renderPlayerPos}
          roleClass={roleClass}
          monsters={monsters}
          target={target}
          skillFx={skillFx}
          hitIndex={hitIndex}
          lootPillars={lootPillars}
          isAttacking={isAttacking}
          isMoving={isMoving}
          direction={direction}
          recentHurts={recentHurts}
          playerHp={playerHp}
          playerHurtIndex={playerDead || playerHurtUntil > Date.now() ? playerHurtIndex : 0}
          summonedPet={activePet}
          destination={destination}
          dangerZones={dangerZones}
          skillZones={skillZones}
          canHitTarget={canHitTarget}
        />
        {floatingTexts.map((item) => <div key={item.id} className={`float-text ${item.kind}`} style={{ left: `${item.x}%`, top: `${item.y}%` }}>{item.text}</div>)}
        <div className="realmir-foreground-occlusion" />
      </section>

      <aside className="player-panel ref-player-panel">
        <div className={`ref-avatar ref-avatar-${roleClass}`}><span>50</span></div>
        <div className="ref-player-name">{activeRole.name}<em> {activeRole.label} Lv.50</em></div>
        <div className="ref-bars"><StatBar label="HP" value={playerHp} max={activeRole.hp} color="#c51616" /><StatBar label="MP" value={playerMp} max={activeRole.mp} color="#146bd4" /></div>
        <div className="ref-power">战力 {activeRole.power}</div>
        <button className={`peace-mode pk-${pkMode}`} onClick={cyclePkMode}>{pkMode}</button>
      </aside>

      <aside className="target-panel ref-target-panel">
        <div className={`target-avatar target-avatar-${selectedMonster?.kind ?? 'beast'} ${selectedMonster?.elite ? 'elite' : ''}`} />
        <strong>{selectedMonster?.name ?? '血牙魔兽'} <em>Lv.{selectedMonster?.level ?? 45}</em></strong>
        <div className="target-hp-line"><i style={{ width: `${Math.max(0, ((selectedMonster?.hp ?? 0) / (selectedMonster?.maxHp ?? 1)) * 100)}%` }} /><span>{selectedMonster?.hp ?? 0}/{selectedMonster?.maxHp ?? 1}</span></div>
        <small>{canHitTarget ? '攻击范围内' : '距离过远 · 点击自动追击'}</small>
      </aside>

      <aside className="combat-streak-panel">
        <strong>{comboCount > 0 ? `${comboCount} 连斩` : '战斗预热'}</strong>
        <span>{comboCount > 0 ? `剩余 ${comboSeconds}s · 经验 +${(comboCount * 0.18).toFixed(2)}% · 爆率提升中` : '击杀怪物后显示连斩/经验反馈'}</span>
      </aside>

      {comboBonusTier && (
        <aside className={`streak-reward-banner tier-${comboCount >= 10 ? 'legendary' : comboCount >= 6 ? 'epic' : 'rare'}`}>
          <small>连斩奖励</small>
          <strong>{comboBonusTier}</strong>
          <span>{comboSeconds}s 内继续击杀可叠加经验与爆率</span>
        </aside>
      )}

      <aside className="loot-notice-stack">
        {lootNotices.map((notice) => <div key={notice.id} className={`loot-notice ${notice.rarity}`}><em>{notice.source}</em><strong>{notice.name}</strong></div>)}
      </aside>

      <nav className="top-actions">
        <button><i>图</i><span>地图</span></button>
        <button><i>邮</i><span>邮件</span></button>
        <button><i>设</i><span>设置</span></button>
      </nav>

      <aside className="minimap ref-minimap">
        <div className="minimap-title"><strong>{data.mapName}</strong><span>({coordinate[0]},{coordinate[1]})</span></div>
        <div className="map-circle"><i style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }} />{monsters.map((monster, n) => <b key={`${monster.name}-dot-${n}`} className="dot" style={{ left: `${monster.x}%`, top: `${monster.y}%` }} />)}</div>
      </aside>

      <aside className="quest-panel ref-quest-panel">
        <h3>任务 <small>{data.inventoryItems?.length ? '服务端背包同步' : '本地预览背包'}</small></h3>
        {data.quests.map(([title, text]) => <p key={title}><strong>{title}</strong><span>{text}</span></p>)}
        <p className={`quest-progress-block ${questReady ? 'ready' : ''}`}><strong>[日常] 除魔卫道</strong><span>击杀怪物 ({questKills}/12) · 地面掉落 {Math.min(drops.length, 9)}/9</span><i><b style={{ width: `${(questKills / 12) * 100}%` }} /></i></p>
        <button className={`quest-reward ${questReady ? 'ready' : ''}`} disabled={!questReady || questRewardClaimed} onClick={claimQuestReward}>{questRewardClaimed ? '已领取' : questReady ? '领取奖励' : '奖励预览'}</button>
        <button className="quest-toggle">›</button>
      </aside>

      <section className={`chat-panel ref-chat-panel ${openPanel === 'chat' ? 'expanded' : ''}`} onClick={() => setOpenPanel(openPanel === 'chat' ? null : 'chat')}>
        <div className="chat-lines">{mergedChat.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)}</div><button>💬</button>
      </section>

      <section className="auto-panel">
        <button className={autoBattle ? 'active' : ''} onClick={() => { setAutoBattle((value) => !value); pushLog(autoBattle ? '[系统] 已关闭自动战斗' : '[系统] 已开启自动战斗'); }}>{autoBattle ? '自动战斗中' : '自动战斗'}</button>
        <button onClick={drinkPotion}>喝药</button>
      </section>

      <section className="role-switch-panel">
        {roleOrder.map((role) => <button key={role} className={roleClass === role ? 'active' : ''} onClick={() => switchRole(role)}>{roleProfiles[role].label}</button>)}
      </section>

      <section className="bottom-hud">
        <div className="dragon-ornament left-dragon" />
        <div className="reference-orb"><span className="orb-half hp-half" /><span className="orb-half mp-half" /></div>
        <div className="reference-skill-panel">
          <div className="reference-skill-row">
            {activeSkills.map((skill, index) => {
              const cd = cooldowns[index] ?? 0;
              return <button key={skill} className={`reference-skill-slot slot-${index + 1}`} onClick={() => castSkill(index)} style={{ '--cd': `${cd}%` } as CSSProperties}><img src={skillIconMap[roleClass][index]} alt="" /><span>{index + 1}</span>{index === 5 && <b>28</b>}<em>{skill}</em></button>;
            })}
          </div>
          <div className="reference-exp"><i style={{ width: `${expPercent}%` }} /><span>经验：{expPercent.toFixed(2)}%</span></div>
        </div>
        <div className="dragon-ornament right-dragon" />
      </section>

      <nav className="right-actions">
        <button onClick={() => setOpenPanel(openPanel === 'bag' ? null : 'bag')}><i>包</i><span>背包</span></button>
        <button onClick={() => setOpenPanel(openPanel === 'role' ? null : 'role')}><i>盔</i><span>角色</span></button>
        <button onClick={onBackCharacter}><i>换</i><span>切换</span></button>
      </nav>

      {openPanel && openPanel !== 'chat' && (
        <aside className="side-drawer ref-drawer">
          <button className="drawer-close" onClick={() => setOpenPanel(null)}>×</button>
          {openPanel === 'bag' && <><h2>背包 <small>{data.inventoryItems?.length ? 'Rust 快照已同步' : '拾取会真实入包'}</small></h2><div className="server-loot-sync-badge">{data.groundDrops?.length ? '服务端地面掉落已载入' : 'Mock 掉落预览'}</div><div className="bag-grid equipment-bag-grid inventory-grid">{inventoryItems.map((item) => item.name === '除魔宝箱' ? <button key={item.id} className={`bag-item ${item.rarity} openable ${item.image ? 'with-art' : ''}`} onClick={() => openTreasureChest(item.id)}><i>{item.image ? <img src={item.image} alt="" /> : item.icon}</i><b>{item.name}</b><em>点击开启</em></button> : <span key={item.id} className={`bag-item ${item.rarity} ${item.source === 'drop' ? 'new-loot' : ''} ${item.image ? 'with-art' : ''}`}><i>{item.image ? <img src={item.image} alt="" /> : item.icon}</i><b>{item.name}</b>{item.source === 'drop' && <em>新拾取</em>}</span>).concat(Array.from({ length: Math.max(0, 16 - inventoryItems.length) }, (_, index) => <span key={`empty-${index}`} className="bag-item normal empty"><i /> <b>空</b></span>))}</div></>}
          {openPanel === 'role' && <><h2>角色装备 <small>真实传奇装备位</small></h2><p>{activeRole.name} · {activeRole.label} · 战力 {activeRole.power}</p><div className={`equipment-paperdoll paperdoll-${roleClass}`}><div className="paperdoll-aura" /><div className="paperdoll-silhouette"><span>{activeRole.label}</span></div><div className="paperdoll-weapon-trail" /><div className="paperdoll-set-title"><strong>{activeEquipmentStats.setName}</strong><em>{activeEquipmentStats.mastery}</em></div>{equipmentSlots.map((item, index) => <button key={item.slot} className={`paperdoll-slot paperdoll-slot-${index + 1} ${item.rarity} with-art`} title={`${item.name} · ${item.stat}`}><small>{item.slot}</small><i><img src={item.image} alt="" /></i><strong>{item.name}</strong></button>)}<div className="paperdoll-stat-runes"><span>{activeEquipmentStats.attack}</span><span>{activeEquipmentStats.defense}</span><span>{activeEquipmentStats.speed}</span><span>{activeEquipmentStats.special}</span></div></div><div className="equipment-panel equipment-detail-panel">{equipmentSlots.map((item) => <div key={item.slot} className={`equipment-slot ${item.rarity} with-art`}><small>{item.slot}</small><i><img src={item.image} alt="" /></i><strong>{item.name}</strong><em>{item.stat}</em></div>)}</div><p>PK模式：{pkMode}</p><p>称号：沙城先锋 · 装备光效已上身</p></>}
        </aside>
      )}

      {chestReveal && (
        <aside className={`treasure-reveal ${chestReveal.rarity}`} onClick={() => setChestReveal(null)}>
          <div className="treasure-rays" />
          <div className="treasure-card">
            <small>除魔宝箱开启</small>
            <i>{chestReveal.image ? <img src={chestReveal.image} alt="" /> : chestReveal.icon}</i>
            <strong>{chestReveal.name}</strong>
            <em>{chestReveal.bonus}</em>
            <div className="treasure-reward-list">
              {chestReveal.rewards.map((item, index) => <span key={`${item.name}-${index}`} className={`treasure-reward-item ${item.rarity}`}><i>{item.image ? <img src={item.image} alt="" /> : item.icon}</i><b>{item.name}</b></span>)}
            </div>
            <button>点击收起</button>
          </div>
        </aside>
      )}

      {playerDead && (
        <aside className="death-revive-overlay">
          <div className="death-card">
            <small>人物已倒地</small>
            <strong>{activeRole.name}</strong>
            <em>怪物仍在刷新，自动战斗已停止。复活后恢复部分 HP/MP 并回到战场中心。</em>
            <button onClick={revivePlayer}>原地复活</button>
          </div>
        </aside>
      )}
    </main>
  );
}
