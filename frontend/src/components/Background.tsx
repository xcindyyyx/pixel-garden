import styles from './Background.module.css';

// Builds a row of simple pine trees as one SVG path
// A fixed seed keeps the trees in the same place on every load
function treeRow(count: number, baseY: number, minHeight: number, maxHeight: number, seed: number) {
  let value = seed;
  const random = () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };

  const step = 1440 / count;
  let path = '';
  for (let i = 0; i <= count; i += 1) {
    const x = i * step + (random() - 0.5) * step * 0.6;
    const height = minHeight + random() * (maxHeight - minHeight);
    const width = height * 0.45;
    // Three stacked triangles make one tree
    for (let tier = 0; tier < 3; tier += 1) {
      const top = baseY - height + tier * height * 0.25;
      const bottom = top + height * 0.5;
      const half = (width / 2) * (0.6 + tier * 0.2);
      path += `M${x} ${top}L${x + half} ${bottom}L${x - half} ${bottom}Z`;
    }
  }
  return path;
}

const backTrees = treeRow(28, 330, 90, 150, 7);
const frontTrees = treeRow(18, 360, 130, 220, 42);

// Each layer is its own element so it can be swapped for a pixel art image later
// To swap one, give its class a background-image in Background.module.css and remove the SVG
// "login" shows the summer pixel art image instead of the drawn night scene
export default function Background({ scene = 'night' }: { scene?: 'night' | 'login' }) {
  if (scene === 'login') {
    return (
      <div className={styles.background} aria-hidden="true">
        <div className={styles.loginImage} />
      </div>
    );
  }

  return (
    <div className={styles.background} aria-hidden="true">
      <div className={styles.sky} />
      <div className={styles.stars} />

      <div className={styles.mountains}>
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <polygon
            className={styles.mountainBack}
            points="0,170 120,110 220,150 340,60 470,140 600,90 720,150 860,50 980,130 1100,80 1240,140 1340,70 1440,120 1440,320 0,320"
          />
          <polygon
            className={styles.mountainFront}
            points="0,220 150,160 290,210 420,140 560,200 700,150 850,215 990,155 1130,205 1280,150 1440,200 1440,320 0,320"
          />
        </svg>
      </div>

      <div className={styles.trees}>
        <svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice">
          <path className={styles.treesBack} d={backTrees} />
          <rect className={styles.treesBack} x="0" y="320" width="1440" height="40" />
          <path className={styles.treesFront} d={frontTrees} />
          <rect className={styles.treesFront} x="0" y="350" width="1440" height="10" />
        </svg>
      </div>
    </div>
  );
}
