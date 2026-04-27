import './ui.css';

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: string;
};

export default function FantasyInput({ icon, className = '', ...props }: Props) {
  return (
    <label className={`fantasy-input ${className}`}>
      {icon && <span className="fantasy-input__icon">{icon}</span>}
      <input {...props} />
    </label>
  );
}
