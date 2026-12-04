import { Platform } from 'react-native';
import brand from '../brand/config.json';

export const colors = {
  green: brand.accent,
  paper: brand.background,
  ink: '#173A32',
  muted: '#526C61',
  panel: '#FFFDF7',
  border: '#D8D6C4',
  mint: '#E3EFE1',
  soft: '#F2EEDD',
  brass: '#835625',
  amber: '#F5E6C4',
  error: '#842D28',
  errorBg: '#FCEAE0',
  canopy: '#073F38',
  headerInk: '#FFF6DC',
  headerMuted: '#CFDED0',
  gold: '#D3B17A',
};
export const frame = { maximum: 1760, tablet: 840 };
export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});
export { brand };
