import { ActionIcon, Space } from '@mantine/core';
import {
  IconArrowsMinimize,
  IconMaximize,
  IconMinus,
  IconPlus,
  IconRotate,
  IconRotateClockwise,
} from '@tabler/icons-react';
import React, { ReactElement } from 'react';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import { useFullscreen } from '@mantine/hooks';
import 'react-photo-view/dist/react-photo-view.css';

interface WrapperProps {
  src: string;
  children: ReactElement | undefined;
}

const PhotoViewWrapper: React.FC<WrapperProps> = ({ src, children }) => {
  const { toggle, fullscreen } = useFullscreen();
  return (
    <PhotoProvider
      toolbarRender={({ onScale, scale, rotate, onRotate }) => {
        return (
          <>
            <ActionIcon variant="subtle" onClick={() => onScale(scale + 1)}>
              <IconPlus />
            </ActionIcon>
            <Space w={10} />
            <ActionIcon variant="subtle" onClick={() => onScale(scale - 1)}>
              <IconMinus />
            </ActionIcon>
            <Space w={50} />
            <ActionIcon variant="subtle" onClick={() => onRotate(rotate - 90)}>
              <IconRotate />
            </ActionIcon>
            <Space w={10} />
            <ActionIcon variant="subtle" onClick={() => onRotate(rotate + 90)}>
              <IconRotateClockwise />
            </ActionIcon>
            <Space w={10} />
            <ActionIcon variant="subtle" onClick={toggle}>
              {fullscreen ? <IconArrowsMinimize /> : <IconMaximize />}
            </ActionIcon>
            <Space w={20} />
          </>
        );
      }}
    >
      <PhotoView overlay src={src}>
        {children}
      </PhotoView>
    </PhotoProvider>
  );
};

export default PhotoViewWrapper;
