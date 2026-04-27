import { characters, quests, servers } from '../data/mock';
import type { GameSnapshot, LoginPayload, LoginResult, MirClient } from './types';

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export class MockMirClient implements MirClient {
  async getServers() {
    await delay(120);
    return servers;
  }

  async login(payload: LoginPayload): Promise<LoginResult> {
    await delay(180);
    if (!payload.serverId) {
      return { ok: false, message: '请选择服务器' };
    }
    return {
      ok: true,
      token: `mock-token-${payload.serverId}`,
      message: '登录成功，正在读取角色列表',
    };
  }

  async getCharacters() {
    await delay(120);
    return characters;
  }

  async enterGame(characterId: string): Promise<GameSnapshot> {
    await delay(160);
    const character = characters.find((item) => item.id === characterId) ?? characters[0];
    return {
      mapName: '熔岩废墟',
      coordinate: [98, 128],
      playerName: character.roleName,
      hp: [12580, 12580],
      mp: [1280, 1280],
      power: character.power,
      quests,
      chat: ['[系统] 欢迎来到《烈焰远征》！', '[世界] 风之子：有人一起打BOSS吗?'],
      monsters: ['血魔战士', '血魔刀兵', '血魔弓手', '血牙魔兽'],
      inventoryItems: [
        { id: -101, name: '回城卷', rarity: 'normal', icon: '卷', source: 'supply' },
        { id: -102, name: '强效太阳水', rarity: 'rare', icon: '水', source: 'supply' },
        { id: -103, name: '随机传送石', rarity: 'rare', icon: '石', source: 'supply' },
      ],
      groundDrops: [
        { id: -1, x: 57, y: 56, name: '金币 x866', rarity: 'gold', icon: '金', beam: false },
        {
          id: -2,
          x: 62,
          y: 58,
          name: '裁决碎片',
          rarity: 'epic',
          icon: '裁',
          beam: true,
          image: '/assets/mir/vendor/opengameart/equipment/mir-real-sword.png',
        },
      ],
      lootTable: [
        { name: '金币 x1288', rarity: 'gold', icon: '金', beam: false },
        { name: '祝福油', rarity: 'rare', icon: '油', beam: false },
        {
          name: '裁决碎片',
          rarity: 'epic',
          icon: '裁',
          beam: true,
          image: '/assets/mir/vendor/opengameart/equipment/mir-real-sword.png',
        },
        {
          name: '炼狱战斧',
          rarity: 'legendary',
          icon: '斧',
          beam: true,
          image: '/assets/mir/vendor/opengameart/equipment/mir-real-hammer.png',
        },
      ],
    };
  }
}
