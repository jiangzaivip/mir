export type PageKey = 'login' | 'character' | 'game';

export type CharacterClass = {
  id: 'warrior' | 'mage' | 'taoist';
  name: string;
  roleName: string;
  tags: string;
  description: string;
  level: number;
  power: number;
  color: string;
  element: string;
  weapon: string;
  stats: Array<{ label: string; value: number; max: number; color: string }>;
};

export type ServerInfo = {
  id: string;
  name: string;
  recommended: boolean;
  status: 'smooth' | 'busy' | 'maintenance';
};
