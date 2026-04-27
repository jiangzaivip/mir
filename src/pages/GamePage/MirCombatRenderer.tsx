import { useEffect, useRef } from 'react';
import { Application, Assets, Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js';

type Point = { x: number; y: number };
type RoleClass = 'warrior' | 'mage' | 'taoist';
type Direction = 'down' | 'down-right' | 'right' | 'up-right' | 'up' | 'up-left' | 'left' | 'down-left';
type ActionKey = 'idle' | 'attack' | 'cast' | 'hurt' | 'death';
type MonsterKind = 'warrior' | 'archer' | 'beast';
type MonsterActionKey = 'walk' | 'attack' | 'hurt' | 'death';
type MonsterState = Point & { name: string; kind: MonsterKind; hp: number; maxHp: number; aggro: boolean; elite?: boolean };
type RenderPoint = Point & { moving?: boolean; started?: number; from?: Point; to?: Point; duration?: number };
type SummonedPetState = Point & { active: boolean; name: string; hp: number; maxHp: number; target: number };
type SkillFx = Point & { id: number; className: string; label: string; fromX: number; fromY: number; beamLength: number; beamAngle: number };

type Props = {
  player: RenderPoint;
  roleClass: RoleClass;
  monsters: MonsterState[];
  target: number;
  skillFx: SkillFx[];
  hitIndex: number;
  lootPillars?: RuntimeLootPillar[];
  isAttacking: boolean;
  isMoving: boolean;
  direction: Direction;
  recentHurts: Record<number, number>;
  playerHp: number;
  playerHurtIndex: number;
  summonedPet: SummonedPetState | null;
  destination?: Point | null;
  dangerZones?: RuntimeDangerZone[];
  skillZones?: RuntimeSkillZone[];
  canHitTarget?: boolean;
};

type RuntimeEffect = SkillFx & { born: number; roleClass: RoleClass };
type RuntimeLootPillar = Point & { id: number; born: number; rarity: 'gold' | 'rare' | 'epic' | 'legendary' };
type RuntimePickupRune = Point & { id: number; born: number; rarity: 'gold' | 'rare' | 'epic' | 'legendary' | 'normal' };
type RuntimeDangerZone = Point & { id: number; radius: number; label: string; kind: 'claw' | 'elite' | 'arrow' };
type RuntimeSkillZone = Point & { id: number; born: number; kind: 'firewall' | 'poison' | 'blade'; label: string };
type RuntimeHit = { id: number; born: number; player: Point; target: Point; roleClass: RoleClass; direction: Direction };
type RuntimeSummon = { id: number; born: number; caster: Point; target: Point; direction: Direction };
type StripKey = 'warriorAttack' | 'mageCast' | 'taoistCast' | 'monsterDeath' | 'warriorArc' | 'mageThunder' | 'mageFire' | 'taoistCharm' | 'taoistHeal'
  | 'warriorAssassinSword' | 'warriorHalfmoonBlade' | 'warriorFlameSword' | 'mageIceStorm' | 'taoistPoisonCloud' | 'taoistGhostShield'
  | 'mageLightningChain' | 'mageFirewallPillar' | 'mageIceRoar' | 'taoistSoulTalisman' | 'taoistHealingRain' | 'warriorCrossSlash'
  | 'ogaSwordFire' | 'ogaFireball' | 'ogaLightningBall' | 'ogaGroundRain' | 'ogaBlackExplosion'
  | 'taoistSummonBeast'
  | 'warriorWeaponAura' | 'mageMagicShield' | 'taoistSoulGuard'
  | 'warriorSwordSparkImpact' | 'mageThunderGroundBurst' | 'taoistTalismanSealBurst'
  | 'warriorExecutiveBlade' | 'mageFrostLightning' | 'taoistBeastTalisman'
  | 'warriorCasterFlameWindup' | 'mageCasterThunderWindup' | 'taoistCasterTalismanWindup'
  | 'mirWarriorRealSlashImpact' | 'mirMageRealThunderImpact' | 'mirTaoistRealTalismanImpact'
  | 'monsterClawImpact' | 'monsterArrowRainImpact' | 'monsterEliteSmashImpact'
  | 'realmirHardWarriorImpact' | 'realmirHardMageImpact' | 'realmirHardTaoistImpact'
  | 'realmirHardMonsterClawImpact' | 'realmirHardMonsterArrowImpact' | 'realmirHardMonsterEliteImpact'
  | 'lootLegendaryPillar'
  | 'monsterRespawnRune'
  | 'equipmentPickupRune'
  | 'realmirEquipmentSetGlow'
  | 'treasureOpenBurst'
  | 'realmirCaveAmbientFlame'
  | 'realmirCaveEmberDrift'
  | 'realmirCaveSmokeShadow'
  | 'realmirGroundStepDust'
  | 'realmirAggroBloodRune'
  | `${RoleClass}-${Direction}-${ActionKey}`
  | `${RoleClass}-${Direction}-walk`
  | `blood-${MonsterKind}-${Direction}-${MonsterActionKey}`;

type StripBank = Partial<Record<StripKey, Texture[]>>;
type StaticTextureKey = 'realmir2HeroWarrior' | 'realmir2HeroMage' | 'realmir2HeroTaoist' | 'realmir2MonsterWarrior' | 'realmir2MonsterArcher' | 'realmir2MonsterBeast'
  | 'flare2HeroWarrior' | 'flare2HeroMage' | 'flare2HeroTaoist' | 'flare2MonsterWarrior' | 'flare2MonsterArcher' | 'flare2MonsterBeast'
  | 'flareHeroWarrior' | 'flareHeroMage' | 'flareHeroTaoist' | 'flareMonsterWarrior' | 'flareMonsterArcher' | 'flareMonsterBeast'
  | 'legendHeroWarrior' | 'legendHeroMage' | 'legendHeroTaoist' | 'legendMonsterWarrior' | 'legendMonsterArcher' | 'legendMonsterBeast';
type StaticBank = Partial<Record<StaticTextureKey, Texture>>;

const FRAME = 192;
const pct = (value: number, total: number) => (value / 100) * total;
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const easeOut = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);
const stripSources: Partial<Record<StripKey, string>> = {
  warriorAttack: '/assets/mir/spritesheets/warrior-attack-strip.webp',
  mageCast: '/assets/mir/spritesheets/mage-cast-strip.webp',
  taoistCast: '/assets/mir/spritesheets/taoist-cast-strip.webp',
  monsterDeath: '/assets/mir/spritesheets/blood-warrior-death-strip.webp',
  warriorArc: '/assets/mir/effects/frames/warrior-sabre-arc-strip.webp',
  mageThunder: '/assets/mir/effects/frames/mage-thunderbolt-strip.webp',
  mageFire: '/assets/mir/effects/frames/mage-firewall-strip.webp',
  taoistCharm: '/assets/mir/effects/frames/taoist-charm-flight-strip.webp',
  taoistHeal: '/assets/mir/effects/frames/taoist-heal-ring-strip.webp',
  warriorAssassinSword: '/assets/mir/effects/frames/warrior-assassin-sword-strip.webp',
  warriorHalfmoonBlade: '/assets/mir/effects/frames/warrior-halfmoon-blade-strip.webp',
  warriorFlameSword: '/assets/mir/effects/frames/warrior-flame-sword-strip.webp',
  mageIceStorm: '/assets/mir/effects/frames/mage-ice-storm-strip.webp',
  taoistPoisonCloud: '/assets/mir/effects/frames/taoist-poison-cloud-strip.webp',
  taoistGhostShield: '/assets/mir/effects/frames/taoist-ghost-shield-strip.webp',
  mageLightningChain: '/assets/mir/effects/frames/mage-lightning-chain-strip.webp',
  mageFirewallPillar: '/assets/mir/effects/frames/mage-firewall-pillar-strip.webp',
  mageIceRoar: '/assets/mir/effects/frames/mage-ice-roar-strip.webp',
  taoistSoulTalisman: '/assets/mir/effects/frames/taoist-soul-talisman-strip.webp',
  taoistHealingRain: '/assets/mir/effects/frames/taoist-healing-rain-strip.webp',
  warriorCrossSlash: '/assets/mir/effects/frames/warrior-cross-slash-strip.webp',
  ogaSwordFire: '/assets/mir/vendor/opengameart/fx/oga-sword-fire-strip.webp',
  ogaFireball: '/assets/mir/vendor/opengameart/fx/oga-fireball-strip.webp',
  ogaLightningBall: '/assets/mir/vendor/opengameart/fx/oga-lightning-ball-strip.webp',
  ogaGroundRain: '/assets/mir/vendor/opengameart/fx/oga-ground-rain-strip.webp',
  ogaBlackExplosion: '/assets/mir/vendor/opengameart/fx/oga-black-explosion-strip.webp',
  taoistSummonBeast: '/assets/mir/spritesheets/taoist-summon-beast-strip.webp',
  warriorWeaponAura: '/assets/mir/effects/frames/warrior-weapon-aura-strip.webp',
  mageMagicShield: '/assets/mir/effects/frames/mage-magic-shield-strip.webp',
  taoistSoulGuard: '/assets/mir/effects/frames/taoist-soul-guard-strip.webp',
  warriorSwordSparkImpact: '/assets/mir/effects/frames/warrior-sword-spark-impact-strip.webp',
  mageThunderGroundBurst: '/assets/mir/effects/frames/mage-thunder-ground-burst-strip.webp',
  taoistTalismanSealBurst: '/assets/mir/effects/frames/taoist-talisman-seal-burst-strip.webp',
  warriorExecutiveBlade: '/assets/mir/effects/frames/warrior-executive-blade-strip.webp',
  mageFrostLightning: '/assets/mir/effects/frames/mage-frost-lightning-strip.webp',
  taoistBeastTalisman: '/assets/mir/effects/frames/taoist-beast-talisman-strip.webp',
  warriorCasterFlameWindup: '/assets/mir/effects/frames/warrior-caster-flame-windup-strip.webp',
  mageCasterThunderWindup: '/assets/mir/effects/frames/mage-caster-thunder-windup-strip.webp',
  taoistCasterTalismanWindup: '/assets/mir/effects/frames/taoist-caster-talisman-windup-strip.webp',
  mirWarriorRealSlashImpact: '/assets/mir/effects/frames/mir-warrior-real-slash-impact-strip.webp',
  mirMageRealThunderImpact: '/assets/mir/effects/frames/mir-mage-real-thunder-impact-strip.webp',
  mirTaoistRealTalismanImpact: '/assets/mir/effects/frames/mir-taoist-real-talisman-impact-strip.webp',
  monsterClawImpact: '/assets/mir/effects/frames/monster-claw-impact-strip.webp',
  monsterArrowRainImpact: '/assets/mir/effects/frames/monster-arrow-rain-impact-strip.webp',
  monsterEliteSmashImpact: '/assets/mir/effects/frames/monster-elite-smash-impact-strip.webp',
  realmirHardWarriorImpact: '/assets/mir/effects/frames/realmir-warrior-hard-slash-impact-strip.webp',
  realmirHardMageImpact: '/assets/mir/effects/frames/realmir-mage-hard-thunder-impact-strip.webp',
  realmirHardTaoistImpact: '/assets/mir/effects/frames/realmir-taoist-hard-talisman-impact-strip.webp',
  realmirHardMonsterClawImpact: '/assets/mir/effects/frames/realmir-monster-hard-claw-impact-strip.webp',
  realmirHardMonsterArrowImpact: '/assets/mir/effects/frames/realmir-monster-hard-arrow-impact-strip.webp',
  realmirHardMonsterEliteImpact: '/assets/mir/effects/frames/realmir-monster-hard-elite-impact-strip.webp',
  lootLegendaryPillar: '/assets/mir/effects/frames/loot-legendary-pillar-strip.webp',
  monsterRespawnRune: '/assets/mir/effects/frames/monster-respawn-rune-strip.webp',
  equipmentPickupRune: '/assets/mir/effects/frames/equipment-pickup-rune-strip.webp',
  realmirEquipmentSetGlow: '/assets/mir/effects/frames/realmir-equipment-set-glow-strip.webp',
  treasureOpenBurst: '/assets/mir/effects/frames/treasure-open-burst-strip.webp',
  realmirCaveAmbientFlame: '/assets/mir/effects/frames/realmir-cave-ambient-flame-strip.webp',
  realmirCaveEmberDrift: '/assets/mir/effects/frames/realmir-cave-ember-drift-strip.webp',
  realmirCaveSmokeShadow: '/assets/mir/effects/frames/realmir-cave-smoke-shadow-strip.webp',
  realmirGroundStepDust: '/assets/mir/effects/frames/realmir-ground-step-dust-strip.webp',
  realmirAggroBloodRune: '/assets/mir/effects/frames/realmir-aggro-blood-rune-strip.webp',
};

