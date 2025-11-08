import { BottomSheetModal, FakeBlur } from '@/components/custom';
import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  GrowthFollowUpEntry,
  useGrowthFollowUpActions,
  useGrowthFollowUpState,
} from './FollowUpContext';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Plus, X } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { BottomSheetFlashList } from '@gorhom/bottom-sheet';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { SingleStoreColumnBuilderWithAutoIncrement } from 'drizzle-orm/singlestore-core';
import { AddEntryToSerieModal } from './AddEntryToSerieModal';
import { Line2DPathEffectProps } from '@shopify/react-native-skia';
import { ListRenderItemInfo } from '@shopify/flash-list';
import { Sex } from '@/core/shared';

export interface SerieInfoModalProps {
  serieId: string;
  isVisible: boolean;
  onClose: () => void;
}

export const SerieInfoModal = memo<SerieInfoModalProps>(
  ({ isVisible, onClose, serieId }) => {
    const [showAddEntryModal, setShowAddEntryModal] = useState<boolean>(false);
    const [currentEntry, setCurrentEntry] = useState<string | undefined>();
    const { data } = useGrowthFollowUpState();
    const {} = useGrowthFollowUpActions();
    const serie = useMemo(() => {
      return data.find(serie => serie.id === serieId);
    }, [serieId]);

    const renderItem = useCallback(
      ({ item, index, extraData }: ListRenderItemInfo<GrowthFollowUpEntry>) => {
        return (
          <Text>
            {item.id}
            {index}
          </Text>
        );
      },
      []
    );
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          stackBehavior="push"
        >
          {!serie ? (
            <VStack>
              <Text>Serie not found</Text>
            </VStack>
          ) : (
            <VStack className="h-full flex-1">
              <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
                <VStack>
                  <Text className="font-h4 text-sm font-medium text-typography-primary">
                    {`${serie.name} - Suivi ${new Date(serie.createdAt).getFullYear()}`}
                  </Text>
                  <Text className="font-body text-xs text-typography-primary_light">
                    {`${serie.entries.length} entrée${serie.entries.length > 1 ? 's' : ''} enregistrée${serie.entries.length > 1 ? 's' : ''}`}
                  </Text>
                </VStack>
                <Pressable onPress={() => onClose()}>
                  <Icon
                    as={X}
                    size={'md'}
                    className="text-typography-primary"
                  />
                </Pressable>
              </HStack>
              <BottomSheetFlashList
                data={serie.entries}
                renderItem={renderItem}
                extraData={{ currentEntry }}
                keyExtractor={(item: GrowthFollowUpEntry) => item.id}
              />
              <FakeBlur>
                <HStack className="w-full px-4 py-4">
                  <Button
                    className="h-v-10 flex-grow rounded-xl bg-primary-c_light"
                    onPress={() => {
                      setShowAddEntryModal(true);
                    }}
                  >
                    <ButtonIcon as={Plus} className="text-white" size={'md'} />
                    <ButtonText className="font-h4 text-sm font-medium text-white">
                      Ajouter une entrée
                    </ButtonText>
                  </Button>
                </HStack>
              </FakeBlur>
            </VStack>
          )}
        </BottomSheetModal>
        <AddEntryToSerieModal
          serieId={serieId}
          serieName={serie?.name || ''}
          sex={serie?.sex || Sex.OTHER}
          isVisible={showAddEntryModal}
          entryId={currentEntry}
          onClose={() => {
            setShowAddEntryModal(false);
          }}
        />
      </React.Fragment>
    );
  }
);
