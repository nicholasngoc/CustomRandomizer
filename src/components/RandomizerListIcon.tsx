import {
  Coffee,
  LocalDrink,
  Shield,
  SportsEsports,
} from '@mui/icons-material';
import type { SvgIconProps } from '@mui/material/SvgIcon';

const listIcons = {
  deadlock: SportsEsports,
  dow4: Shield,
  gsupps: LocalDrink,
  tea: Coffee,
};

export default function RandomizerListIcon({
  listId,
  ...iconProps
}: { listId: string } & SvgIconProps) {
  const Icon = listIcons[listId as keyof typeof listIcons] ?? SportsEsports;
  return <Icon {...iconProps} />;
}
