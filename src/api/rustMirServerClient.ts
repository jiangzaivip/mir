import type { GameSnapshot, LoginPayload, LoginResult, MirClient } from './types';
import type { CharacterClass, ServerInfo } from '../types/game';

export class RustMirServerClient implements MirClient {
  constructor(private readonly baseUrl: string) {}

  async getServers(): Promise<ServerInfo[]> {
    return this.request('/api/servers');
  }

  async login(payload: LoginPayload): Promise<LoginResult> {
    return this.request('/api/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getCharacters(token: string): Promise<CharacterClass[]> {
    return this.request('/api/characters', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async enterGame(characterId: string): Promise<GameSnapshot> {
    return this.request('/api/enter-game', {
      method: 'POST',
      body: JSON.stringify({ characterId }),
    });
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });

    if (!response.ok) {
      throw new Error(`Rust 游戏服务端请求失败：${response.status}`);
    }

    return response.json() as Promise<T>;
  }
}
