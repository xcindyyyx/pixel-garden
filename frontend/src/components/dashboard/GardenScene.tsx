import type { Plant } from '../../api';
import { habitColor } from '../../stats';
import Card from './Card';
import PixelPlant from './PixelPlant';
import styles from './GardenScene.module.css';

// First word of the habit, so "Drink water" becomes "Drink"
function shortName(name: string) {
  return name.split(/\s+/)[0];
}

export default function GardenScene({ plants }: { plants: Plant[] }) {
  return (
    <Card
      title="Your garden"
      aside={
        <button type="button" className={styles.link} title="Coming soon">
          Open garden
        </button>
      }
      className={styles.card}
    >
      <div className={styles.scene}>
        {plants.length === 0 ? (
          <p className={styles.empty}>Your garden is empty. Add a habit to plant a seed</p>
        ) : (
          <ul className={styles.plants}>
            {plants.map((plant, index) => (
              <li key={plant.id} className={styles.plot}>
                <PixelPlant plant={plant} color={habitColor(index)} className={styles.plant} />
                <span className={styles.label} title={`${plant.name}: ${plant.stageName}, ${plant.health}`}>
                  {shortName(plant.name)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