const staticTextureSources: Record<StaticTextureKey, string> = {
  realmir2HeroWarrior: '/assets/mir/vendor/realmir_v2/characters/warrior-realmir2-combat.webp',
  realmir2HeroMage: '/assets/mir/vendor/realmir_v2/characters/mage-realmir2-combat.webp',
  realmir2HeroTaoist: '/assets/mir/vendor/realmir_v2/characters/taoist-realmir2-combat.webp',
  realmir2MonsterWarrior: '/assets/mir/vendor/realmir_v2/monsters/warrior-realmir2-sprite.webp',
  realmir2MonsterArcher: '/assets/mir/vendor/realmir_v2/monsters/archer-realmir2-sprite.webp',
  realmir2MonsterBeast: '/assets/mir/vendor/realmir_v2/monsters/beast-realmir2-sprite.webp',
  flare2HeroWarrior: '/assets/mir/vendor/flare_v2/characters/warrior-flare2-combat.webp',
  flare2HeroMage: '/assets/mir/vendor/flare_v2/characters/mage-flare2-combat.webp',
  flare2HeroTaoist: '/assets/mir/vendor/flare_v2/characters/taoist-flare2-combat.webp',
  flare2MonsterWarrior: '/assets/mir/vendor/flare_v2/monsters/warrior-flare2-sprite.webp',
  flare2MonsterArcher: '/assets/mir/vendor/flare_v2/monsters/archer-flare2-sprite.webp',
  flare2MonsterBeast: '/assets/mir/vendor/flare_v2/monsters/beast-flare2-sprite.webp',
  flareHeroWarrior: '/assets/mir/vendor/flare/characters/warrior-flare-combat.webp',
  flareHeroMage: '/assets/mir/vendor/flare/characters/mage-flare-combat.webp',
  flareHeroTaoist: '/assets/mir/vendor/flare/characters/taoist-flare-combat.webp',
  flareMonsterWarrior: '/assets/mir/vendor/flare/monsters/warrior-flare-sprite.webp',
  flareMonsterArcher: '/assets/mir/vendor/flare/monsters/archer-flare-sprite.webp',
  flareMonsterBeast: '/assets/mir/vendor/flare/monsters/beast-flare-sprite.webp',
  legendHeroWarrior: '/assets/mir/characters/realmir/warrior-legend-combat.webp',
  legendHeroMage: '/assets/mir/characters/realmir/mage-legend-combat.webp',
  legendHeroTaoist: '/assets/mir/characters/realmir/taoist-legend-combat.webp',
  legendMonsterWarrior: '/assets/mir/monsters/realmir/woma-legend-sprite.webp',
  legendMonsterArcher: '/assets/mir/monsters/realmir/skeleton-legend-sprite.webp',
  legendMonsterBeast: '/assets/mir/monsters/realmir/spider-legend-sprite.webp',
};

const roleActionSources = (['warrior', 'mage', 'taoist'] as RoleClass[]).flatMap((role) =>
  (['down', 'down-right', 'right', 'up-right', 'up', 'up-left', 'left', 'down-left'] as Direction[]).flatMap((direction) =>
    ((role === 'warrior' ? ['idle', 'attack', 'hurt', 'death'] : ['idle', 'attack', 'cast', 'hurt', 'death']) as ActionKey[]).map((action) => [
      `${role}-${direction}-${action}` as StripKey,
      `/assets/mir/vendor/realmir_v2/spritesheets/${role}-${direction}-${action}-realmir2-strip.webp`,
    ] as const)
  )
);

roleActionSources.forEach(([key, src]) => { stripSources[key] = src; });

const roleWalkSources = (['warrior', 'mage', 'taoist'] as RoleClass[]).flatMap((role) =>
  (['down', 'down-right', 'right', 'up-right', 'up', 'up-left', 'left', 'down-left'] as Direction[]).map((direction) => [
    `${role}-${direction}-walk` as StripKey,
    `/assets/mir/vendor/realmir_v2/spritesheets/${role}-${direction}-walk-realmir2-strip.webp`,
  ] as const)
);

roleWalkSources.forEach(([key, src]) => { stripSources[key] = src; });

const monsterActionSources = (['warrior', 'archer', 'beast'] as MonsterKind[]).flatMap((kind) =>
  (['down', 'down-right', 'right', 'up-right', 'up', 'up-left', 'left', 'down-left'] as Direction[]).flatMap((direction) =>
    (['walk', 'attack', 'hurt', 'death'] as MonsterActionKey[]).map((action) => [
      `blood-${kind}-${direction}-${action}` as StripKey,
      `/assets/mir/vendor/realmir_v2/spritesheets/blood-${kind}-${direction}-${action}-realmir2-strip.webp`,
    ] as const)
  )
);

