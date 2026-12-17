import type { GardenData, Plant } from '../api';
import PlantRow from './PlantRow';

interface Props {
  garden: GardenData;
  onToggle: (plant: Plant) => void;
  onDelete: (plant: Plant) => void;
}

export default function Garden({ garden, onToggle, onDelete }: Props) {
  return (
    <>
      <h2>My garden ({garden.today})</h2>
      <ul>
        {garden.plants.map((plant) => (
          <PlantRow key={plant.id} plant={plant} onToggle={onToggle} onDelete={onDelete} />
        ))}
        {garden.plants.length === 0 && <li>No habits yet. Add one above</li>}
      </ul>
    </>
  );
}
