import { useSettingsStore } from './useSettingsStore';
import { createTypography } from '@/constants/typography';

export const useDynamicTypography = () => {
  const { fontSize } = useSettingsStore();
  return createTypography(fontSize);
}; 