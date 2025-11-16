import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { GrowthReferenceTableDto, TableDataDto } from '@/core/evaluation';
import { Text } from '@/components/ui/text';
import {
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TABLE_UI_DATA } from '@/src/constants/ui';
import {
  AnimatedFlashList,
  FlashList,
  FlashListRef,
  ListRenderItemInfo,
} from '@shopify/flash-list';
import {
  BottomSheetScrollView,
  BottomSheetScrollViewMethods,
} from '@gorhom/bottom-sheet';
import { LayoutAnimation, Text as RNText, View } from 'react-native';

export interface GrowthReferenceTableProps {
  growthTableData: GrowthReferenceTableDto;
  currentValue?: number;
  currentZValue?: number;
}

export const GrwothReferenceTable: React.FC<GrowthReferenceTableProps> = ({
  growthTableData,
  currentValue,
  currentZValue,
}) => {
  const scrollViewRef = useRef<BottomSheetScrollViewMethods>(null);
  const scrollRef = useRef<FlashListRef<TableDataDto>>(null);
  const columnRefs = useRef<
    Record<
      (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct']['colUiData'][number]['key'],
      View | RNText | null
    >
  >({} as any);
  const [tableStruct, setTableStruct] =
    useState<
      (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct']
    >();
  const [currentZColumn, setCurrentZColumn] = useState<
    | (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct']['colUiData'][number]['key']
    | null
  >(null);

  const renderItem = useCallback(
    ({ item, index, extraData }: ListRenderItemInfo<TableDataDto>) => {
      return (
        <AminatedTableRow
          data={item}
          tableStruct={extraData.tableStruct as any}
          isHightLight={item.value === extraData.currentValue}
          currentZColumn={extraData.currentZColumn}
        />
      );
    },
    []
  );
  // Fonction pour scroller vers un élément spécifique
  const scrollToElement = (
    key: (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct']['colUiData'][number]['key']
  ) => {
    columnRefs.current[key]?.measureLayout(
      scrollViewRef.current as any,
      (x, y, width, height) => {
        // x, y sont les coordonnées relatives au ScrollView
        console.log(`Position de l'élément ${key}:`, { x, y, width, height });

        scrollViewRef.current?.scrollTo({
          x: x,
          y: 0,
          animated: true,
        });
      },
      () => {
        console.error('Erreur de mesure:');
      }
    );
  };
  useEffect(() => {
    if (currentValue) {
      const index = growthTableData.data.findIndex(
        item => item.value === currentValue
      );

      scrollRef.current?.prepareForLayoutAnimationRender();
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      scrollRef.current?.scrollToIndex({
        animated: true,
        index,
      });
      if (currentZValue) {
        const tableRow = growthTableData.data[index];
        if (!tableRow) return;
        const columnValue = currentZValue;
        if (columnValue <= tableRow.hightSeverNeg)
          setCurrentZColumn('hightSeverNeg');
        else if (
          columnValue > tableRow.hightSeverNeg &&
          columnValue <= tableRow.severeNeg
        )
          setCurrentZColumn('severeNeg');
        else if (
          columnValue > tableRow.severeNeg &&
          columnValue <= tableRow.moderateNeg
        )
          setCurrentZColumn('moderateNeg');
        else if (
          columnValue > tableRow.moderateNeg &&
          columnValue <= tableRow.outComeTargetValueNeg
        )
          setCurrentZColumn('outComeTargetValueNeg');
        else if (
          columnValue > tableRow.outComeTargetValueNeg &&
          columnValue <= tableRow.normalNeg
        )
          setCurrentZColumn('normalNeg');
        else if (
          columnValue > tableRow.normalNeg &&
          columnValue <= tableRow.median
        )
          setCurrentZColumn('median');
        else if (columnValue > tableRow.median) setCurrentZColumn('median');
        else setCurrentZColumn(null);
      }
    }
  }, [currentValue, growthTableData.data, currentZValue]);

  useEffect(() => {
    if (growthTableData) {
      setTableStruct(
        TABLE_UI_DATA[growthTableData.code as keyof typeof TABLE_UI_DATA]
          .tableStruct
      );
    }
  }, [growthTableData]);

  useEffect(() => {
    console.log(currentZColumn);
    if (currentZColumn) {
      scrollToElement(currentZColumn);
    }
  }, [currentZColumn]);
  return (
    <BottomSheetScrollView
      ref={scrollViewRef}
      className={'h-[90vh]'}
      contentContainerClassName={''}
      showsVerticalScrollIndicator={false}
      horizontal
    >
      <Table className="w-full flex-1">
        <TableHeader className="w-full">
          <TableRow>
            <TableHead className="w-16 flex-1 px-0" useRNView={true}>
              <Text className="text-center font-h4 text-xs font-medium text-typography-primary">
                Taille
              </Text>
              <Text className="text-center font-body text-2xs font-normal text-typography-primary_light">
                {'(cm)'}
              </Text>
            </TableHead>
            {tableStruct?.colUiData?.map((colData, index) => (
              <TableData
                ref={ref => (columnRefs.current[colData.key] = ref as any)}
                useRNView={true}
                className="items-center justify-center font-h4 text-xs font-medium text-typography-primary"
                key={index}
              >
                <Text className="text-center font-h4 text-xs font-medium text-typography-primary">
                  {colData.title}
                </Text>
                <Text className="text-center font-body text-[8px] font-normal text-typography-primary_light">
                  {`${colData.desc}`}
                </Text>
              </TableData>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="h-full flex-1">
          <FlashList
            ref={scrollRef}
            className={'flex-1'}
            data={growthTableData?.data}
            keyExtractor={item => item.value.toString()}
            renderItem={renderItem}
            extraData={{ tableStruct, currentValue, currentZColumn }}
            showsVerticalScrollIndicator={false}
          />
        </TableBody>
      </Table>
    </BottomSheetScrollView>
  );
};

export interface AnimatedTableRowProps extends PropsWithChildren {
  data: TableDataDto;
  tableStruct: (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct'];
  isHightLight?: boolean;
  currentZColumn?: (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct']['colUiData'][number]['key'];
}
export const AminatedTableRow: React.FC<AnimatedTableRowProps> = ({
  data,
  tableStruct,
  isHightLight = false,
  currentZColumn = null,
}) => {
  return (
    <TableRow
      className={` ${isHightLight ? 'border-y border-primary-c_light bg-background-secondary' : ''}`}
    >
      <TableData useRNView={true} className="w-12 flex-1">
        <Text className="text-center font-h4 text-2xs font-medium">
          {data.value.toString().split('.').join(',')}
        </Text>
      </TableData>
      {tableStruct?.colUiData.map(({ key }) => {
        return (
          <TableData
            key={key}
            useRNView={true}
            className={`w-12 ${key === 'median' ? `bg-green-600/30` : key === 'normalNeg' ? 'bg-green-500/30' : key === 'outComeTargetValueNeg' ? 'bg-green-300/30' : key === 'moderateNeg' ? 'bg-yellow-300/30' : key === 'severeNeg' ? 'bg-red-400/30' : 'bg-red-500/30'} ${currentZColumn === key && isHightLight ? 'bg-white dark:bg-black' : ''}`}
          >
            <Text className="font-body text-2xs font-normal">
              {data[key].toString().split('.').join(',')}
            </Text>
          </TableData>
        );
      })}
    </TableRow>
  );
};
