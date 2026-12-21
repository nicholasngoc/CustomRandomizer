import {
  Coffee,
  Groups,
  LocalDrink,
  MilitaryTech,
  Radar,
  Shield,
  SportsEsports,
} from '@mui/icons-material';
import type { SvgIconProps } from '@mui/material/SvgIcon';

const listIcons = {
  arcraiders: Radar,
  deadlock: SportsEsports,
  dow4: Shield,
  gsupps: LocalDrink,
  overwatch2: Groups,
  tea: Coffee,
  warhammer_battlesector: MilitaryTech,
};

export default function RandomizerListIcon({
  listId,
  ...iconProps
}: { listId: string } & SvgIconProps) {
  const Icon = listIcons[listId as keyof typeof listIcons] ?? SportsEsports;
  return <Icon {...iconProps} />;
}
