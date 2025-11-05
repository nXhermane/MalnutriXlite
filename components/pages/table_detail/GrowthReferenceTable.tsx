import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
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
  FlashList,
  ListRenderItemInfo,
} from '@shopify/flash-list';
import { BottomSheetModal } from '@/components/custom';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { router } from 'expo-router';

export interface GrowthReferenceTableProps {
  growthTableData: GrowthReferenceTableDto;
  
}

export const GrwothReferenceTable: React.FC<GrowthReferenceTableProps> = ({
  growthTableData,
}) => {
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
          isHightLight={index % 2 === 0}
        />
      );
    },
    []
  );

  useEffect(() => {
    if (growthTableData) {
      setTableStruct(
        TABLE_UI_DATA[growthTableData.code as keyof typeof TABLE_UI_DATA]
          .tableStruct
      );
    }
  }, [growthTableData]);

  return (
    <BottomSheetModal 
     onClose={() => {
      router.canGoBack() && router.back()
     }}
    snapPoints={['70%', '90%']} isVisible={true}>
      <BottomSheetScrollView
       className={"h-[90vh] "}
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
            <TableBody className='flex-1 h-full'>
              <FlashList
                
                className={' flex-1 '}
                data={growthTableData?.data}
                keyExtractor={item => item.value.toString()}
                renderItem={renderItem}
                extraData={{ tableStruct }}
                showsVerticalScrollIndicator={false}
              />
            </TableBody>
          </Table>
        
      </BottomSheetScrollView>
    </BottomSheetModal>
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
      className=""
      //  className={` ${isHightLight ? "border-y border-primary-c_light bg-background-secondary" : ""}`}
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
