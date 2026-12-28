/**
 * Real screens captured from the Hyper Tutor app, in both themes.
 * To refresh one, replace `<name>-light.webp` and `<name>-dark.webp` in src/assets/app.
 */
const files = import.meta.glob<string>('../../assets/app/*.webp', { eager: true, import: 'default', query: '?url' });

const sizes = {
  dashboard: [1440, 900], phone: [390, 844], lumo: [420, 836], review: [752, 540],
  quizicle: [926, 560], focus: [976, 633], progress: [822, 530], planner: [822, 640],
} as const;

export function Shot({ name, alt, className = '' }: { name: keyof typeof sizes; alt: string; className?: string }) {
  const [width, height] = sizes[name];
  // The hidden theme's image is display: none, so lazy loading never fetches it.
  return (
    <div className={`shot ${className}`}>
      {(['light', 'dark'] as const).map((theme) => (
        <img key={theme} className={`shot-${theme}`} src={files[`../../assets/app/${name}-${theme}.webp`]} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      ))}
    </div>
  );
}
