import { useFonts as useExpoFonts } from 'expo-font';
import {
  Lato_100Thin,
  Lato_300Light,
  Lato_300Light_Italic,
  Lato_400Regular,
  Lato_700Bold,
  Lato_900Black,
  Lato_900Black_Italic,
} from '@expo-google-fonts/lato';
import {
  Roboto_700Bold,
} from '@expo-google-fonts/roboto';

export type FontFamily = 'lato'

interface FontConfig {
  [key: string]: any;
}

// Configuration avec les anciens noms de polices pour compatibilité Tailwind
const FONT_CONFIGS: Record<FontFamily, FontConfig> = {
  lato: {
    // Anciens noms utilisés dans Tailwind
    logoName: Roboto_700Bold,

    SemiBold: Lato_700Bold,
    Medium: Lato_700Bold,
    Regular: Lato_400Regular,
    Thin: Lato_100Thin,
    ExtraLightItalic: Lato_300Light_Italic,
    Light: Lato_300Light,
    LightItalic: Lato_300Light_Italic,
    Bold: Lato_700Bold,
    ExtraBold: Lato_900Black,
    ExtraBoldItalic: Lato_900Black_Italic,
    Black: Lato_900Black,
    BlackItalic: Lato_900Black_Italic,
  }
};

/**
 * Hook personnalisé pour charger les polices avec noms standard
 * @param fontFamily - La famille de police à charger ('lato', 'open-sans', 'roboto')
 * @returns Un tuple [fontsLoaded, error] comme useFonts d'expo-font
 */
export function useFonts() {
  const fontConfig = FONT_CONFIGS['lato'];

  if (!fontConfig) {
    throw new Error(
      `Police  non supportée. Polices disponibles: ${Object.keys(FONT_CONFIGS).join(', ')}`
    );
  }

  return useExpoFonts(fontConfig);
}

/**
 * Fonction utilitaire pour charger une police spécifique avec noms standard
 * @param fontFamily - La famille de police à charger
 * @returns Promise résolue quand la police est chargée
 */
export async function loadFonts(fontFamily: FontFamily): Promise<void> {
  const fontConfig = FONT_CONFIGS[fontFamily];

  if (!fontConfig) {
    throw new Error(
      `Police '${fontFamily}' non supportée. Polices disponibles: ${Object.keys(FONT_CONFIGS).join(', ')}`
    );
  }

  const [fontsLoaded] = useExpoFonts(fontConfig);

  return new Promise((resolve, reject) => {
    if (fontsLoaded) {
      resolve();
    } else {
      // Attendre un peu et vérifier à nouveau
      setTimeout(() => {
        const [fontsLoadedRetry] = useExpoFonts(fontConfig);
        if (fontsLoadedRetry) {
          resolve();
        } else {
          reject(new Error(`Échec du chargement de la police '${fontFamily}'`));
        }
      }, 100);
    }
  });
}

/**
 * Liste des polices disponibles
 */
export const AVAILABLE_FONTS: FontFamily[] = Object.keys(
  FONT_CONFIGS
) as FontFamily[];

/**
 * Configuration des polices pour référence
 */
export const FONT_FAMILIES = {
  LATO: 'lato' as FontFamily,
} as const;

/**
 * Noms de polices standard utilisables dans toute l'app
 * Peu importe la police chargée, ces noms restent les mêmes
 */
export const FONT_NAMES = {
  THIN: 'font-thin',
  THIN_ITALIC: 'font-thin-italic',
  LIGHT: 'font-light',
  LIGHT_ITALIC: 'font-light-italic',
  REGULAR: 'font-regular',
  REGULAR_ITALIC: 'font-regular-italic',
  MEDIUM: 'font-medium',
  MEDIUM_ITALIC: 'font-medium-italic',
  SEMIBOLD: 'font-semibold',
  SEMIBOLD_ITALIC: 'font-semibold-italic',
  BOLD: 'font-bold',
  BOLD_ITALIC: 'font-bold-italic',
  EXTRABOLD: 'font-extrabold',
  EXTRABOLD_ITALIC: 'font-extrabold-italic',
  BLACK: 'font-black',
  BLACK_ITALIC: 'font-black-italic',
} as const;
