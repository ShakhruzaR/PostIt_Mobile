import {
  Home,
  Settings,
  StickyNote,
  FileText,
  Image,
  Video,
  Sticker,
  Palette,
  SquareStack,
  Copy,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize,
  Bell,
  Plus,
  X,
  Check,
  Calendar,
  LogOut,
  Upload,
  ArrowRight,
  ArrowLeft,
  CopyPlus,
  ArrowUp,
  ArrowDown,
} from 'lucide-react-native';

const ICONS = {
  home: Home,
  settings: Settings,
  sticky: StickyNote,
  paper: FileText,
  image: Image,
  video: Video,
  sticker: Sticker,
  palette: Palette,
  front: ArrowUp,
  back: ArrowDown,
  duplicate: CopyPlus,
  rotate: RotateCcw,
  trash: Trash2,
  zoomIn: ZoomIn,
  zoomOut: ZoomOut,
  fit: Maximize,
  bell: Bell,
  plus: Plus,
  x: X,
  check: Check,
  calendar: Calendar,
  logout: LogOut,
  upload: Upload,
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export default function Icon({
  name,
  size = 20,
  color = '#1f1a16',
  strokeWidth = 1.8,
}: IconProps) {
  const IconComponent = ICONS[name];

  return (
    <IconComponent
      size={size}
      color={color}
      strokeWidth={strokeWidth}
    />
  );
}