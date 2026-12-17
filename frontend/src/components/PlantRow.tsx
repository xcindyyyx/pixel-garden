import type { Plant } from '../api';

interface Props {
  plant: Plant;
  onToggle: (plant: Plant) => void;
  onDelete: (plant: Plant) => void;
}

export default function PlantRow({ plant, onToggle, onDelete }: Props) {
  return (
    <li>
      {plant.name}: {plant.stageName}, {plant.health}, streak {plant.streak}, missed {plant.missedDays}{' '}
      <button onClick={() => onToggle(plant)}>{plant.doneToday ? 'Undo' : 'Done today'}</button>{' '}
      <button onClick={() => onDelete(plant)}>Delete</button>
    </li>
  );
}
