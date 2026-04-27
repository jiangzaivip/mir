import './ui.css';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'round';
};

export default function FantasyButton({ variant = 'primary', className = '', ...props }: Props) {
  return <button className={`fantasy-button fantasy-button--${variant} ${className}`} {...props} />;
}
