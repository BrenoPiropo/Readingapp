import type { ThemeMode } from './appearance';
export type Palette = {
  mode:ThemeMode; background:string; surface:string; surfaceRaised:string;
  border:string; controlBorder:string; text:string; secondary:string; muted:string;
  accent:string; accentText:string; accentSoft:string; danger:string; dangerSoft:string;
  success:string; successSoft:string; warning:string; track:string; overlay:string;
};

// Editorial palette: neutral paper, graphite ink and restrained burgundy.
export const darkPalette:Palette = {
  mode:'dark', background:'#171619', surface:'#211F23', surfaceRaised:'#2C292E',
  border:'#423C43', controlBorder:'#88818A', text:'#F5F1EF', secondary:'#D9D0D3', muted:'#ADA4AA',
  accent:'#D9A6B6', accentText:'#291920', accentSoft:'#3D2932', danger:'#FFB4AB', dangerSoft:'#482C2C',
  success:'#A8D5BF', successSoft:'#293C34', warning:'#E4C492', track:'#4B454D', overlay:'rgba(17,15,17,0.65)',
};
export const lightPalette:Palette = {
  mode:'light', background:'#F5EFE4', surface:'#FFFBF4', surfaceRaised:'#EAE1D4',
  border:'#D9CDBF', controlBorder:'#766D65', text:'#282326', secondary:'#50464A', muted:'#655B5F',
  accent:'#713A4A', accentText:'#FFFBF4', accentSoft:'#EEDFE1', danger:'#9B342E', dangerSoft:'#FBE5E1',
  success:'#286348', successSoft:'#DDECE2', warning:'#855415', track:'#D9CDBF', overlay:'rgba(40,35,38,0.5)',
};
export const palettes = {dark:darkPalette,light:lightPalette};
// Kept as a reference palette for non-UI tests; UI consumes usePalette().
export const palette=darkPalette;
export const spacing = {xs:4,sm:8,md:12,lg:16,xl:20,xxl:24} as const;
export const TOUCH_TARGET = 48;
export const radius={small:8,control:12,card:16,large:20,pill:999} as const;
export const typography={display:32,heading:24,section:19,body:16,caption:13} as const;
