import { useUI } from '@/src/context';
import { BlurView } from 'expo-blur';
import React, { PropsWithChildren } from 'react';

export interface FakeBlurProps
  extends PropsWithChildren {
  className?: string;
}

export const FakeBlur: React.FC<FakeBlurProps> = React.memo(
  ({ className, ...props }) => {
    const { colorMode } = useUI();
    return (
      <BlurView
        className={className}
        {...props}
        tint={colorMode}
        intensity={90}
        experimentalBlurMethod="dimezisBlurView"
      />
    );
  }
);
