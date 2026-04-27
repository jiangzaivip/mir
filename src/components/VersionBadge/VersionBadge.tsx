import { useState } from 'react';
import { frontendVersion } from '../../data/version';
import './VersionBadge.css';

export default function VersionBadge() {
  const [open, setOpen] = useState(false);

  return (
    <aside className={`version-widget ${open ? 'open' : ''}`}>
      <button className="version-toggle" onClick={() => setOpen((value) => !value)}>
        {frontendVersion.version} · 进度
      </button>
      {open && (
        <div className="version-panel">
          <h2>{frontendVersion.name}</h2>
          <strong>{frontendVersion.version} / {frontendVersion.date}</strong>
          <p>{frontendVersion.summary}</p>
          <h3>已完成</h3>
          <ul>{frontendVersion.completed.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>下一步</h3>
          <ul>{frontendVersion.next.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      )}
    </aside>
  );
}
