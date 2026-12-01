import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";

export { formatUiTemplate as fmt };

export function useV2Ui() {
  const { locale, ready, ui, home3d } = useLocalizedData();
  return { locale, ready, ui, home3d, fmt: formatUiTemplate };
}
