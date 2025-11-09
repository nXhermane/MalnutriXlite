import { IButtonProps, Button } from '@/components/ui/button';
import { motify } from 'moti';
import React, { memo } from 'react';

interface MotionBtnProps extends IButtonProps {}

export const MotionBtn = memo<MotionBtnProps>(({ children, ...props }) => {
  const MotiBtn = motify(Button)();
  return (
    <React.Fragment>
      <MotiBtn
        from={{
          translateY: 50,
          opacity: 0.1,
        }}
        animate={{
          translateY: 0,
          opacity: 1,
        }}
        transition={{
          type: 'spring',
          duration: 500,
        }}
        exit={{ translateY: -50 }}
        exitTransition={{
          type: 'timing',
          delay: 300,
        }}
        {...props}
      >
        {children as any}
      </MotiBtn>
    </React.Fragment>
  );
});
