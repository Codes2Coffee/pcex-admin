import { Paper, PaperProps } from '@mantine/core';
import { ReactNode } from 'react';

interface Props extends PaperProps {
  children?: ReactNode;
}

function ContentWrapper({ children, ...paperProps }: Props) {
  return (
    <Paper px={20} py={40} {...paperProps}>
      {children}
    </Paper>
  );
}

export default ContentWrapper;
