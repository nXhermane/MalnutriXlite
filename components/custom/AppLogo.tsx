import { ImageProps } from '@/components/ui/image';
import { AppConstants } from '@/src/constants';
import React, { memo } from 'react';
import { ModeImage } from './ModeImage';
export interface AppLogoProps
  extends Omit<ImageProps, 'source' | 'src' | 'alt' | 'resizeMode'> {
  mode?: 'light' | 'dark';
}
export const AppLogo: React.NamedExoticComponent<AppLogoProps> = memo(
  ({ mode, ...props }) => {
    return (
      <ModeImage
        sourceDark={require('./../../assets/images/nutriped.dark.png')}
        sourceLight={require('./../../assets/images/nutriped.ligth.png')}
        alt={AppConstants.app_name + ' Logo'}
        resizeMode={'contain'}
        mode={mode}
        {...props}
      />
    );
  }
);
