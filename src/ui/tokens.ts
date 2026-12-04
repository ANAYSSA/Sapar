import { Platform } from 'react-native';
import brand from '../brand/config.json';

export const colors = {
  green: brand.accent,
  paper: brand.background,
  ink: '#172F2A',
  muted: '#526760',
  panel: '#FFFDFA',
  border: '#D9DCCE',
  mint: '#E1EEE4',
  soft: '#F4EFE2',
  brass: '#935522',
  amber: '#F9E9C9',
  error: '#862E27',
  errorBg: '#FBE9DD',
};
export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});
export { brand };