monsterActionSources.forEach(([key, src]) => { stripSources[key] = src; });

const stripKeyFor = (fx: RuntimeEffect): StripKey => {
  if (fx.className.includes('treasure-open')) return 'treasureOpenBurst';
  if (fx.className.includes('monster-arrow')) return 'realmirHardMonsterArrowImpact';
  if (fx.className.includes('monster-elite')) return 'realmirHardMonsterEliteImpact';
  if (fx.className.includes('monster-claw') || fx.className.includes('monster')) return 'realmirHardMonsterClawImpact';
  if (fx.roleClass === 'warrior' && (fx.className.includes('flame') || fx.className.includes('sky') || fx.className.includes('halfmoon') || fx.className.includes('assassin') || fx.className.includes('savage') || fx.className.includes('slash'))) return 'realmirHardWarriorImpact';
  if (fx.roleClass === 'mage' && (fx.className.includes('lightning') || fx.className.includes('ice') || fx.className.includes('laser') || fx.className.includes('repulse') || fx.className.includes('fire'))) return 'realmirHardMageImpact';
  if (fx.roleClass === 'taoist' && (fx.className.includes('summon') || fx.className.includes('charm') || fx.className.includes('poison') || fx.className.includes('heal') || fx.className.includes('ghost'))) return 'realmirHardTaoistImpact';
  if (fx.className.includes('assassin')) return 'warriorAssassinSword';
  if (fx.className.includes('halfmoon') || fx.className.includes('sky') || fx.className.includes('savage')) return 'warriorHalfmoonBlade';
  if (fx.className.includes('flame')) return 'ogaSwordFire';
  if (fx.className.includes('cross') || fx.className.includes('slash')) return 'warriorCrossSlash';
  if (fx.className.includes('fire')) return 'ogaFireball';
  if (fx.className.includes('ice')) return 'mageIceRoar';
  if (fx.className.includes('lightning') || fx.className.includes('laser') || fx.className.includes('repulse')) return 'ogaLightningBall';
  if (fx.className.includes('poison')) return 'taoistPoisonCloud';
  if (fx.className.includes('ghost')) return 'taoistGhostShield';
  if (fx.className.includes('heal') || fx.className.includes('potion')) return 'ogaGroundRain';
  if (fx.className.includes('charm') || fx.className.includes('summon')) return 'taoistSoulTalisman';
  return 'ogaSwordFire';
};

const actorStripFor = (role: RoleClass): StripKey => role === 'warrior' ? 'warriorAttack' : role === 'mage' ? 'mageCast' : 'taoistCast';
const casterWindupKeyFor = (role: RoleClass): StripKey => role === 'warrior' ? 'warriorCasterFlameWindup' : role === 'mage' ? 'mageCasterThunderWindup' : 'taoistCasterTalismanWindup';
const actionStripFor = (role: RoleClass, direction: Direction, action: ActionKey): StripKey => `${role}-${direction}-${action}` as StripKey;
const fallbackDirection = (direction: Direction): 'down' | 'up' | 'left' | 'right' => {
  if (direction.includes('left')) return 'left';
  if (direction.includes('right')) return 'right';
  return direction === 'up' ? 'up' : 'down';
};
const walkStripFor = (role: RoleClass, direction: Direction): StripKey => `${role}-${direction}-walk` as StripKey;

const monsterStripFor = (kind: MonsterKind, direction: Direction, action: MonsterActionKey): StripKey => `blood-${kind}-${direction}-${action}` as StripKey;
const monsterAttackVisualRange = (monster: Pick<MonsterState, 'kind' | 'elite'>) => monster.kind === 'archer' ? (monster.elite ? 26 : 23) : monster.elite ? 14 : 12;

const directionBetween = (from: Point, to: Point): Direction => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return 'down';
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

function drawDiamond(g: Graphics, x: number, y: number, size: number, color: number, alpha: number) {
  g.moveTo(x, y - size);
  g.lineTo(x + size * 1.7, y);
  g.lineTo(x, y + size);
  g.lineTo(x - size * 1.7, y);
  g.closePath();
  g.fill({ color, alpha });
}

function drawActorShadow(g: Graphics, x: number, y: number, scale: number, tone: 'hero' | 'monster' | 'pet', moving: boolean, now: number, mobileStage: boolean) {
  const step = moving ? Math.sin(now / 82) : 0;
  const baseRx = tone === 'hero' ? 52 : tone === 'pet' ? 30 : 42;
  const baseRy = tone === 'hero' ? 15 : tone === 'pet' ? 9 : 12;
  const rx = baseRx * scale * (mobileStage ? 0.84 : 1) * (moving ? 1 + Math.abs(step) * 0.08 : 1);
  const ry = baseRy * scale * (mobileStage ? 0.84 : 1) * (moving ? 1 - Math.abs(step) * 0.18 : 1);
  g.ellipse(x, y + 1, rx, ry);
  g.fill({ color: 0x030201, alpha: tone === 'hero' ? 0.48 : 0.4 });
  g.ellipse(x, y - 1, rx * 0.62, ry * 0.52);
  g.fill({ color: 0x000000, alpha: tone === 'hero' ? 0.22 : 0.16 });
}

const walkBob = (moving: boolean, now: number, amplitude: number) => moving ? Math.sin(now / 76) * amplitude : 0;
const footPhase = (moving: boolean, now: number) => moving ? Math.floor(now / 115) % 2 : 0;

function drawSpriteFrame(container: Container, bank: StripBank, key: StripKey, frame: number, x: number, y: number, scale: number, alpha = 1, rotation = 0, anchorY = 0.5) {
  const textures = bank[key];
  if (!textures?.length) return false;
  const sprite = new Sprite(textures[Math.max(0, Math.min(textures.length - 1, frame))]);
  sprite.anchor.set(0.5, anchorY);
  sprite.x = x;
  sprite.y = y;
  sprite.scale.set(scale);
  sprite.alpha = alpha;
  sprite.rotation = rotation;
  container.addChild(sprite);
  return true;
}

function drawStaticTexture(container: Container, bank: StaticBank, key: StaticTextureKey, x: number, y: number, scale: number, alpha = 1, flip = false) {
  const texture = bank[key];
  if (!texture) return false;
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5, 1);
  sprite.x = x;
  sprite.y = y;
  sprite.scale.set(flip ? -scale : scale, scale);
  sprite.alpha = alpha;
  container.addChild(sprite);
  return true;
}

const heroStaticKey = (role: RoleClass): StaticTextureKey => role === 'warrior' ? 'realmir2HeroWarrior' : role === 'mage' ? 'realmir2HeroMage' : 'realmir2HeroTaoist';
const monsterStaticKey = (kind: MonsterKind): StaticTextureKey => kind === 'warrior' ? 'realmir2MonsterWarrior' : kind === 'archer' ? 'realmir2MonsterArcher' : 'realmir2MonsterBeast';

const drawActionFrame = (container: Container, bank: StripBank, role: RoleClass, direction: Direction, action: ActionKey, frame: number, x: number, y: number, scale: number, alpha = 1) => {
  if (drawSpriteFrame(container, bank, actionStripFor(role, direction, action), frame, x, y, scale, alpha, 0, 1)) return true;
  if (drawSpriteFrame(container, bank, actionStripFor(role, fallbackDirection(direction), action), frame, x, y, scale, alpha, 0, 1)) return true;
  if (action === 'idle' || action === 'hurt') {
    if (drawSpriteFrame(container, bank, walkStripFor(role, direction), frame, x, y, scale, alpha, 0, 1)) return true;
    if (drawSpriteFrame(container, bank, walkStripFor(role, fallbackDirection(direction)), frame, x, y, scale, alpha, 0, 1)) return true;
  }
  return drawSpriteFrame(container, bank, walkStripFor(role, direction), frame, x, y, scale, alpha, 0, 1);
};

const drawMonsterFrame = (container: Container, bank: StripBank, kind: MonsterKind, direction: Direction, action: MonsterActionKey, frame: number, x: number, y: number, scale: number, alpha = 1) => {
  if (drawSpriteFrame(container, bank, monsterStripFor(kind, direction, action), frame, x, y, scale, alpha, 0, 1)) return true;
  return drawSpriteFrame(container, bank, monsterStripFor(kind, fallbackDirection(direction), action), frame, x, y, scale, alpha, 0, 1);
};

