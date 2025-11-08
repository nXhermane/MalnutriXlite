import { BottomSheetModal } from '@/components/custom';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Plus, X } from 'lucide-react-native';
import React, { memo, useState } from 'react';
import { useGrowthFollowUpState } from './FollowUpContext';
import { AddSerieModal } from './AddSerieModal';
import { AddEntrieToSerieModal } from './AddEntryToSerieModal';
import { SerieInfoModal } from './SerieInfoModal';
interface ChartTooolDataModalProps {
  isVisible: boolean;
  onClose: () => void;
}
export const ChartToolDataModal = memo<ChartTooolDataModalProps>(
  ({ isVisible, onClose }) => {
    const { data } = useGrowthFollowUpState();
    const [showAddSerieModal, setShowAddSerieModal] = useState<boolean>(false);
    const [currentSerieId, setCurrentSerieId] = useState<string | null>(null);
    return (
      <React.Fragment>
        <BottomSheetModal
          isVisible={isVisible}
          onClose={onClose}
          snapPoints={['80%', '95%']}
        >
          <VStack className="h-full flex-1">
            <HStack className="items-center justify-between border-b-[1px] border-primary-border/5 px-4 py-3">
              <Text className="font-h3 text-lg font-semibold text-typography-primary">
                Suivi anthropométrique
              </Text>
              <Pressable
                onPress={() => {
                  setShowAddSerieModal(true);
                }}
                className="rounded-xl bg-primary-c_light p-2"
              >
                <Icon as={Plus} size={'md'} className="text-white" />
              </Pressable>
            </HStack>
            <VStack>
              {data.map(item => {
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setCurrentSerieId(item.id);
                    }}
                    className="w-full bg-red-500 py-3"
                  >
                    <Text>
                      {item.name} {item.entries.length}
                    </Text>
                  </Pressable>
                );
              })}
            </VStack>
          </VStack>
        </BottomSheetModal>

        <AddSerieModal
          isVisible={showAddSerieModal}
          onClose={() => setShowAddSerieModal(false)}
        />
        <SerieInfoModal
          serieId={currentSerieId!}
          isVisible={!!currentSerieId}
          onClose={() => setCurrentSerieId(null)}
        />
      </React.Fragment>
    );
  }
);
