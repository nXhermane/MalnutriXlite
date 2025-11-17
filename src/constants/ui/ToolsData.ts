export const TOOLS_DATA = [
  {
    name: 'Evaluation',
    desc: 'Evalutation nutritionnelle complète',
    iconName: 'Weight',
    code: 'diagnostic_tools',
    isQuickAccess: true,
  },
  {
    name: 'Courbes',
    desc: 'Suivi de croissance et courbes',
    iconName: 'ChartLine',
    code: 'chart_tools',
    isQuickAccess: true,
  },
  {
    name: 'Tests d\'Appétit',
    desc: "Évaluation de l'appétit",
    iconName: 'Milk',
    code: 'appetite_test_tools',
    isQuickAccess: false,
  },
  {
    name: 'Calculs',
    desc: 'Calculs de doses de laits et de médicaments',
    iconName: 'Calculator',
    code: 'calculs_tools',
    isQuickAccess: true,
  },
  {
    name: 'Protocoles',
    desc: 'Guide de traitement et protocoles',
    iconName: 'BookPlus',
    code: 'protocols_tools',
    isQuickAccess: false,
  },
  {
    name: 'Tables',
    desc: 'Tables de croissance et références',
    iconName: 'Table2',
    code: 'tables_tools',
    isQuickAccess: false,
  },
] as const;
