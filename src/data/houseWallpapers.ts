const wallpaperModules = import.meta.glob<string>(
  "../assets/wallpapers/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true, import: "default" }
);

/**
 * Retorna as URLs empacotadas de até 3 planos de fundo salvos em
 * `src/assets/wallpapers/casa-XX/` ordenados alfabeticamente (`01`, `02`, `03`).
 */
export function getHouseWallpapers(houseNumber: number): string[] {
  const padded = String(houseNumber).padStart(2, "0");
  const folderSegment = `/casa-${padded}/`;

  return Object.entries(wallpaperModules)
    .filter(([path]) => path.includes(folderSegment))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 3)
    .map(([, url]) => url);
}
