export const version = process.env.EXPO_PUBLIC_APP_DEFAULT_DATA_SOURCE_VERSION
if (!version) {
  throw new Error('Missing environment variable: EXPO_PUBLIC_APP_DEFAULT_DATA_SOURCE_VERSION');
}
export const CORE_CONFIG = {
  pediatricDataZipUrl: `https://cdn.jsdelivr.net/gh/nXhermane/MalnutriXlite_data@v${version}/dist/MalnutriXlite_data.zip`,
  protocolesUrl: `https://cdn.jsdelivr.net/gh/nXhermane/MalnutriXlite_data@v${version}/dist/protocoles.json`,
  anthropometricCalculatorResultExportTemplateUrl: `https://github.com/nXhermane/MalnutriXlite_data/releases/download/v${version}/export_anthropometric_result_template.xlsx`,
} as const;
