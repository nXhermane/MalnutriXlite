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
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { LayoutAnimation } from 'react-native';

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
  const scrollRef = useRef<FlashListRef<TableDataDto>>(null);

  const [tableStruct, setTableStruct] =
    useState<
      (typeof TABLE_UI_DATA)[keyof typeof TABLE_UI_DATA]['tableStruct']
    >();

  const renderItem = useCallback(
    ({ item, index, extraData }: ListRenderItemInfo<TableDataDto>) => {
      return (
        <AminatedTableRow
          data={item}
          tableStruct={extraData.tableStruct as any}
          isHightLight={item.value === extraData.currentValue}
        />
      );
    },
    []
  );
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
        const columnValue = currentZValue;
        let zValue = 0;
        if (columnValue <= tableRow.hightSeverNeg) zValue = -4;
        if (
          columnValue > tableRow.hightSeverNeg &&
          columnValue <= tableRow.severeNeg
        )
          zValue = -3; // Si c'est c'est inférieur a severeNeg nous allons le mettre a -3
        else if (
          columnValue > tableRow.severeNeg &&
          columnValue <= tableRow.moderateNeg
        )
          zValue = -2;
        else if (
          columnValue > tableRow.moderateNeg &&
          columnValue <= tableRow.outComeTargetValueNeg
        )
          zValue = -1.5;
        else if (
          columnValue > tableRow.outComeTargetValueNeg &&
          columnValue <= tableRow.normalNeg
        )
          zValue = -1;
        else if (
          columnValue > tableRow.normalNeg &&
          columnValue <= tableRow.median
        )
          zValue = 0;
        else if (columnValue > tableRow.median) zValue = 1;
        else zValue = NaN;

        console.log(zValue);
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

  return (
    <BottomSheetScrollView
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
            extraData={{ tableStruct, currentValue }}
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
}
export const AminatedTableRow: React.FC<AnimatedTableRowProps> = ({
  data,
  tableStruct,
  isHightLight = false,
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
            className={`w-12 ${key === 'median' ? 'bg-green-600/30' : key === 'normalNeg' ? 'bg-green-500/30' : key === 'outComeTargetValueNeg' ? 'bg-green-300/30' : key === 'moderateNeg' ? 'bg-yellow-300/30' : key === 'severeNeg' ? 'bg-red-400/30' : 'bg-red-500/30'}`}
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
