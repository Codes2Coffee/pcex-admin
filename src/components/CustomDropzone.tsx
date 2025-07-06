import React, { useRef } from "react";
import { Text, rem, Button, Stack, Flex } from "@mantine/core";
import { IconUpload, IconX, IconCloudUpload } from "@tabler/icons-react";
import {
  Dropzone,
  DropzoneProps,
  IMAGE_MIME_TYPE,
  FileRejection,
} from "@mantine/dropzone";

interface ReusableDropzoneProps extends Partial<DropzoneProps> {
  onFilesAccepted?: (files: File[]) => void;
  onFilesRejected?: (files: FileRejection[]) => void;
  label?: string;
  sublabel?: string;
  icon?: React.ReactNode;
  acceptedFileTypes?: string[];
  withButton?: boolean;
  buttonLabel?: string;
  orientation?: "vertical" | "horizontal";
  labelSize?: "xs" | "sm" | "md" | "lg" | "xl";
  subLabelSize?: "xs" | "sm" | "md" | "lg" | "xl";
  iconSize?: number;
}

const CustomDropzone: React.FC<ReusableDropzoneProps> = ({
  onFilesAccepted,
  onFilesRejected,
  label = "Select a file or drag and drop here",
  sublabel = "JPG, JPEG, PNG",
  iconSize = 52,
  labelSize = "xl",
  subLabelSize = "sm",
  icon = (
    <IconCloudUpload
      style={{
        width: rem(iconSize),
        height: rem(iconSize),
        color: "var(--mantine-color-dimmed)",
      }}
      stroke={1.5}
    />
  ),
  acceptedFileTypes = IMAGE_MIME_TYPE,
  withButton = false,
  buttonLabel = "SELECT FILE",
  orientation = "vertical",
  ...props
}) => {
  const openRef = useRef<() => void>(null);

  return (
    <Dropzone
      openRef={openRef}
      onDrop={(files) => {
        console.log("accepted files", files);
        onFilesAccepted?.(files);
      }}
      onReject={(fileRejections) => {
        console.log("rejected files", fileRejections);
        onFilesRejected?.(fileRejections);
      }}
      maxSize={10 * 1024 ** 2}
      accept={acceptedFileTypes}
      {...props}
    >
      <Flex
        align="center"
        justify="center"
        direction={orientation === "vertical" ? "column" : "row"}
        gap="xl"
        mih={orientation === "vertical" ? 220 : 100}
        py={orientation === "vertical" ? 0 : 10}
        style={{ pointerEvents: "none", position: "relative" }}
      >
        <Dropzone.Accept>
          <IconUpload
            style={{
              width: rem(52),
              height: rem(52),
              color: "var(--mantine-color-blue-6)",
            }}
            stroke={1.5}
          />
        </Dropzone.Accept>
        <Dropzone.Reject>
          <IconX
            style={{
              width: rem(52),
              height: rem(52),
              color: "var(--mantine-color-red-6)",
            }}
            stroke={1.5}
          />
        </Dropzone.Reject>
        <Dropzone.Idle>{icon}</Dropzone.Idle>

        <Stack align="center">
          <Text size={labelSize} inline>
            {label}
          </Text>
          <Text size={subLabelSize} c="dimmed" inline mt={7}>
            {sublabel}
          </Text>
        </Stack>
        {withButton && (
          <Button
            onClick={() => openRef.current?.()}
            variant="outline"
            color="cyan"
          >
            <Text fw={500} size="xs">
              {buttonLabel}
            </Text>
          </Button>
        )}
      </Flex>
    </Dropzone>
  );
};

export default CustomDropzone;
