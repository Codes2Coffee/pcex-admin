import { useState } from 'react';
import {
  Modal,
  TextInput,
  NumberInput,
  Button,
  Group,
  Stack,
  Text,
  Paper,
  Flex,
  ActionIcon,
  Progress,
  Divider,
  Box,
  Switch,
  useMantineTheme,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconX, IconFile, IconPlus, IconTrash } from '@tabler/icons-react';
import { errorNotification, successNotification } from '@/helpers/notification';
import CustomDropzone from '@/components/CustomDropzone';
import {
  FileRejection,
  IMAGE_MIME_TYPE,
  MS_EXCEL_MIME_TYPE,
  MS_WORD_MIME_TYPE,
  PDF_MIME_TYPE,
} from '@mantine/dropzone';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '@/firebase';
import imageCompression from 'browser-image-compression';
import { usePatch } from '@/hooks/react-query/react-query';

interface DeductionItem {
  amount: number;
  description: string;
}

interface DisburseFormValues {
  deductions: DeductionItem[];
  docs: string[];
}

interface DisburseModalProps {
  opened: boolean;
  onClose: () => void;
  disbursementId: string;
  refetch: () => void;
}

export function DisburseModal({
  opened,
  onClose,
  disbursementId,
  refetch,
}: DisburseModalProps) {
  const theme = useMantineTheme();
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [includeDeductions, setIncludeDeductions] = useState<boolean>(false);
  const [files, setFiles] = useState<(File | string)[]>([]);
  const { mutate: disburse, isPending: isDisbursing } = usePatch(
    `/admin/payout/${disbursementId}`,
  );

  const form = useForm<DisburseFormValues>({
    initialValues: {
      deductions: [{ amount: 0, description: '' }],
      docs: [],
    },
    validate: {
      deductions: {
        amount: (value, values) =>
          !includeDeductions
            ? null
            : values.deductions.some((d) => d.amount <= 0)
              ? 'Amount must be greater than 0'
              : null,
        description: (value, values) =>
          !includeDeductions
            ? null
            : values.deductions.some((d) => d.description.trim().length === 0)
              ? 'Description is required'
              : null,
      },
    },
  });

  const uploadDocument = async (fileToUpload: File): Promise<string> => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
      fileType: fileToUpload.type.includes('image')
        ? 'image/webp'
        : fileToUpload.type,
    };

    try {
      let processedFile = fileToUpload;
      if (fileToUpload.type.includes('image')) {
        processedFile = await imageCompression(fileToUpload, options);
      }

      const fileName = `disbursements/${Date.now()}-${fileToUpload.name}`;
      const storageRef = ref(storage, `documents/${fileName}`);
      const uploadTask = uploadBytesResumable(storageRef, processedFile);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
          },
          (error) => {
            reject(error);
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            } catch (error) {
              reject(error);
            }
          },
        );
      });
    } catch (error) {
      return Promise.reject(error);
    }
  };

  const handleFilesAccepted = (newFiles: File[]) => {
    setFiles([...files, ...newFiles]);
  };

  const handleFilesRejected = (fileRejections: FileRejection[]) => {
    errorNotification('File rejected. Please check file type and size.');
    console.log(fileRejections);
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const addDeduction = () => {
    form.insertListItem('deductions', { amount: 0, description: '' });
  };

  const removeDeduction = (index: number) => {
    form.removeListItem('deductions', index);
  };

  const handleSubmit = async (values: DisburseFormValues) => {
    try {
      setIsUploading(true);
      const uploadedUrls: string[] = [];

      // Upload all new files
      for (const file of files) {
        if (file instanceof File) {
          try {
            const fileUrl = await uploadDocument(file);
            uploadedUrls.push(fileUrl);
          } catch (error: any) {
            errorNotification(
              `Failed to upload ${file.name}. Please try again.`,
            );
            console.log('upload error: ', error);
            setIsUploading(false);
            return;
          }
        } else if (typeof file === 'string') {
          // Keep existing URLs
          uploadedUrls.push(file);
        }
      }

      // Prepare form values
      const formValues = {
        docs: uploadedUrls,
        deductions: includeDeductions ? values.deductions : [],
      };

      // Submit the form
      disburse(formValues, {
        onSuccess: () => {
          successNotification('Disbursement processed successfully');
          onClose();
          form.reset();
          setFiles([]);
          setIncludeDeductions(false);
          refetch();
        },
        onError: (error: any) => {
          errorNotification(
            `Something went wrong while processing disbursement. ${error?.code ? error?.code : error?.message ? (Array.isArray(error?.message) ? (error?.message?.[0] ?? '') : (error?.message ?? '')) : ''}`,
          );
          console.error('Disbursement error:', error);
        },
      });
    } catch (error: any) {
      errorNotification('An unexpected error occurred. Please try again.');
      console.error('Error:', error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Process Disbursement"
      size="lg"
      centered
      padding="xl"
      radius="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="lg">
          <Text size="sm" c="dimmed">
            Add any deductions and upload supporting documents for this
            disbursement.
          </Text>

          <Divider label="Deductions" labelPosition="center" />

          <Switch
            label="Include deductions"
            checked={includeDeductions}
            onChange={(event) =>
              setIncludeDeductions(event.currentTarget.checked)
            }
          />

          {includeDeductions && (
            <Paper p="md" withBorder radius="md">
              <Stack gap="sm">
                {form.values.deductions.map((_, index) => (
                  <Box key={index}>
                    <Flex gap="sm" align="flex-end">
                      <NumberInput
                        label="Deduction Amount"
                        placeholder="0.00"
                        min={0}
                        required
                        leftSection={<Text size="sm">₱</Text>}
                        leftSectionPointerEvents="none"
                        {...form.getInputProps(`deductions.${index}.amount`)}
                        style={{ flex: 1 }}
                      />
                      <ActionIcon
                        color="red"
                        onClick={() => removeDeduction(index)}
                        mb={4}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Flex>
                    <TextInput
                      label="Deduction Description"
                      placeholder="Reason for deduction"
                      {...form.getInputProps(`deductions.${index}.description`)}
                      required
                      mt="sm"
                    />
                  </Box>
                ))}
                <Button
                  leftSection={<IconPlus size={16} />}
                  variant="outline"
                  onClick={addDeduction}
                  fullWidth
                >
                  Add Another Deduction
                </Button>
              </Stack>
            </Paper>
          )}

          <Divider label="Documents" labelPosition="center" />

          <CustomDropzone
            multiple
            onFilesAccepted={handleFilesAccepted}
            onFilesRejected={handleFilesRejected}
            withButton={false}
            w="100%"
            orientation="horizontal"
            buttonLabel="UPLOAD"
            labelSize="md"
            subLabelSize="xs"
            sublabel="IMAGES, PDF, DOCS, EXCEL ..."
            maxFiles={5}
            acceptedFileTypes={[
              ...IMAGE_MIME_TYPE,
              ...PDF_MIME_TYPE,
              ...MS_WORD_MIME_TYPE,
              ...MS_EXCEL_MIME_TYPE,
            ]}
          />
          {files.length < 1 && (
            <Text c={'red'} size="xs">
              Please upload at least one document.
            </Text>
          )}

          {files.length > 0 && (
            <Stack gap="sm">
              <Text size="sm" fw={500}>
                Uploaded Files
              </Text>
              {files.map((file, index) => (
                <Paper key={index} p="sm" withBorder radius="md">
                  <Flex align="center" justify="space-between">
                    <Flex align="center" gap="sm">
                      <IconFile size={24} color={theme.colors.blue[6]} />
                      <Box style={{ overflow: 'hidden' }}>
                        <Text size="sm" truncate>
                          {file instanceof File ? file.name : 'Document'}
                        </Text>
                        {file instanceof File && (
                          <Text size="xs" c="dimmed">
                            {(file.size / 1024).toFixed(2)} KB
                          </Text>
                        )}
                      </Box>
                    </Flex>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      onClick={() => removeFile(index)}
                    >
                      <IconX size={16} />
                    </ActionIcon>
                  </Flex>
                </Paper>
              ))}
            </Stack>
          )}

          {uploadProgress > 0 && uploadProgress < 100 && (
            <Progress value={uploadProgress} size="sm" />
          )}

          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isDisbursing || isUploading}
              disabled={isDisbursing || isUploading || files.length < 1}
            >
              Process Disbursement
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
