import { FadeInCardX } from '@/components/custom/motion';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import React from 'react';
import { ScrollView } from 'react-native';

export interface FilterChipsProps<T> {
  value?: T;
  onChange?: (value: T) => void;
  data: { value: T; label: string }[];
  leftComponent?: () => React.ReactNode;
  rightComponent?: () => React.JSX.Element;
}

export const FilterChips = <T,>({
  onChange,
  value,
  data,
  leftComponent,
  rightComponent,
}: FilterChipsProps<T>) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName={'gap-3 overflow-visible'}
      className="max-h-7"
      nestedScrollEnabled
      keyboardShouldPersistTaps={'handled'}
    >
      {leftComponent && leftComponent()}
      {data.map((item, index) => (
        <FadeInCardX key={item.label} delayNumber={index + 3}>
          <FilterChipItem
            key={item.label}
            title={item.label}
            state={JSON.stringify(item.value) === JSON.stringify(value)}
            onChange={state => state && onChange && onChange(item.value)}
            isFirst={index == 0 && !leftComponent}
            isLast={index == data.length - 1 && !rightComponent}
          />
        </FadeInCardX>
      ))}
      {rightComponent && (
        <FadeInCardX delayNumber={data.length + 2}>
          {rightComponent()}
        </FadeInCardX>
      )}
    </ScrollView>
  );
};

export interface FilterChipItemProps {
  state?: boolean;
  onChange?: (state: boolean) => void;
  title: string;
  isFirst: boolean;
  isLast: boolean;
}
export const FilterChipItem: React.FC<FilterChipItemProps> = ({
  state,
  onChange,
  title,
  isFirst,
  isLast,
}) => {
  return (
    <Pressable
      className={`${isFirst ? 'ml-4' : isLast ? 'mr-4' : ''} ${state ? 'bg-primary-c_light' : 'bg-background-secondary'} rounded-full border-[0.5px] border-primary-border/10 px-4 py-v-1`}
      onPress={() => {
        const _value = !state;
        if (state) return;
        onChange && onChange(_value);
      }}
    >
      <Text
        className={`font-body text-sm font-normal ${state ? 'text-white' : 'text-typography-primary'}`}
      >
        {title}
      </Text>
    </Pressable>
  );
};
