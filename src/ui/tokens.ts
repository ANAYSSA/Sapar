import { Platform } from 'react-native';
import brand from '../brand/config.json';

export const colors = {
  green: brand.accent,
  paper: brand.background,
  ink: '#122C2C',
  muted: '#4B635F',
  panel: '#FFFFFF',
  border: '#CAD6D0',
  mint: '#E0EEE8',
  soft: '#F0F1E7',
  brass: '#835625',
  amber: '#F5E6C4',
  error: '#842D28',
  errorBg: '#FCEAE0',
  canopy: '#103C39',
  headerInk: '#FBFAEF',
  headerMuted: '#CFDED0',
  gold: '#F1C276',
};
export const frame = { maximum: 1680, tablet: 840 };
export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});
export { brand };
