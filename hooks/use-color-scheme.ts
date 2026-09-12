import { useColorScheme as useRNColorScheme } from 'react-native';

// React Native's ColorSchemeName includes 'unspecified'; the theme only has
// light and dark, so collapse anything that isn't dark down to light.
export function useColorScheme(): 'light' | 'dark' {
  return useRNColorScheme() === 'dark' ? 'dark' : 'light';
}