function drawSkill(g: Graphics, spriteLayer: Container, bank: StripBank, fx: RuntimeEffect, now: number, width: number, height: number) {
  const life = (now - fx.born) / 720;
  if (life >= 1) return;
  const t = clamp01(life);
  const fade = 1 - t;
  const frame = Math.min(7, Math.floor(t * 8));
  const hitX = pct(fx.x, width);
  const hitY = pct(fx.y, height);
  const fromX = pct(fx.fromX, width);
  const fromY = pct(fx.fromY, height);
  const dx = hitX - fromX;
  const dy = hitY - fromY;
  const beamT = easeOut(Math.min(1, t / 0.46));
  const headX = fromX + dx * beamT;
  const headY = fromY + dy * beamT;
  const isWarrior = fx.className.includes('assassin') || fx.className.includes('halfmoon') || fx.className.includes('flame') || fx.className.includes('sky') || fx.className.includes('savage');
  const isMage = fx.className.includes('lightning') || fx.className.includes('fire') || fx.className.includes('ice') || fx.className.includes('laser') || fx.className.includes('repulse');
  const isTao = fx.className.includes('charm') || fx.className.includes('poison') || fx.className.includes('summon') || fx.className.includes('heal') || fx.className.includes('ghost');
  const isMonster = fx.className.includes('monster');

  if (!fx.className.includes('heal') && !fx.className.includes('potion')) {
    const beamColor = isMonster ? 0x9a1e14 : isMage ? 0x78c9ff : isTao ? 0x90d964 : 0xc97522;
    g.moveTo(fromX, fromY - 22);
    g.lineTo(headX, headY - 28);
    g.stroke({ width: isWarrior ? 3 : 2.5, color: beamColor, alpha: Math.max(0, 0.38 - t * 0.34) });
  }

  const strip = stripKeyFor(fx);
  const scale = width < 680 ? 0.66 : 0.88;
  const impactScale = strip === 'realmirHardWarriorImpact' ? scale * 1.02 : strip === 'realmirHardMageImpact' || strip === 'realmirHardTaoistImpact' ? scale * 0.96 : strip === 'warriorAssassinSword' ? scale * 0.9 : strip === 'warriorHalfmoonBlade' || strip === 'warriorFlameSword' ? scale * 1.08 : scale;
  if (drawSpriteFrame(spriteLayer, bank, strip, frame, isTao && strip === 'taoistCharm' ? headX : hitX, isTao && strip === 'taoistCharm' ? headY - 32 : hitY - 38, impactScale, 0.86 * fade)) {
    if (fx.className.includes('treasure-open')) {
      drawSpriteFrame(spriteLayer, bank, 'treasureOpenBurst', frame, hitX, hitY + 6, width < 680 ? 0.72 : 0.98, 0.96 * fade, 0, 1);
    }
    if (strip === 'mageFire' || strip === 'mageFirewallPillar') {
      drawSpriteFrame(spriteLayer, bank, strip, Math.max(0, frame - 2), hitX - 76, hitY - 28, scale * 0.86, 0.62 * fade);
      drawSpriteFrame(spriteLayer, bank, strip, Math.min(7, frame + 2), hitX + 76, hitY - 28, scale * 0.86, 0.62 * fade);
    }
    if (strip === 'mageIceStorm' || strip === 'mageIceRoar') {
      drawSpriteFrame(spriteLayer, bank, strip, Math.max(0, frame - 1), hitX - 46, hitY - 22, scale * 0.72, 0.48 * fade);
      drawSpriteFrame(spriteLayer, bank, strip, Math.min(7, frame + 1), hitX + 46, hitY - 22, scale * 0.72, 0.48 * fade);
    }
  }

  if (isWarrior) {
    const radius = 55 + t * 56;
    const rot = -0.8 + t * 1.8;
    g.arc(hitX, hitY - 36, radius, rot, rot + Math.PI * 1.18);
    g.stroke({ width: 8, color: 0xff8126, alpha: 0.58 * fade });
    g.arc(hitX, hitY - 36, radius - 15, rot + 0.18, rot + Math.PI * 1.02);
    g.stroke({ width: 3, color: 0xfff0a6, alpha: 0.58 * fade });
  } else if (isMage) {
    if (fx.className.includes('ice')) {
      for (let i = 0; i < 16; i += 1) {
        const a = (Math.PI * 2 * i) / 16 + t * 2;
        const r = 22 + i * 3 + t * 38;
        drawDiamond(g, hitX + Math.cos(a) * r, hitY - 34 + Math.sin(a) * r * 0.58, 7, 0xc9f8ff, 0.62 * fade);
      }
    } else if (!fx.className.includes('fire')) {
      g.circle(hitX, hitY - 30, 32 + t * 22);
      g.fill({ color: 0x8bdfff, alpha: 0.16 * fade });
    }
  } else if (isTao) {
    if (fx.className.includes('poison')) {
      for (let i = 0; i < 14; i += 1) {
        const a = i * 1.9 + now / 290;
        const r = 20 + ((i * 13) % 70) + t * 22;
        g.circle(hitX + Math.cos(a) * r, hitY - 35 + Math.sin(a) * r * 0.5, 4 + (i % 3));
        g.fill({ color: 0x6fff55, alpha: 0.32 * fade });
      }
    }
  } else if (isMonster) {
    for (let i = 0; i < 3; i += 1) {
      g.moveTo(hitX - 40 + i * 26, hitY - 86);
      g.lineTo(hitX - 9 + i * 26, hitY - 18);
      g.stroke({ width: 7, color: 0xff3a20, alpha: 0.8 * fade });
      g.stroke({ width: 14, color: 0xff3a20, alpha: 0.18 * fade });
    }
  }
}

function drawAttack(g: Graphics, spriteLayer: Container, bank: StripBank, hit: RuntimeHit, now: number, width: number, height: number) {
  const t = clamp01((now - hit.born) / 520);
  if (t >= 1) return;
  const fade = 1 - t;
  const frame = Math.min(7, Math.floor(t * 8));
  const px = pct(hit.player.x, width);
  const py = pct(hit.player.y, height) - 76;
  const x = pct((hit.player.x + hit.target.x) / 2, width);
  const y = pct((hit.player.y + hit.target.y) / 2, height) - 36;
  const action: ActionKey = hit.roleClass === 'warrior' ? 'attack' : 'cast';
  const windupScale = width < 680 ? 0.62 : 0.86;
  const windupAlpha = 0.74 * fade;
  drawSpriteFrame(spriteLayer, bank, casterWindupKeyFor(hit.roleClass), frame, px, py - (width < 680 ? 2 : 6), windupScale, windupAlpha, 0, 1);
  if (!drawActionFrame(spriteLayer, bank, hit.roleClass, hit.direction, action, frame, px, py, width < 680 ? 0.76 : 0.96, 0.88 * fade)) {
    drawSpriteFrame(spriteLayer, bank, actorStripFor(hit.roleClass), frame, px, py, width < 680 ? 0.66 : 0.82, 0.52 * fade);
  }
  const color = hit.roleClass === 'mage' ? 0x87d7ff : hit.roleClass === 'taoist' ? 0x9cff62 : 0xffa640;
  g.arc(x, y, 42 + t * 46, -0.95 + t, 1.75 + t);
  g.stroke({ width: 7, color, alpha: 0.52 * fade });
  g.arc(x, y, 22 + t * 22, -0.2, 2.8);
  g.stroke({ width: 3, color: 0xfff0b0, alpha: 0.55 * fade });
}

function drawSummon(spriteLayer: Container, g: Graphics, bank: StripBank, summon: RuntimeSummon, now: number, width: number, height: number) {
  const life = (now - summon.born) / 1380;
  if (life >= 1) return;
  const t = clamp01(life);
  const frame = Math.min(7, Math.floor(t * 8));
  const fade = t < 0.16 ? t / 0.16 : t > 0.78 ? (1 - t) / 0.22 : 1;
  const sx = summon.caster.x + (summon.target.x - summon.caster.x) * easeOut(Math.min(1, t * 1.15));
  const sy = summon.caster.y + (summon.target.y - summon.caster.y) * easeOut(Math.min(1, t * 1.15));
  const x = pct(sx, width);
  const y = pct(sy, height) - (width < 680 ? 58 : 68);
  const scale = width < 680 ? 0.72 : 0.98;
  g.ellipse(x, y + 64, 64 * scale, 22 * scale);
  g.fill({ color: 0x74ff63, alpha: 0.1 * fade });
  g.ellipse(x, y + 64, 54 * scale, 18 * scale);
  g.stroke({ width: 3, color: 0xf0c45a, alpha: 0.42 * fade });
  drawSpriteFrame(spriteLayer, bank, 'taoistSummonBeast', frame, x, y, scale, 0.96 * fade, summon.direction.includes('left') ? 0.02 : -0.02);
}

