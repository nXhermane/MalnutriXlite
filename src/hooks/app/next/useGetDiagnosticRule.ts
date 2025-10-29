import { usePediatricApp } from '@/adapter';
import { useAsyncData } from '../../utils';

export function useGetDiagnosticRule(code: string) {
  const {
    evaluationServices: { diagnosticRule },
  } = usePediatricApp();
  return useAsyncData(async () => {
    const result = await diagnosticRule.get({ code });
    if ('content' in result) throw new Error(JSON.parse(result.content));
    if (result.data[0] === undefined)
      throw new Error(
        `The diagnostic rule with code ${code} not found in database.`
      );
    return result.data[0];
  }, [diagnosticRule, code]);
}
