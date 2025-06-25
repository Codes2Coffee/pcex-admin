import React, { useState } from "react";
import {
  TextInput,
  Popover,
  ColorPicker,
  ActionIcon,
  TextInputProps,
} from "@mantine/core";
import { IconPalette } from "@tabler/icons-react";

interface ColorPickerInputProps extends Omit<TextInputProps, "onChange"> {
  value: string;
  onChange: (value: string) => void;
}

const ColorPickerInput: React.FC<ColorPickerInputProps> = ({
  value,
  onChange,
  ...props
}) => {
  const [opened, setOpened] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      <TextInput
        {...props}
        value={value}
        readOnly
        rightSection={
          <Popover
            opened={opened}
            onChange={setOpened}
            position="bottom"
            withArrow
            trapFocus
          >
            <Popover.Target>
              <ActionIcon
                onClick={() => setOpened((o) => !o)}
                style={{
                  backgroundColor: value,
                  borderRadius: "50%",
                  width: 24,
                  height: 24,
                  color:
                    value === "#fff" || value === "#ffffff" ? "#000" : "#fff", // Ensures icon is visible on all backgrounds
                }}
                styles={{
                  root: {
                    borderWidth: 1,
                    borderColor: "gray",
                    border: 1,
                  },
                }}
              >
                <IconPalette
                  color={
                    value === "#fff" || value === "#ffffff" ? "#000" : "#fff"
                  }
                  size={18}
                />
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown>
              <ColorPicker
                value={value}
                onChange={onChange}
                swatches={[
                  "#2e2e2e",
                  "#868e96",
                  "#ffffff",
                  "#fa5252",
                  "#be4bdb",
                  "#7950f2",
                  "#4c6ef5",
                  "#228be6",
                  "#00FFFF",
                  "#15aabf",
                  "#12b886",
                  "#40c057",
                  "#82c91e",
                  "#fab005",
                  "#fd7e14",
                ]}
              />
            </Popover.Dropdown>
          </Popover>
        }
      />
    </div>
  );
};

export default ColorPickerInput;
