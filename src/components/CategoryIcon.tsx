import {
  AppWindow,
  Ban,
  BatteryWarning,
  Building2,
  Calendar,
  CalendarDays,
  ChefHat,
  CircleCheck,
  Clock,
  CreditCard,
  Droplet,
  EyeOff,
  FileWarning,
  GraduationCap,
  HelpCircle,
  Infinity as InfinityIcon,
  Keyboard,
  KeyRound,
  Laptop,
  Lock,
  MapPin,
  Monitor,
  MonitorOff,
  MonitorX,
  OctagonAlert,
  Power,
  Printer,
  Projector,
  RefreshCw,
  School,
  Search,
  ShieldOff,
  ShoppingCart,
  SlidersHorizontal,
  Tablet,
  TriangleAlert,
  Turtle,
  Unplug,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Wifi,
  WifiLow,
  WifiOff,
  Zap,
} from 'lucide-react';
import { IconKey } from '../types';

interface CategoryIconProps {
  name: IconKey;
  className?: string;
}

export function CategoryIcon({ name, className = 'w-9 h-9' }: CategoryIconProps) {
  const props = { className, 'aria-hidden': true as const, strokeWidth: 1.75 };

  switch (name) {
    case 'laptop':
      return <Laptop {...props} />;
    case 'wifi':
      return <Wifi {...props} />;
    case 'projector':
      return <Projector {...props} />;
    case 'printer':
      return <Printer {...props} />;
    case 'key':
      return <KeyRound {...props} />;
    case 'apps':
      return <AppWindow {...props} />;
    case 'speaker':
      return <Volume2 {...props} />;
    case 'help':
      return <HelpCircle {...props} />;
    case 'cart':
      return <ShoppingCart {...props} />;
    case 'monitor':
      return <Monitor {...props} />;
    case 'tablet':
      return <Tablet {...props} />;
    case 'idcard':
      return <CreditCard {...props} />;
    case 'graduation':
      return <GraduationCap {...props} />;
    case 'battery':
      return <BatteryWarning {...props} />;
    case 'crack':
      return <MonitorX {...props} />;
    case 'slow':
      return <Turtle {...props} />;
    case 'keyboard':
      return <Keyboard {...props} />;
    case 'refresh':
      return <RefreshCw {...props} />;
    case 'ban':
      return <WifiOff {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'signal-low':
      return <WifiLow {...props} />;
    case 'screen-off':
      return <MonitorOff {...props} />;
    case 'volume-off':
      return <VolumeX {...props} />;
    case 'plug':
      return <Unplug {...props} />;
    case 'power':
      return <Power {...props} />;
    case 'blur':
      return <SlidersHorizontal {...props} />;
    case 'paper-jam':
      return <FileWarning {...props} />;
    case 'droplet':
      return <Droplet {...props} />;
    case 'search':
      return <Search {...props} />;
    case 'eye-off':
      return <EyeOff {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'school':
      return <School {...props} />;
    case 'chef':
      return <ChefHat {...props} />;
    case 'utensils':
      return <Utensils {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'building':
      return <Building2 {...props} />;
    case 'map-pin':
      return <MapPin {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'calendar-days':
      return <CalendarDays {...props} />;
    case 'infinity':
      return <InfinityIcon {...props} />;
    case 'octagon-alert':
      return <OctagonAlert {...props} />;
    case 'triangle-alert':
      return <TriangleAlert {...props} />;
    case 'circle-check':
      return <CircleCheck {...props} />;
    case 'shield-off':
      return <ShieldOff {...props} />;
    default:
      return <Ban {...props} />;
  }
}