function drawLootPillar(spriteLayer: Container, bank: StripBank, pillar: RuntimeLootPillar, now: number, width: number, height: number) {
  const life = (now - pillar.born) / 1450;
  if (life >= 1) return;
  const frame = Math.floor(now / 92) % 8;
  const fadeIn = Math.min(1, life / 0.18);
  const fadeOut = life > 0.78 ? Math.max(0, (1 - life) / 0.22) : 1;
  const alpha = fadeIn * fadeOut * (pillar.rarity === 'legendary' ? 0.98 : pillar.rarity === 'epic' ? 0.76 : 0.52);
  const scale = width < 680 ? (pillar.rarity === 'legendary' ? 0.84 : 0.66) : (pillar.rarity === 'legendary' ? 1.08 : 0.88);
  drawSpriteFrame(spriteLayer, bank, 'lootLegendaryPillar', frame, pct(pillar.x, width), pct(pillar.y, height) + 8, scale, alpha, 0, 1);
}

function drawPickupRune(spriteLayer: Container, bank: StripBank, rune: RuntimePickupRune, now: number, width: number, height: number) {
  const life = (now - rune.born) / 1080;
  if (life >= 1) return;
  const frame = Math.min(7, Math.floor(clamp01(life) * 8));
  const fadeIn = Math.min(1, life / 0.16);
  const fadeOut = life > 0.72 ? Math.max(0, (1 - life) / 0.28) : 1;
  const rarityBoost = rune.rarity === 'legendary' ? 1.12 : rune.rarity === 'epic' ? 0.98 : rune.rarity === 'rare' ? 0.78 : 0.62;
  const scale = (width < 680 ? 0.56 : 0.76) * rarityBoost;
  const alpha = fadeIn * fadeOut * (rune.rarity === 'gold' || rune.rarity === 'normal' ? 0.54 : 0.82);
  drawSpriteFrame(spriteLayer, bank, 'equipmentPickupRune', frame, pct(rune.x, width), pct(rune.y, height) + 4, scale, alpha, 0, 1);
}

function drawAmbientCaveFlames(spriteLayer: Container, bank: StripBank, now: number, width: number, height: number, mobileStage: boolean) {
  const frame = Math.floor(now / 118) % 8;
  const emberFrame = Math.floor(now / 96) % 8;
  const points = mobileStage
    ? [
      { x: 18, y: 33, scale: 0.48, alpha: 0.36 },
      { x: 82, y: 30, scale: 0.42, alpha: 0.3 },
      { x: 50, y: 72, scale: 0.38, alpha: 0.22 },
    ]
    : [
      { x: 14, y: 36, scale: 0.68, alpha: 0.42 },
      { x: 82, y: 31, scale: 0.58, alpha: 0.34 },
      { x: 28, y: 76, scale: 0.5, alpha: 0.28 },
      { x: 71, y: 77, scale: 0.46, alpha: 0.24 },
    ];
  drawSpriteFrame(spriteLayer, bank, 'realmirCaveEmberDrift', emberFrame, width * 0.5, height * 0.5, width / FRAME, mobileStage ? 0.28 : 0.34, 0, 0.5);
  drawSpriteFrame(spriteLayer, bank, 'realmirCaveSmokeShadow', (emberFrame + 1) % 8, width * 0.5, height * (mobileStage ? 0.6 : 0.62), width / FRAME, mobileStage ? 0.3 : 0.38, 0, 0.5);
  drawSpriteFrame(spriteLayer, bank, 'realmirCaveEmberDrift', (emberFrame + 3) % 8, width * 0.5, height * 0.54, width / FRAME, mobileStage ? 0.16 : 0.2, 0, 0.5);
  drawSpriteFrame(spriteLayer, bank, 'realmirCaveSmokeShadow', (emberFrame + 5) % 8, width * 0.5, height * (mobileStage ? 0.72 : 0.74), width / FRAME, mobileStage ? 0.18 : 0.24, 0, 0.5);
  points.forEach((point, index) => {
    const flicker = 0.86 + Math.sin(now / 170 + index * 1.7) * 0.12;
    drawSpriteFrame(spriteLayer, bank, 'realmirCaveAmbientFlame', (frame + index * 2) % 8, pct(point.x, width), pct(point.y, height), point.scale, point.alpha * flicker, 0, 1);
  });
}

function drawStepDust(spriteLayer: Container, bank: StripBank, x: number, y: number, moving: boolean, now: number, scale: number, alpha: number, mobileStage: boolean, seed = 0) {
  if (!moving) return;
  const frame = Math.floor(now / 72 + seed) % 8;
  const pulse = 0.82 + Math.sin(now / 96 + seed) * 0.12;
  drawSpriteFrame(spriteLayer, bank, 'realmirGroundStepDust', frame, x, y + (mobileStage ? 4 : 6), scale * pulse, alpha, 0, 1);
}

function drawAggroBloodRune(spriteLayer: Container, bank: StripBank, x: number, y: number, monster: MonsterState, active: boolean, now: number, mobileStage: boolean, seed = 0) {
  if (!active) return;
  const frame = Math.floor(now / 96 + seed) % 8;
  const scale = mobileStage ? (monster.elite ? 0.52 : 0.42) : (monster.elite ? 0.72 : 0.56);
  const alpha = (monster.elite ? 0.62 : 0.42) + Math.sin(now / 150 + seed) * 0.08;
  drawSpriteFrame(spriteLayer, bank, 'realmirAggroBloodRune', frame, x, y + (mobileStage ? 4 : 7), scale, alpha, 0, 1);
}

function drawSkillZone(g: Graphics, spriteLayer: Container, bank: StripBank, zone: RuntimeSkillZone, now: number, width: number, height: number, mobileStage: boolean) {
  const life = clamp01((now - zone.born) / 3200);
  if (life >= 1) return;
  const fade = life < 0.12 ? life / 0.12 : life > 0.78 ? (1 - life) / 0.22 : 1;
  const x = pct(zone.x, width);
  const y = pct(zone.y, height);
  const pulse = 1 + Math.sin(now / 170 + zone.id) * 0.08;
  const tone = zone.kind === 'firewall' ? 0xff6b1d : zone.kind === 'poison' ? 0x66ff55 : 0xffc15c;
  const rx = (zone.kind === 'blade' ? 58 : 46) * (mobileStage ? 0.78 : 1) * pulse;
  const ry = (zone.kind === 'blade' ? 16 : 20) * (mobileStage ? 0.78 : 1) * pulse;
  g.ellipse(x, y - 2, rx, ry);
  g.fill({ color: tone, alpha: (zone.kind === 'poison' ? 0.09 : 0.12) * fade });
  g.ellipse(x, y - 2, rx * 0.82, ry * 0.62);
  g.stroke({ width: 2, color: tone, alpha: 0.24 * fade });
  const frame = Math.floor(now / 110 + zone.id) % 8;
  const key: StripKey = zone.kind === 'firewall' ? 'mageFirewallPillar' : zone.kind === 'poison' ? 'taoistPoisonCloud' : 'mirWarriorRealSlashImpact';
  drawSpriteFrame(spriteLayer, bank, key, frame, x, y - (zone.kind === 'firewall' ? 36 : 24), mobileStage ? 0.52 : 0.72, (zone.kind === 'blade' ? 0.34 : 0.46) * fade, 0, 0.72);
  if (zone.kind === 'firewall') {
    drawSpriteFrame(spriteLayer, bank, key, (frame + 2) % 8, x - rx * 0.58, y - 28, mobileStage ? 0.42 : 0.58, 0.34 * fade, 0, 0.72);
    drawSpriteFrame(spriteLayer, bank, key, (frame + 5) % 8, x + rx * 0.58, y - 28, mobileStage ? 0.42 : 0.58, 0.34 * fade, 0, 0.72);
  }
}

function drawNameplate(container: Container, x: number, y: number, name: string, hp: number, maxHp: number, tone: 'hero' | 'enemy' | 'pet', mobileStage: boolean, state?: string) {
  const hpRatio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const nameOffset = tone === 'hero' ? (mobileStage ? 68 : 88) : tone === 'pet' ? (mobileStage ? 44 : 58) : (mobileStage ? 50 : 68);
  const hpOffset = tone === 'hero' ? (mobileStage ? 54 : 72) : tone === 'pet' ? (mobileStage ? 33 : 45) : (mobileStage ? 39 : 52);
  const barW = tone === 'hero' ? (mobileStage ? 58 : 72) : tone === 'pet' ? (mobileStage ? 48 : 58) : (mobileStage ? 50 : 62);
  const barH = mobileStage ? 4 : 5;
  const nameText = new Text({
    text: name,
    style: {
      fill: tone === 'hero' ? 0x66ff76 : tone === 'pet' ? 0xb8ff7a : 0xff6969,
      fontSize: mobileStage ? 10 : 12,
      fontFamily: 'Microsoft YaHei, SimSun, serif',
      fontWeight: '900',
      stroke: { color: 0x050100, width: mobileStage ? 3 : 4 },
    },
  });
  nameText.anchor.set(0.5);
  nameText.x = x;
  nameText.y = y - nameOffset;
  container.addChild(nameText);

  const hpBg = new Graphics();
  hpBg.roundRect(x - barW / 2, y - hpOffset, barW, barH + 2, 2);
  hpBg.fill({ color: 0x050301, alpha: 0.86 });
  hpBg.stroke({ width: 1, color: 0xffe0aa, alpha: 0.34 });
  hpBg.roundRect(x - barW / 2 + 2, y - hpOffset + 2, Math.max(3, (barW - 4) * hpRatio), barH - 1, 1);
  hpBg.fill({ color: tone === 'enemy' ? 0xff3b24 : tone === 'pet' ? 0x8dff55 : 0x56ff5f, alpha: 0.94 });
  container.addChild(hpBg);

  if (state) {
    const tag = new Text({
      text: state,
      style: { fill: state === '刷新中' ? 0xb49a78 : state === '受击' ? 0xfff1a6 : 0xffd35f, fontSize: mobileStage ? 10 : 12, fontFamily: 'Microsoft YaHei, SimSun, serif', fontWeight: '900', stroke: { color: 0x160703, width: 3 } },
    });
    tag.anchor.set(0.5);
    tag.x = x;
    tag.y = y - (mobileStage ? 66 : 90);
    container.addChild(tag);
  }
}

