import type { CharacterClass, ServerInfo } from '../types/game';

export type LoginPayload = {
  account: string;
  password: string;
  serverId: string;
};

export type LoginResult = {
  ok: boolean;
  token?: string;
  message: string;
};

export type WorldMonster = {
  id: string;
  name: string;
  kind: 'warrior' | 'archer' | 'beast';
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  level: number;
  aggro: boolean;
  elite: boolean;
};

export type SnapshotInventoryItem = {
  id: number;
  name: string;
  rarity: string;
  icon: string;
  source: 'drop' | 'quest' | 'supply' | string;
  image?: string | null;
};

export type SnapshotGroundDrop = {
  id: number;
  x: number;
  y: number;
  name: string;
  rarity: string;
  icon: string;
  beam: boolean;
  image?: string | null;
};

export type SnapshotLootPreview = {
  name: string;
  rarity: string;
  icon: string;
  beam: boolean;
  image?: string | null;
};

export type GameSnapshot = {
  mapName: string;
  coordinate: [number, number];
  playerName: string;
  hp: [number, number];
  mp: [number, number];
  power: number;
  quests: Array<[string, string]>;
  chat: string[];
  monsters: string[];
  worldMonsters?: WorldMonster[];
  inventoryItems?: SnapshotInventoryItem[];
  groundDrops?: SnapshotGroundDrop[];
  lootTable?: SnapshotLootPreview[];
};

export interface MirClient {
  getServers(): Promise<ServerInfo[]>;
  login(payload: LoginPayload): Promise<LoginResult>;
  getCharacters(token: string): Promise<CharacterClass[]>;
  enterGame(characterId: string): Promise<GameSnapshot>;
}
