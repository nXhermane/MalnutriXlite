import React, { useEffect, useState } from 'react';
import { ImageProps, Image } from '../ui/image';
import { useUI } from '@/src/context';

export interface ModeImageProps extends Omit<ImageProps, 'source'> {
  sourceDark: ImageProps['source'];
  sourceLight: ImageProps['source'];
  mode?: 'dark' | 'light';
}

export const ModeImage: React.FC<ModeImageProps> = ({
  sourceDark,
  sourceLight,
  mode,
  ...props
}) => {
  const { colorMode } = useUI();
  const [source, setSource] = useState<typeof sourceDark>(sourceDark);
  useEffect(() => {
    if (mode === undefined)
      setSource(colorMode == 'dark' ? sourceDark : sourceLight);
    else setSource(mode == 'dark' ? sourceDark : sourceLight);
  }, [colorMode, mode]);
  return <Image source={source} {...props} />;
};