function drawGroundRing(g: Graphics, x: number, y: number, tone: 'hero' | 'target' | 'elite' | 'pet', now: number, mobileStage: boolean) {
  const pulse = 1 + Math.sin(now / 180) * 0.08;
  const rx = (tone === 'elite' ? 48 : tone === 'hero' ? 44 : tone === 'pet' ? 30 : 42) * (mobileStage ? 0.72 : 1) * pulse;
  const ry = (tone === 'elite' ? 17 : tone === 'hero' ? 15 : tone === 'pet' ? 10 : 15) * (mobileStage ? 0.72 : 1) * pulse;
  const color = tone === 'target' ? 0xff2f22 : tone === 'elite' ? 0xffc04d : tone === 'pet' ? 0x91ff58 : 0x4dff62;
  g.ellipse(x, y - 4, rx, ry);
  g.stroke({ width: 2, color, alpha: tone === 'hero' ? 0.54 : 0.48 });
  g.ellipse(x, y - 3, rx * 0.72, ry * 0.68);
  g.fill({ color, alpha: tone === 'hero' ? 0.08 : 0.05 });
}

function drawWorldCue(g: Graphics, labelLayer: Container, player: Point, selected: MonsterState | undefined, destination: Point | null | undefined, dangerZones: RuntimeDangerZone[], canHitTarget: boolean, now: number, width: number, height: number, mobileStage: boolean) {
  if (destination) {
    const dx = pct(destination.x, width);
    const dy = pct(destination.y, height);
    const pulse = 1 + Math.sin(now / 160) * 0.1;
    g.ellipse(dx, dy + 1, (mobileStage ? 18 : 21) * pulse, (mobileStage ? 7 : 9) * pulse);
    g.fill({ color: 0x101b0b, alpha: 0.16 });
    g.stroke({ width: 1.4, color: 0x7ac65a, alpha: 0.34 });
    drawDiamond(g, dx, dy - (mobileStage ? 5 : 7), mobileStage ? 5 : 7, 0xc2b06a, 0.28);
  }

  if (selected && selected.hp > 0) {
    const px = pct(player.x, width);
    const py = pct(player.y, height);
    const sx = pct(selected.x, width);
    const sy = pct(selected.y, height);
    const ringColor = canHitTarget ? 0x79ff66 : 0xffb64b;
    g.ellipse(px, py - 4, mobileStage ? 46 : 64, mobileStage ? 18 : 25);
    g.stroke({ width: 1, color: ringColor, alpha: canHitTarget ? 0.22 : 0.16 });
    g.moveTo(px, py - 12);
    g.lineTo(sx, sy - 13);
    g.stroke({ width: 1.2, color: canHitTarget ? 0xa8b06d : 0xb07744, alpha: 0.2 + Math.sin(now / 130) * 0.035 });
    const cueText = new Text({ text: canHitTarget ? '可攻击' : '距离过远 · 自动追击', style: { fill: canHitTarget ? 0xaaff8e : 0xffd889, fontSize: mobileStage ? 10 : 12, fontFamily: 'Microsoft YaHei, SimSun, serif', fontWeight: '900', stroke: { color: 0x050100, width: 3 } } });
    cueText.anchor.set(0.5);
    cueText.x = (px + sx) / 2;
    cueText.y = (py + sy) / 2 - (mobileStage ? 24 : 32);
    cueText.alpha = mobileStage ? 0.72 : 0.86;
    labelLayer.addChild(cueText);
  }

  dangerZones.forEach((zone) => {
    const zx = pct(zone.x, width);
    const zy = pct(zone.y, height);
    const radius = Math.max(26, (zone.radius / 100) * width);
    const color = zone.kind === 'elite' ? 0xffd859 : zone.kind === 'arrow' ? 0xffe084 : 0xff4223;
    const alpha = 0.36 + Math.sin(now / 90 + zone.id) * 0.08;
    g.ellipse(zx, zy, radius, radius * 0.42);
    g.fill({ color, alpha: zone.kind === 'arrow' ? 0.08 : 0.12 });
    g.stroke({ width: 2, color, alpha });
    const dangerText = new Text({ text: zone.label, style: { fill: 0xffd58a, fontSize: mobileStage ? 10 : 13, fontFamily: 'Microsoft YaHei, SimSun, serif', fontWeight: '900', stroke: { color: 0x110300, width: 3 } } });
    dangerText.anchor.set(0.5);
    dangerText.x = zx;
    dangerText.y = zy - radius * 0.42 - 16;
    labelLayer.addChild(dangerText);
  });
}

