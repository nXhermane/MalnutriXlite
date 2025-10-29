import { DIAGNOSTIC_CODES } from "@/core/constants";
import { IndicatorInterpretionBadgeUiData } from "./ChartToolsData";
import { 
  AlertTriangle, 
  AlertCircle, 
  TrendingDown, 
  TrendingUp, 
  Scale,
  Activity,
  type LucideIcon 
} from 'lucide-react-native';
export const GLOBAL_DIAGNOSTIC_UI_INDICATOR = {
  [DIAGNOSTIC_CODES.MODERATE_ACUTE_MALNUTRITION]:
    IndicatorInterpretionBadgeUiData["below -2"],
  [DIAGNOSTIC_CODES.MODERATE_CHRONIC_MALNUTRITION]:
    IndicatorInterpretionBadgeUiData["below -2"],
  [DIAGNOSTIC_CODES.MODERATE_UNDERWEIGHT]:
    IndicatorInterpretionBadgeUiData["below -1"],
  [DIAGNOSTIC_CODES.OBESITY]: IndicatorInterpretionBadgeUiData["above +3"],
  [DIAGNOSTIC_CODES.OVERWEIGHT]: IndicatorInterpretionBadgeUiData["above +2"],
  [DIAGNOSTIC_CODES.SEVERE_ACUTE_MALNUTRITION]:
    IndicatorInterpretionBadgeUiData["below -4"],
  [DIAGNOSTIC_CODES.SEVERE_CHRONIC_MALNUTRITION]:
    IndicatorInterpretionBadgeUiData["below -4"],
  [DIAGNOSTIC_CODES.SEVERE_UNDERWEIGHT]:
    IndicatorInterpretionBadgeUiData["above +4"],
};



interface DiagnosticUIData {
  background: string;
  border: string;
  text: string;
  darkBackground: string;
  darkBorder: string;
  darkText: string;
  icon: LucideIcon;
}

export const getDiagnosticColor = (code: string): DiagnosticUIData => {
  switch (code) {
    case DIAGNOSTIC_CODES.SEVERE_ACUTE_MALNUTRITION:
      return {
        background: 'bg-red-100',
        border: 'border-red-500',
        text: 'text-red-900',
        darkBackground: 'dark:bg-red-900/20',
        darkBorder: 'dark:border-red-400',
        darkText: 'dark:text-red-100',
        icon: AlertTriangle,
      };
      
    case DIAGNOSTIC_CODES.SEVERE_CHRONIC_MALNUTRITION:
      return {
        background: 'bg-red-100',
        border: 'border-red-500',
        text: 'text-red-900',
        darkBackground: 'dark:bg-red-900/20',
        darkBorder: 'dark:border-red-400',
        darkText: 'dark:text-red-100',
        icon: AlertCircle,
      };
      
    case DIAGNOSTIC_CODES.MODERATE_ACUTE_MALNUTRITION:
      return {
        background: 'bg-amber-100',
        border: 'border-amber-500',
        text: 'text-amber-900',
        darkBackground: 'dark:bg-amber-900/20',
        darkBorder: 'dark:border-amber-400',
        darkText: 'dark:text-amber-100',
        icon: TrendingDown,
      };
      
    case DIAGNOSTIC_CODES.MODERATE_CHRONIC_MALNUTRITION:
      return {
        background: 'bg-amber-100',
        border: 'border-amber-500',
        text: 'text-amber-900',
        darkBackground: 'dark:bg-amber-900/20',
        darkBorder: 'dark:border-amber-400',
        darkText: 'dark:text-amber-100',
        icon: Activity,
      };
      
    case DIAGNOSTIC_CODES.MODERATE_UNDERWEIGHT:
      return {
        background: 'bg-yellow-100',
        border: 'border-yellow-500',
        text: 'text-yellow-900',
        darkBackground: 'dark:bg-yellow-900/20',
        darkBorder: 'dark:border-yellow-400',
        darkText: 'dark:text-yellow-100',
        icon: TrendingDown,
      };
      
    case DIAGNOSTIC_CODES.SEVERE_UNDERWEIGHT:
      return {
        background: 'bg-purple-100',
        border: 'border-purple-500',
        text: 'text-purple-900',
        darkBackground: 'dark:bg-purple-900/20',
        darkBorder: 'dark:border-purple-400',
        darkText: 'dark:text-purple-100',
        icon: AlertTriangle,
      };
      
    case DIAGNOSTIC_CODES.OVERWEIGHT:
      return {
        background: 'bg-orange-100',
        border: 'border-orange-500',
        text: 'text-orange-900',
        darkBackground: 'dark:bg-orange-900/20',
        darkBorder: 'dark:border-orange-400',
        darkText: 'dark:text-orange-100',
        icon: TrendingUp,
      };
      
    case DIAGNOSTIC_CODES.OBESITY:
      return {
        background: 'bg-red-100',
        border: 'border-red-600',
        text: 'text-red-900',
        darkBackground: 'dark:bg-red-900/20',
        darkBorder: 'dark:border-red-500',
        darkText: 'dark:text-red-100',
        icon: Scale,
      };
      
    default:
      return {
        background: 'bg-gray-100',
        border: 'border-gray-500',
        text: 'text-gray-900',
        darkBackground: 'dark:bg-gray-800',
        darkBorder: 'dark:border-gray-400',
        darkText: 'dark:text-gray-100',
        icon: Activity,
      };
  }
};

export const getDiagnosticClasses = (code: string) => {
  const ui = getDiagnosticColor(code);
  return {
    container: `${ui.background} ${ui.darkBackground} ${ui.border} ${ui.darkBorder}`,
    text: `${ui.text} ${ui.darkText}`,
    icon: ui.icon,
  };
};