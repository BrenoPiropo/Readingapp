import React,{createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {useColorScheme} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import {Palette,palettes} from './tokens';
import {ThemePreference,parseThemePreference,resolveTheme,THEME_STORAGE_KEY} from './appearance';
type ThemeState={palette:Palette;preference:ThemePreference;setPreference:(value:ThemePreference)=>void;ready:boolean;storageError:boolean};
const ThemeContext=createContext<ThemeState|null>(null);
export function AppThemeProvider({children}:{children:React.ReactNode}){
 const system=useColorScheme();
 const [preference,setValue]=useState<ThemePreference>('system');
 const [ready,setReady]=useState(false);
 const [storageError,setStorageError]=useState(false);
 const changed=useRef(false);
 const writes=useRef<Promise<unknown>>(Promise.resolve());
 useEffect(()=>{let active=true;
  AsyncStorage.getItem(THEME_STORAGE_KEY).then(value=>{if(active&&!changed.current)setValue(parseThemePreference(value));})
   .catch(()=>{if(active)setStorageError(true);}).finally(()=>{if(active)setReady(true);});
  return()=>{active=false;};
 },[]);
 const setPreference=React.useCallback((value:ThemePreference)=>{
  changed.current=true;setValue(value);setStorageError(false);
  writes.current=writes.current.catch(()=>{}).then(()=>AsyncStorage.setItem(THEME_STORAGE_KEY,value)).catch(()=>setStorageError(true));
 },[]);
 const palette=palettes[resolveTheme(preference,system)];
 useEffect(()=>{void SystemUI.setBackgroundColorAsync(palette.background).catch(()=>{});},[palette]);
 const context=useMemo(()=>({palette,preference,setPreference,ready,storageError}),[palette,preference,setPreference,ready,storageError]);
 return <ThemeContext.Provider value={context}>{children}</ThemeContext.Provider>;
}
export function useAppTheme(){const value=useContext(ThemeContext);if(!value)throw new Error('AppThemeProvider ausente');return value;}
export function usePalette(){return useAppTheme().palette;}
export function useThemedStyles<T>(factory:(palette:Palette)=>T):T{
 const palette=usePalette();return useMemo(()=>factory(palette),[factory,palette]);
}