export default function MirCombatRenderer({ player, roleClass, monsters, target, skillFx, hitIndex, lootPillars = [], isAttacking, isMoving, direction, recentHurts, playerHp, playerHurtIndex, summonedPet, destination = null, dangerZones = [], skillZones = [], canHitTarget = false }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const layerRef = useRef<Container | null>(null);
  const bankRef = useRef<StripBank>({});
  const staticBankRef = useRef<StaticBank>({});
  const lootPillarsRef = useRef<RuntimeLootPillar[]>(lootPillars);
  const pickupRunesRef = useRef<RuntimePickupRune[]>([]);
  const skillZonesRef = useRef<RuntimeSkillZone[]>(skillZones);
  const propsRef = useRef({ player, roleClass, monsters, target, isAttacking, isMoving, direction, recentHurts, playerHp, playerHurtIndex, summonedPet, destination, dangerZones, canHitTarget });
  const effectsRef = useRef<RuntimeEffect[]>([]);
  const hitsRef = useRef<RuntimeHit[]>([]);
  const summonsRef = useRef<RuntimeSummon[]>([]);
  const seenFxRef = useRef(new Set<number>());
  const lastHitRef = useRef(hitIndex);

  useEffect(() => { propsRef.current = { player, roleClass, monsters, target, isAttacking, isMoving, direction, recentHurts, playerHp, playerHurtIndex, summonedPet, destination, dangerZones, canHitTarget }; }, [player, roleClass, monsters, target, isAttacking, isMoving, direction, recentHurts, playerHp, playerHurtIndex, summonedPet, destination, dangerZones, canHitTarget]);
  useEffect(() => { lootPillarsRef.current = lootPillars; }, [lootPillars]);
  useEffect(() => { skillZonesRef.current = skillZones; }, [skillZones]);

  useEffect(() => {
    const now = performance.now();
    skillFx.forEach((fx) => {
      if (!seenFxRef.current.has(fx.id)) {
        seenFxRef.current.add(fx.id);
        effectsRef.current.push({ ...fx, born: now, roleClass });
        if (fx.className.includes('pickup-rune')) {
          const rarity = fx.className.includes('legendary') ? 'legendary' : fx.className.includes('epic') ? 'epic' : fx.className.includes('rare') ? 'rare' : fx.className.includes('gold') ? 'gold' : 'normal';
          pickupRunesRef.current.push({ id: fx.id, born: now, x: fx.x, y: fx.y, rarity });
        }
        if (fx.className.includes('treasure-open')) {
          pickupRunesRef.current.push({ id: fx.id, born: now, x: fx.x, y: fx.y, rarity: 'legendary' });
        }
        if (fx.className.includes('summon')) {
          summonsRef.current.push({ id: fx.id, born: now, caster: { x: fx.fromX, y: fx.fromY }, target: fx, direction: directionBetween({ x: fx.fromX, y: fx.fromY }, fx) });
        }
      }
    });
  }, [skillFx, roleClass]);

  useEffect(() => {
    if (hitIndex !== lastHitRef.current) {
      const selected = monsters[target] ?? monsters[0];
      if (selected) hitsRef.current.push({ id: hitIndex, born: performance.now(), player, target: selected, roleClass, direction });
      lastHitRef.current = hitIndex;
    }
  }, [hitIndex, monsters, player, roleClass, target, direction]);

  useEffect(() => {
    let destroyed = false;
    const host = hostRef.current;
    if (!host) return undefined;
    const app = new Application();
    const layer = new Container();
    layerRef.current = layer;

    app.init({ backgroundAlpha: 0, antialias: true, resizeTo: host, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true }).then(async () => {
      if (destroyed) {
        app.destroy(true);
        return;
      }
      host.appendChild(app.canvas);
      app.stage.addChild(layer);
      appRef.current = app;
      const g = new Graphics();
      const spriteLayer = new Container();
      const labelLayer = new Container();
      layer.addChild(spriteLayer, g, labelLayer);

      await Promise.all([
        ...Object.entries(stripSources).map(async ([key, src]) => {
          try {
            const texture = await Assets.load<Texture>(src);
            bankRef.current[key as StripKey] = Array.from({ length: 8 }, (_, frame) => new Texture({ source: texture.source, frame: new Rectangle(frame * FRAME, 0, FRAME, FRAME) }));
          } catch (error) {
            if (!String(src).includes('-cast-strip.webp') || !String(src).includes('warrior-')) {
              console.warn('[MirCombatRenderer] failed to load strip', src, error);
            }
          }
        }),
        ...Object.entries(staticTextureSources).map(async ([key, src]) => {
          try {
            staticBankRef.current[key as StaticTextureKey] = await Assets.load<Texture>(src);
          } catch (error) {
            console.warn('[MirCombatRenderer] failed to load static texture', src, error);
          }
        }),
      ]);

      app.ticker.add(() => {
        const now = performance.now();
        const width = app.renderer.width / app.renderer.resolution;
        const height = app.renderer.height / app.renderer.resolution;
        const { player: currentPlayer, monsters: currentMonstersRaw, target: currentTarget, roleClass: currentRoleClass, isMoving: currentIsMoving, direction: currentDirection, isAttacking: currentIsAttacking, recentHurts: currentRecentHurts, playerHp: currentPlayerHp, playerHurtIndex: currentPlayerHurtIndex, summonedPet: currentSummonedPet, destination: currentDestination, dangerZones: currentDangerZones, canHitTarget: currentCanHitTarget } = propsRef.current;
        const currentMonsters = currentMonstersRaw;
        g.clear();
        spriteLayer.removeChildren();
        labelLayer.removeChildren();

        const px = pct(currentPlayer.x, width);
        const py = pct(currentPlayer.y, height);
        const mobileStage = width < 680;
        drawAmbientCaveFlames(spriteLayer, bankRef.current, now, width, height, mobileStage);
        drawWorldCue(g, labelLayer, currentPlayer, currentMonsters[currentTarget], currentDestination, currentDangerZones, currentCanHitTarget, now, width, height, mobileStage);
        skillZonesRef.current.forEach((zone) => drawSkillZone(g, spriteLayer, bankRef.current, zone, now, width, height, mobileStage));
        lootPillarsRef.current.forEach((pillar) => drawLootPillar(spriteLayer, bankRef.current, pillar, now, width, height));
        pickupRunesRef.current = pickupRunesRef.current.filter((rune) => now - rune.born < 1080);
        pickupRunesRef.current.forEach((rune) => drawPickupRune(spriteLayer, bankRef.current, rune, now, width, height));
        const actorEntries = [
          ...currentMonsters.map((monster, index) => ({ kind: 'monster' as const, y: monster.y, monster, index })),
          ...(currentSummonedPet?.active && currentSummonedPet.hp > 0 ? [{ kind: 'pet' as const, y: currentSummonedPet.y, pet: currentSummonedPet }] : []),
          { kind: 'hero' as const, y: currentPlayer.y },
        ].sort((a, b) => a.y - b.y);
        const heroFrame = currentIsMoving ? Math.floor(now / 86) % 8 : Math.floor(now / 180) % 8;
        const heroAction: ActionKey = currentPlayerHp <= 0 ? 'death' : currentPlayerHurtIndex > 0 ? 'hurt' : currentIsAttacking ? (currentRoleClass === 'warrior' ? 'attack' : 'cast') : 'idle';
        const heroAlpha = heroAction === 'hurt' ? 0.78 + Math.sin(now / 36) * 0.16 : heroAction === 'death' ? 0.68 : 0.98;
        const heroScale = mobileStage ? 0.78 : 1.12;
        const heroBob = currentIsMoving && heroAction === 'idle' ? walkBob(true, now, mobileStage ? 1.8 : 3.1) : 0;
        const heroFoot = footPhase(currentIsMoving && heroAction === 'idle', now);
        const monsterScaleFor = (monster: MonsterState) => mobileStage ? (monster.elite ? 0.72 : monster.kind === 'beast' ? 0.7 : monster.kind === 'archer' ? 0.58 : 0.64) : (monster.elite ? 1.02 : monster.kind === 'beast' ? 0.96 : monster.kind === 'archer' ? 0.78 : 0.88);

        actorEntries.forEach((entry) => {
          if (entry.kind === 'hero') {
            drawActorShadow(g, px, py, heroScale, 'hero', currentIsMoving && heroAction === 'idle', now, mobileStage);
            drawStepDust(spriteLayer, bankRef.current, px, py, currentIsMoving && heroAction === 'idle', now, mobileStage ? 0.46 : 0.62, 0.48, mobileStage);
            drawGroundRing(g, px, py, 'hero', now, mobileStage);
            const drawY = py + heroBob;
            if (currentIsMoving && heroAction === 'idle') {
              const footX = (heroFoot ? 1 : -1) * (mobileStage ? 7 : 10);
              g.ellipse(px + footX, py + 1, mobileStage ? 10 : 13, mobileStage ? 3.2 : 4.5);
              g.fill({ color: 0x050302, alpha: 0.32 });
            }
            const heroDrawn = currentIsMoving && heroAction === 'idle'
              ? (drawSpriteFrame(spriteLayer, bankRef.current, walkStripFor(currentRoleClass, currentDirection), heroFrame, px, drawY, heroScale, 0.94, 0, 1)
                || drawSpriteFrame(spriteLayer, bankRef.current, walkStripFor(currentRoleClass, fallbackDirection(currentDirection)), heroFrame, px, drawY, heroScale, 0.9, 0, 1))
              : drawActionFrame(spriteLayer, bankRef.current, currentRoleClass, currentDirection, heroAction, heroFrame, px, drawY, heroScale, heroAlpha);
            if (currentIsAttacking && currentPlayerHp > 0) {
              drawSpriteFrame(spriteLayer, bankRef.current, casterWindupKeyFor(currentRoleClass), heroFrame, px, py - (mobileStage ? 2 : 6), mobileStage ? 0.52 : 0.78, currentRoleClass === 'warrior' ? 0.48 : 0.42, 0, 1);
              drawSpriteFrame(spriteLayer, bankRef.current, 'realmirEquipmentSetGlow', (heroFrame + (currentRoleClass === 'mage' ? 2 : currentRoleClass === 'taoist' ? 4 : 0)) % 8, px, py + (mobileStage ? 3 : 5), mobileStage ? 0.62 : 0.92, currentRoleClass === 'warrior' ? 0.46 : 0.34, 0, 1);
            }
            if (!heroDrawn) {
              drawStaticTexture(spriteLayer, staticBankRef.current, heroStaticKey(currentRoleClass), px, drawY, mobileStage ? 0.5 : 0.7, heroAlpha, currentDirection.includes('left'));
            }
            drawNameplate(labelLayer, px, py, currentRoleClass === 'warrior' ? '龙城战神' : currentRoleClass === 'mage' ? '烈焰法魂' : '幽冥道尊', currentPlayerHp, currentRoleClass === 'warrior' ? 980 : currentRoleClass === 'mage' ? 640 : 760, 'hero', mobileStage, currentPlayerHp <= 0 ? '倒地' : undefined);
            if (heroDrawn && currentIsMoving) {
              g.ellipse(px, py - 2, mobileStage ? 24 : 32, mobileStage ? 7 : 10);
              g.stroke({ width: 2, color: 0xffc266, alpha: 0.18 + Math.sin(now / 120) * 0.06 });
            }
            return;
          }

          if (entry.kind === 'pet') {
            const pet = entry.pet;
            const petX = pct(pet.x, width);
            const petY = pct(pet.y, height);
            const petTarget = currentMonsters[pet.target] ?? currentMonsters[currentTarget] ?? currentPlayer;
            const petDirection = directionBetween(pet, petTarget);
            const petFrame = Math.floor(now / 92) % 8;
            drawActorShadow(g, petX, petY, 0.78, 'pet', true, now, mobileStage);
            drawGroundRing(g, petX, petY, 'pet', now, mobileStage);
            if (!drawSpriteFrame(spriteLayer, bankRef.current, 'taoistSummonBeast', petFrame, petX, petY, mobileStage ? 0.34 : 0.52, 0.88, 0, 1)) {
              drawMonsterFrame(spriteLayer, bankRef.current, 'beast', petDirection, 'walk', petFrame, petX, petY, mobileStage ? 0.34 : 0.5, 0.72);
            }
            drawNameplate(labelLayer, petX, petY, pet.name, pet.hp, pet.maxHp, 'pet', mobileStage);
            return;
          }

          const { monster, index } = entry;
          const mx = pct(monster.x, width);
          const my = pct(monster.y, height);
          const monsterDirection = directionBetween(monster, currentPlayer);
          const monsterScale = monsterScaleFor(monster);
          if (monster.elite) drawGroundRing(g, mx, my, 'elite', now, mobileStage);
          if (index === currentTarget && monster.hp > 0) drawGroundRing(g, mx, my, 'target', now, mobileStage);
          if (monster.hp <= 0) {
            drawActorShadow(g, mx, my, monsterScale * 0.9, 'monster', false, now, mobileStage);
            const respawnFrame = Math.floor(now / 118 + index) % 8;
            drawSpriteFrame(spriteLayer, bankRef.current, 'monsterRespawnRune', respawnFrame, mx, my + (mobileStage ? 2 : 4), mobileStage ? 0.58 : 0.82, monster.elite ? 0.72 : 0.56, 0, 1);
            if (!drawMonsterFrame(spriteLayer, bankRef.current, monster.kind, monsterDirection, 'death', 7, mx, my, monsterScale, 0.72)) {
              drawStaticTexture(spriteLayer, staticBankRef.current, monsterStaticKey(monster.kind), mx, my, mobileStage ? 0.36 : 0.52, 0.5, monsterDirection.includes('left'));
            }
            g.ellipse(mx, my - 4, monster.elite ? 44 : 34, monster.elite ? 15 : 12);
            g.fill({ color: 0x050302, alpha: 0.36 });
            drawNameplate(labelLayer, mx, my, monster.name, 0, monster.maxHp, 'enemy', mobileStage, '刷新中');
            return;
          }
          const gap = Math.hypot(currentPlayer.x - monster.x, currentPlayer.y - monster.y);
          const isHurt = Boolean(currentRecentHurts[index]);
          const isCountering = monster.aggro && gap < 13 && Math.floor(now / 650 + index) % 2 === 0;
          const monsterAction: MonsterActionKey = isHurt ? 'hurt' : isCountering ? 'attack' : 'walk';
          const monsterFrame = isHurt ? Math.min(7, Math.floor(((now - currentRecentHurts[index]) / 65) % 8)) : Math.floor(now / (isCountering ? 70 : 105) + index) % 8;
          const monsterMoving = monster.aggro && gap > monsterAttackVisualRange(monster);
          const monsterBob = monsterAction === 'walk' && monsterMoving ? walkBob(true, now + index * 33, mobileStage ? 1.5 : 2.7) : 0;
          drawActorShadow(g, mx, my, monsterScale, 'monster', monsterMoving, now + index * 41, mobileStage);
          drawAggroBloodRune(spriteLayer, bankRef.current, mx, my, monster, monster.aggro || index === currentTarget || isCountering, now, mobileStage, index * 1.3);
          drawStepDust(spriteLayer, bankRef.current, mx, my, monsterMoving, now, mobileStage ? 0.34 : 0.48, monster.kind === 'beast' ? 0.38 : 0.31, mobileStage, index * 1.9);
          const monsterDrawn = drawMonsterFrame(spriteLayer, bankRef.current, monster.kind, monsterDirection, monsterAction, monsterFrame, mx, my + monsterBob, monsterScale, monster.elite ? 0.9 : 0.78);
          if (!monsterDrawn) {
            const bob = monsterAction === 'walk' ? Math.sin(now / 150 + index) * (mobileStage ? 2 : 4) : 0;
            drawStaticTexture(spriteLayer, staticBankRef.current, monsterStaticKey(monster.kind), mx, my + bob, mobileStage ? (monster.elite ? 0.44 : 0.34) : (monster.elite ? 0.6 : 0.48), monster.elite ? 0.94 : 0.84, monsterDirection.includes('left'));
          }
          if (monsterDrawn || staticBankRef.current[monsterStaticKey(monster.kind)]) {
            if (isHurt) {
              g.circle(mx, my - (mobileStage ? 40 : 54), mobileStage ? 18 : 25);
              g.fill({ color: 0xfff0a0, alpha: 0.13 });
            }
            if (monster.elite) {
              g.ellipse(mx, my - 6, mobileStage ? 34 : 48, mobileStage ? 12 : 17);
              g.stroke({ width: 2, color: 0xffc04d, alpha: 0.24 + Math.sin(now / 160 + index) * 0.1 });
            }
            drawNameplate(labelLayer, mx, my, monster.name, monster.hp, monster.maxHp, 'enemy', mobileStage, isHurt ? '受击' : monster.aggro && gap < 30 ? '追击' : undefined);
          }
        });

        const auraKey: StripKey = currentRoleClass === 'warrior' ? 'warriorWeaponAura' : currentRoleClass === 'mage' ? 'mageMagicShield' : 'taoistSoulGuard';
        const auraFrame = Math.floor(now / 105) % 8;
        const equipmentFrame = Math.floor(now / 118) % 8;
        const auraScale = mobileStage ? 0.54 : 0.82;
        const auraAlpha = currentRoleClass === 'warrior'
          ? (currentIsAttacking ? 0.26 : 0.08)
          : currentRoleClass === 'mage'
            ? 0.13 + Math.sin(now / 180) * 0.03
            : 0.12 + Math.sin(now / 210) * 0.03;
        drawSpriteFrame(spriteLayer, bankRef.current, auraKey, auraFrame, px, py, auraScale, auraAlpha, 0, 1);
        if (currentPlayerHp > 0) {
          const setGlowAlpha = (currentIsAttacking ? 0.36 : 0.16) + Math.sin(now / 240) * 0.035;
          drawSpriteFrame(spriteLayer, bankRef.current, 'realmirEquipmentSetGlow', (equipmentFrame + (currentRoleClass === 'mage' ? 2 : currentRoleClass === 'taoist' ? 4 : 0)) % 8, px, py + (mobileStage ? 3 : 5), mobileStage ? 0.52 : 0.72, setGlowAlpha, 0, 1);
        }
        if (currentPlayerHurtIndex > 0) {
          g.circle(px, py - (mobileStage ? 38 : 50), 25 + Math.sin(now / 50) * 4);
          g.fill({ color: 0xff3a20, alpha: 0.1 });
        }

        const selected = currentMonsters[currentTarget];
        if (false && selected && selected.hp > 0) {
          const sx = pct(selected.x, width);
          const sy = pct(selected.y, height);
          g.ellipse(sx, sy - 4, mobileStage ? 34 : 46, mobileStage ? 12 : 17);
          g.stroke({ width: 2, color: 0xff2d1d, alpha: 0.42 + Math.sin(now / 120) * 0.16 });
        }

        effectsRef.current = effectsRef.current.filter((fx) => now - fx.born < 980);
        hitsRef.current = hitsRef.current.filter((hit) => now - hit.born < 560);
        summonsRef.current = summonsRef.current.filter((summon) => now - summon.born < 1380);
        summonsRef.current.forEach((summon) => drawSummon(spriteLayer, g, bankRef.current, summon, now, width, height));
        hitsRef.current.forEach((hit) => drawAttack(g, spriteLayer, bankRef.current, hit, now, width, height));
        effectsRef.current.forEach((fx) => drawSkill(g, spriteLayer, bankRef.current, fx, now, width, height));

        effectsRef.current.slice(-3).forEach((fx) => {
          const life = (now - fx.born) / 940;
          if (life > 0.84) return;
          const text = new Text({ text: fx.label, style: { fill: 0xffdf8a, fontSize: 14, fontFamily: 'Microsoft YaHei, SimSun, serif', fontWeight: '900', stroke: { color: 0x140600, width: 3 } } });
          text.anchor.set(0.5);
          text.x = pct(fx.x, width);
          text.y = pct(fx.y, height) - 118 - life * 18;
          text.alpha = 1 - life;
          labelLayer.addChild(text);
        });
      });
    });

    return () => {
      destroyed = true;
      appRef.current = null;
      layerRef.current = null;
      app.destroy(true, { children: true });
    };
  }, []);

  return <div ref={hostRef} className="pixi-combat-layer" aria-hidden="true" />;
}
