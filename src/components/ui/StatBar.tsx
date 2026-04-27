import './ui.css';

type Props = {
  label: string;
  value: number;
  max: number;
  color: string;
};

export default function StatBar({ label, value, max, color }: Props) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="stat-bar">
      <div className="stat-bar__row">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="stat-bar__track">
        <div className="stat-bar__fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
