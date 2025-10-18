import { usePediatricApp } from "@/adapter";
import { GrowthReferenceChartDto } from "@/core/evaluation";
import {
    ChartUiDataType,
    GROWTH_INDICATORS,
    IndicatorUIType,
} from "@/src/constants/ui";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

export type GrowthChartListOrderedByIndicatorType = {
  indicator: IndicatorUIType;
  data: { chart: GrowthReferenceChartDto; uiData: ChartUiDataType }[];
}[];

export function useGrowthChartsOrderedByIndicator() {
  const {
    evaluationServices: { growthChart },
  } = usePediatricApp();

  const orderedByIndicator = useCallback((data: GrowthReferenceChartDto[]) => {
    const growthChartsOrderdByIndicator: {
      [key: string]: {
        indicator: IndicatorUIType;
        data: { chart: GrowthReferenceChartDto; uiData: ChartUiDataType }[];
      };
    } = {};
    const indicatorUiData = Object.entries(GROWTH_INDICATORS);
    for (const indicator of indicatorUiData) {
      const indicatorCharts = indicator[1].charts;
      for (const [chartCode, uiData] of Object.entries(indicatorCharts)) {
        const chart = data.find(value => value.code === chartCode);
        if (chart) {
          const chartWithUIData = {
            chart,
            uiData: uiData as ChartUiDataType,
          };
          if (growthChartsOrderdByIndicator[indicator[0]]) {
            growthChartsOrderdByIndicator[indicator[0]].data.push(
              chartWithUIData
            );
          } else {
            growthChartsOrderdByIndicator[indicator[0]] = {
              indicator: indicator[1] as IndicatorUIType,
              data: [chartWithUIData],
            };
          }
        }
      }
    }
    return Object.values(growthChartsOrderdByIndicator);
  }, []);

  const fetchGrowthChartAndOrderedByIndicator = async () => {
    const result = await growthChart.get({});
    if ("data" in result) {
      return orderedByIndicator(result.data);
    } else {
      throw new Error(result.content);
    }
  };

  return useQuery({
    queryKey: ["growthChartsDataOnChartTools"],
    queryFn: fetchGrowthChartAndOrderedByIndicator,
    staleTime: 1000 * 60 * 5,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    // BETA :
  });
}
