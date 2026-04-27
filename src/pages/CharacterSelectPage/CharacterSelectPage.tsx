import { useEffect, useMemo, useState } from 'react';
import FantasyButton from '../../components/ui/FantasyButton';
import FantasyPanel from '../../components/ui/FantasyPanel';
import StatBar from '../../components/ui/StatBar';
import { characters as fallbackCharacters } from '../../data/mock';
import type { CharacterClass } from '../../types/game';
import './CharacterSelectPage.css';

type Props = {
  characters: CharacterClass[];
  selectedCharacterId: string;
  onEnter: (characterId: string) => void;
  onBack: () => void;
};

const equipmentNames = ['屠龙', '圣战盔', '天魔甲', '麻痹戒', '金手镯', '战神靴', '幸运链', '护身符'];

export default function CharacterSelectPage({ characters, selectedCharacterId, onEnter, onBack }: Props) {
  const list = characters.length ? characters : fallbackCharacters;
  const initialIndex = Math.max(0, list.findIndex((item) => item.id === selectedCharacterId));
  const [index, setIndex] = useState(initialIndex);
  const [panel, setPanel] = useState<'create' | 'delete' | 'rename' | null>(null);
  const current = list[index] ?? list[0];
  const switchTo = (step: number) => setIndex((index + step + list.length) % list.length);
  const totalPower = useMemo(() => list.reduce((sum, item) => sum + item.power, 0), [list]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') switchTo(-1);
      if (event.key === 'ArrowRight') switchTo(1);
      if (event.key === 'Enter') onEnter(current.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <main className="character-page page-bg">
      <div className="temple-dragon left-dragon" />
      <div className="temple-dragon right-dragon" />
      <header className="character-header">
        <h1 className="page-title">角色选择</h1>
        <div className="account-summary"><span>账号角色：{list.length}/3</span><b>总战力 {totalPower}</b></div>
      </header>
      <section className="character-layout">
        <button className="switch-arrow left" onClick={() => switchTo(-1)}>‹</button>
        <div className="stage">
          <div className="summon-circle" />
          {list.map((char, i) => (
            <button
              key={char.id}
              className={`hero-card hero-card--${char.id} ${i === index ? 'active' : ''}`}
              style={{ '--hero-color': char.color } as React.CSSProperties}
              onClick={() => setIndex(i)}
            >
              <div className="hero-aura" />
              <div className="hero-level">Lv.{char.level}</div>
              <div className="hero-figure" style={{ '--hero': char.color } as React.CSSProperties}>
                <span className="hero-head" />
                <span className="hero-shoulder left-shoulder" />
                <span className="hero-shoulder right-shoulder" />
                <span className="hero-body" />
                <span className="hero-cape" />
                <span className="hero-weapon" />
              </div>
              <strong>{char.name}</strong>
              <small>{char.description}</small>
            </button>
          ))}
        </div>
        <button className="switch-arrow right" onClick={() => switchTo(1)}>›</button>

        <FantasyPanel className="class-panel">
          <div className="class-emblem" style={{ color: current.color }}>{current.name.slice(0, 1)}</div>
          <h2>{current.name}</h2>
          <p>{current.tags}</p>
          <div className="role-name">{current.roleName} · {current.weapon}</div>
          <div className="level-power">
            <span>等级：Lv.{current.level}</span>
            <strong>战斗力：{current.power}</strong>
          </div>
          <h3>基础属性</h3>
          <div className="stat-list">
            {current.stats.map((stat) => <StatBar key={stat.label} {...stat} />)}
          </div>
          <h3>装备预览</h3>
          <div className="equipment-grid">
            {equipmentNames.map((item, idx) => <span key={item} title={item} className={idx < 3 ? 'rare' : ''}>{item.slice(0, 1)}</span>)}
          </div>
          <div className="class-tip">快捷键：← / → 切换角色，Enter 进入游戏</div>
        </FantasyPanel>
      </section>
      <nav className="character-actions">
        <FantasyButton variant="secondary" onClick={() => setPanel('create')}>✚ 创建</FantasyButton>
        <FantasyButton variant="secondary" onClick={() => setPanel('delete')}>🗑 删除</FantasyButton>
        <FantasyButton onClick={() => onEnter(current.id)}>进入游戏</FantasyButton>
        <FantasyButton variant="secondary" onClick={() => setPanel('rename')}>✎ 改名</FantasyButton>
        <FantasyButton variant="secondary" onClick={onBack}>↩ 返回</FantasyButton>
      </nav>
      {panel && (
        <div className="character-modal">
          <FantasyPanel className="character-modal-card">
            <button className="modal-close" onClick={() => setPanel(null)}>×</button>
            {panel === 'create' && <><h2>创建角色</h2><p>创建角色流程已预留：后续会接职业选择、取名、外观预览和 OpenMir2 创建角色接口。</p></>}
            {panel === 'delete' && <><h2>删除角色</h2><p>危险操作会在真实接口接入后加入二次确认和安全验证。当前仅做前端交互展示。</p></>}
            {panel === 'rename' && <><h2>角色改名</h2><input placeholder={`新的${current.name}角色名`} /><p>改名卡、名称检测接口将在后续补齐。</p></>}
            <FantasyButton onClick={() => setPanel(null)}>确认</FantasyButton>
          </FantasyPanel>
        </div>
      )}
    </main>
  );
}
