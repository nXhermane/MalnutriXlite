import { Loading } from "@/components/custom";
import {
  CardPressEffect,
  FadeInCardX,
  FadeInCardY,
} from "@/components/custom/motion";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useToast } from "@/src/context";
import { NextHooks } from "@/src/hooks";
import React, { memo, useEffect } from "react";
import { FlatList } from "@/components/ui/flat-list";
import { Badge, BadgeText } from "@/components/ui/badge";
import { Divider } from "@/components/ui/divider";
import { Heading, Notebook } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";

export const MilkList = memo(() => {
  const { data, error, isError, isLoading, refetch } = NextHooks.useMilks();
  const toast = useToast();

  useEffect(() => {
    if (error) {
      toast.show("Error", "Erreur lors du chargement de donnée", error.message);
    }
  }, [error]);
  if (isLoading)
    <Loading
      onReload={refetch}
      state={isLoading ? "loading" : isError ? "error" : "empty"}
      reloadText="Relancer"
    />;

  return (
    <React.Fragment>
      <VStack className="bg-background-primary p-4 h-full">
        <FlatList
          contentContainerClassName="pb-8"
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews
          data={data}
          keyExtractor={(item) => item.code}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <FadeInCardY key={item.code} delayNumber={index * 0.75}>
              <FadeInCardX delayNumber={index * 1.5}>
                <MilkItem
                  name={item.name}
                  code={item.code}
                  notes={item.notes}
                />
              </FadeInCardX>
            </FadeInCardY>
          )}
        />
      </VStack>
    </React.Fragment>
  );
});

export interface MilkItemProps {
  name: string;
  notes: string[];
  code: string;
  onPress?: () => void;
}
export const MilkItem = memo<MilkItemProps>(
  ({ name, code, onPress, notes }) => {
    return (
      <CardPressEffect>
        <VStack className="mb-4 w-full rounded-xl border-[1px] border-primary-border/5 bg-background-secondary px-3 py-4">
          <HStack className="mb-2 items-center justify-between">
            <Text className="max-w-[80%] font-h4 text-base font-medium text-typography-primary">
              {name}
            </Text>
            <Badge className="rounded-full bg-background-primary">
              <BadgeText
                className="max-w-14 font-body text-typography-primary"
                numberOfLines={1}
              >
                {code.toUpperCase()}
              </BadgeText>
            </Badge>
          </HStack>
          <Divider className="mb-2 h-[1px]" />
          <VStack className=" overflow-hidden rounded-xl border-l-2 border-info-500 bg-background-secondary px-2 py-4">
            <HStack className="mb-3 items-center gap-2 ">
              <Icon as={Notebook} className="h-3 w-3 text-info-500" />
              <Text className="font-h4 text-base font-medium text-info-500">
                Infos
              </Text>
            </HStack>
            <VStack className="gap-2">
              {notes.map((item, index) => (
                <HStack key={index} className="items-center gap-2">
                  <Box className="h-1 w-1 rounded-full bg-primary-c_light" />
                  <Text
                    key={index}
                    className="font-body text-sm text-typography-primary w-[100%]"
                  >
                    {item}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </VStack>
      </CardPressEffect>
    );
  }
);
