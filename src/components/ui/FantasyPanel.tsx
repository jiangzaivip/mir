import './ui.css';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  title?: string;
};

export default function FantasyPanel({ title, className = '', children, ...props }: Props) {
  return (
    <section className={`fantasy-panel ${className}`} {...props}>
      {title && <div className="fantasy-panel__title">{title}</div>}
      {children}
    </section>
  );
}
