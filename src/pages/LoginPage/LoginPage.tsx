import { useState } from 'react';
import FantasyButton from '../../components/ui/FantasyButton';
import FantasyInput from '../../components/ui/FantasyInput';
import FantasyPanel from '../../components/ui/FantasyPanel';
import type { LoginPayload } from '../../api/types';
import type { ServerInfo } from '../../types/game';
import './LoginPage.css';

type Props = {
  servers: ServerInfo[];
  message: string;
  onEnter: (payload: LoginPayload) => void;
};

const serverStatusLabel: Record<ServerInfo['status'], string> = {
  smooth: '流畅',
  busy: '火爆',
  maintenance: '维护',
};

export default function LoginPage({ servers, message, onEnter }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [serverOpen, setServerOpen] = useState(false);
  const [serverId, setServerId] = useState(servers[0]?.id ?? 'ly-1');
  const [modal, setModal] = useState<'notice' | 'register' | 'recover' | null>(null);
  const server = servers.find((item) => item.id === serverId) ?? servers[0] ?? { id: 'ly-1', name: '烈焰1服', recommended: true, status: 'smooth' as const };

  const submit = () => onEnter({ account, password, serverId: server.id });

  return (
    <main className="login-page page-bg">
      <div className="fortress fortress-left" />
      <div className="fortress fortress-right" />
      <div className="hell-gate">
        <span className="gate-eye left-eye" />
        <span className="gate-eye right-eye" />
      </div>
      <div className="chain chain-a" />
      <div className="chain chain-b" />
      <div className="brazier brazier-left" />
      <div className="brazier brazier-right" />
      <div className="ember ember-a" />
      <div className="ember ember-b" />
      <div className="ember ember-c" />
      <div className="ember ember-d" />
      <div className="ember ember-e" />

      <header className="game-brand">
        <div className="demon-mark">◆</div>
        <h1>烈焰远征</h1>
        <p>战火不熄 · 传奇永恒</p>
      </header>

      <FantasyPanel className="login-card">
        <div className="login-card__gem">◆</div>
        <div className="login-tabs"><span className="active">账号登录</span><span>扫码登录</span><span>游客试玩</span></div>
        <form className="login-form" onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <FantasyInput icon="♟" placeholder="请输入账号" value={account} onChange={(event) => setAccount(event.target.value)} />
          <div className="password-line">
            <FantasyInput icon="🔒" placeholder="请输入密码" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button className="eye-btn" type="button" onClick={() => setShowPassword((value) => !value)}>{showPassword ? '显' : '隐'}</button>
          </div>
          <div className="server-wrap">
            <button className={`server-select ${serverOpen ? 'open' : ''}`} type="button" onClick={() => setServerOpen((value) => !value)}>
              <span>☰ 选择服务器</span>
              <strong>{server.name}{server.recommended ? '（推荐）' : ''}</strong>
              <span>⌄</span>
            </button>
            {serverOpen && (
              <div className="server-list">
                {servers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.id === server.id ? 'selected' : ''}
                    onClick={() => { setServerId(item.id); setServerOpen(false); }}
                  >
                    <b>{item.name}</b>
                    <span>{item.recommended ? '推荐' : '经典'} · {serverStatusLabel[item.status]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="server-status">
            <span><i className={`status-${server.status}`} /> 当前服务器：{server.name}</span>
            <strong>{serverStatusLabel[server.status]}</strong>
          </div>
          {message && <div className="login-message">{message}</div>}
          <FantasyButton className="enter-button" type="submit">进入游戏</FantasyButton>
          <div className="login-actions">
            <FantasyButton variant="secondary" type="button" onClick={() => setModal('register')}>✚ 注册账号</FantasyButton>
            <FantasyButton variant="secondary" type="button" onClick={() => setModal('recover')}>↻ 找回密码</FantasyButton>
          </div>
        </form>
      </FantasyPanel>

      <footer className="announcement">
        <span>📣【公告】全新服务器 '烈焰1服' 已开启，热血征程等你来战！</span>
        <button onClick={() => setModal('notice')}>查看更多&gt;&gt;</button>
      </footer>

      {modal && (
        <div className="login-modal" role="dialog" aria-modal="true">
          <FantasyPanel className="login-modal-card">
            <button className="modal-close" onClick={() => setModal(null)}>×</button>
            {modal === 'notice' && <><h2>沙巴克战前公告</h2><p>新区冲榜、首杀奖励、行会争霸将在今晚陆续开放。当前版本为前端 + 自研 Rust 服务端原型，正在逐步接入真实角色、地图和战斗同步。</p></>}
            {modal === 'register' && <><h2>注册账号</h2><p>注册入口已预留。正式接入自研 Rust 账号服务后，这里会补齐账号注册、安全验证和角色创建流程。</p></>}
            {modal === 'recover' && <><h2>找回密码</h2><p>找回密码弹窗已预留。后续接入账号安全接口后补齐短信 / 邮箱验证。</p></>}
            <FantasyButton onClick={() => setModal(null)}>我知道了</FantasyButton>
          </FantasyPanel>
        </div>
      )}
    </main>
  );
}
