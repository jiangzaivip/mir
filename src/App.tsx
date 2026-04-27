import { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage/LoginPage';
import CharacterSelectPage from './pages/CharacterSelectPage/CharacterSelectPage';
import GamePage from './pages/GamePage/GamePage';
import VersionBadge from './components/VersionBadge/VersionBadge';
import { mirClient } from './api/mirClient';
import type { GameSnapshot, LoginPayload } from './api/types';
import type { CharacterClass, PageKey, ServerInfo } from './types/game';

export default function App() {
  const [page, setPage] = useState<PageKey>('login');
  const [servers, setServers] = useState<ServerInfo[]>([]);
  const [token, setToken] = useState('');
  const [characters, setCharacters] = useState<CharacterClass[]>([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState('warrior');
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [message, setMessage] = useState('正在读取服务器列表...');

  useEffect(() => {
    mirClient.getServers()
      .then((items) => {
        setServers(items);
        setMessage('');
      })
      .catch((error: Error) => setMessage(error.message));
  }, []);

  const handleLogin = async (payload: LoginPayload) => {
    setMessage('正在连接烈焰服务器...');
    const result = await mirClient.login(payload);
    setMessage(result.message);
    if (!result.ok || !result.token) return;
    setToken(result.token);
    const nextCharacters = await mirClient.getCharacters(result.token);
    setCharacters(nextCharacters);
    setSelectedCharacterId(nextCharacters[0]?.id ?? 'warrior');
    setPage('character');
  };

  const handleEnterGame = async (characterId: string) => {
    setSelectedCharacterId(characterId);
    setMessage('正在进入游戏...');
    const nextSnapshot = await mirClient.enterGame(characterId);
    setSnapshot(nextSnapshot);
    setMessage('');
    setPage('game');
  };

  return (
    <>
      {page === 'login' && <LoginPage servers={servers} message={message} onEnter={handleLogin} />}
      {page === 'character' && (
        <CharacterSelectPage
          characters={characters}
          selectedCharacterId={selectedCharacterId}
          onBack={() => setPage('login')}
          onEnter={handleEnterGame}
        />
      )}
      {page === 'game' && <GamePage snapshot={snapshot} onBackCharacter={() => setPage('character')} />}
      <VersionBadge />
    </>
  );
}
