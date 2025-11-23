import { usePediatricApp } from '@/adapter';
import { GetIndicatorRequest, IndicatorDto } from '@/core/evaluation';
import { useEffect, useState } from 'react';

export function useGrowthIndicators(request?: GetIndicatorRequest) {
  const {
    evaluationServices: { indicator },
  } = usePediatricApp();
  const [indicatorList, setIndicatorList] = useState<IndicatorDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [onLoading, setOnLoading] = useState<boolean>(false);

  useEffect(() => {
    const getIndicators = async () => {
      setError(null);
      setOnLoading(true);
      const result = await indicator.get(request || {});
      if ('data' in result) setIndicatorList(result.data);
      else {
        const _errorContent = JSON.parse(result.content);
        setError(_errorContent.slice(_errorContent.lastIndexOf(']:') + 2));
      }
      setOnLoading(false);
    };
    getIndicators();
  }, [request, indicator]);
  return { error, onLoading, data: indicatorList };
}
