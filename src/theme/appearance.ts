export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';
export function parseThemePreference(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
}
export function resolveTheme(preference: ThemePreference, system: ThemeMode | null | undefined): ThemeMode {
  return preference === 'system' ? (system === 'light' ? 'light' : 'dark') : preference;
}
export const THEME_STORAGE_KEY = 'readingapp.appearance.v1';
