import type { ThemeMode } from './appearance';
export type Palette = {
  mode:ThemeMode; background:string; surface:string; surfaceRaised:string;
  border:string; controlBorder:string; text:string; secondary:string; muted:string;
  accent:string; accentText:string; accentSoft:string; danger:string; dangerSoft:string;
  success:string; successSoft:string; warning:string; track:string; overlay:string;
};

// DS 2.0 — Penpot. Green is reserved for successful reading/status feedback.
export const darkPalette:Palette = {
  mode:'dark', background:'#151D2A', surface:'#1E2939', surfaceRaised:'#26364D',
  border:'#35445B', controlBorder:'#7586A3', text:'#F1F4F8', secondary:'#B7C3D3', muted:'#AAB9CD',
  accent:'#A8BFE7', accentText:'#151D2A', accentSoft:'#26364D', danger:'#FFAFB8', dangerSoft:'#432A35',
  success:'#A8D5BF', successSoft:'#253C32', warning:'#F6C477', track:'#35445B', overlay:'rgba(21,29,42,0.72)',
};
export const lightPalette:Palette = {
  mode:'light', background:'#F7F8FA', surface:'#FFFFFF', surfaceRaised:'#E7EDF6',
  border:'#DCE1E7', controlBorder:'#788598', text:'#19212D', secondary:'#535F70', muted:'#535F70',
  accent:'#263E66', accentText:'#FFFFFF', accentSoft:'#E7EDF6', danger:'#A32638', dangerSoft:'#FBE5E9',
  success:'#286348', successSoft:'#E5F3E9', warning:'#89530C', track:'#DCE1E7', overlay:'rgba(25,33,45,0.55)',
};
export const palettes = {dark:darkPalette,light:lightPalette};
// Kept as a reference palette for non-UI tests; UI consumes usePalette().
export const palette=darkPalette;
export const spacing = {xs:4,sm:8,md:12,lg:16,xl:20,xxl:24} as const;
export const TOUCH_TARGET = 48;
export const radius={small:8,control:12,card:16,large:20,pill:999} as const;
export const typography={display:32,heading:24,section:20,body:16,caption:13} as const;
export const fonts={heading:'Manrope_700Bold',body:'Inter_400Regular',strong:'Inter_600SemiBold',bold:'Inter_700Bold'} as const;
