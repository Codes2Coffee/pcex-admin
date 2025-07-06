import React from 'react';
import { Button, ButtonProps } from '@mantine/core';

const BlueButton: React.FC<ButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  children,
  ...props
}) => {
  return (
    <Button
      variant="filled"
      color="phBlue.9" // Default primary color, adjust based on your theme
      {...props}
    >
      {children}
    </Button>
  );
};

export default BlueButton;
