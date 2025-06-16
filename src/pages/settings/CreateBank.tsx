import React, { useEffect, useState } from 'react';
import {
  TextInput,
  Select,
  Switch,
  Button,
  Paper,
  Stack,
  Group,
  Text,
  RadioGroup,
  Avatar,
  useMantineTheme,
  useMantineColorScheme,
  Flex,
  Grid,
  UnstyledButton,
  ActionIcon,
  Progress,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import {
  IconBuildingBank,
  IconWallet,
  IconChevronLeft,
  IconX,
} from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { FileRejection } from '@mantine/dropzone';
import { truncateString } from '@/utils/formatters';
import PhotoViewWrapper from '@/components/PhotoViewWrapper';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { storage } from '@/firebase';
import { philippineBanks, philippineEwallets } from '@/utils/constants';
import CustomDropzone from '@/components/CustomDropzone';

interface BankFormValues {
  name: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  qr: File | string | null;
  active: boolean;
  primary: boolean;
  type: 'bank' | 'e-wallet';
}

const CreateBankPage: React.FC = () => {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { colorScheme } = useMantineColorScheme();

  // State
  const [active, setActive] = useState(true);
  const [primary, setPrimary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<File | string | null>(null);

  // URL params
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');

  // API mutations
  const { mutate, isPending } = usePost('/admin/settings/bank');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/settings/bank/${id}`,
  );

  const { data: bankDetails, isPending: detailsPending } = useGet(
    `/admin/settings/bank/${id}`,
    ['getBankDetails'],
    undefined,
    !!id,
  );

  const form = useForm<BankFormValues>({
    initialValues: {
      name: '',
      bank_name: '',
      account_number: '',
      account_name: '',
      qr: null,
      active: true,
      primary: false,
      type: 'bank',
    },

    validate: {
      name: (value) =>
        value.trim().length < 2 ? 'Name must be at least 2 characters' : null,
      bank_name: (value) =>
        value.trim().length < 2 ? 'Bank name is required' : null,
      account_number: (value) => {
        if (!value.trim()) return 'Account number is required';
        if (!/^[\d\w-]+$/.test(value)) return 'Invalid account number format';
        return null;
      },
      account_name: (value) =>
        value.trim().length < 2 ? 'Account name is required' : null,
    },
  });

  useEffect(() => {
    if (!id && !bankDetails) return;
    if (!detailsPending) {
      form.setValues({
        account_name: bankDetails.account_name ?? '',
        account_number: bankDetails.account_number ?? '',
        active: bankDetails.active ?? true,
        bank_name: bankDetails.bank_name ?? '',
        name: bankDetails.name ?? '',
        primary: bankDetails.primary ?? false,
        qr: bankDetails.qr ?? null,
        type: bankDetails.type ?? 'bank',
      });
      setFile(bankDetails.qr ?? null);
      setActive(bankDetails.active ?? true);
      setPrimary(bankDetails.primary ?? false);
    }
  }, [id, bankDetails, detailsPending]);

  const removeFile = () => {
    setFile(null);
    setProgress(0);
  };

  const handleFilesAccepted = (newFiles: File[]) => {
    // Only accept one file
    if (newFiles.length > 0) {
      setFile(newFiles[0]);
    }
  };

  const handleFilesRejected = (fileRejections: FileRejection[]) => {
    errorNotification('File rejected. Please check file type and size.');
    console.log(fileRejections);
  };

  const uploadQRCode = async (fileToUpload: File): Promise<string> => {
    // Compress and convert the image to WebP
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
      fileType: 'image/webp',
    };

    try {
      const compressedFile = await imageCompression(fileToUpload, options);
      const fileName = `qr-codes/${Date.now()}-${fileToUpload.name}.webp`;
      const storageRef = ref(storage, `images/banks/${fileName}`);
      const uploadTask = uploadBytesResumable(storageRef, compressedFile);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(progress);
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

  const handleSubmit = async (values: BankFormValues) => {
    try {
      setUploading(true);

      // Prepare form values
      const formValues = {
        ...values,
        active,
        primary,
      };

      // Handle QR code upload if it's a new file
      if (file instanceof File) {
        try {
          const qrUrl = await uploadQRCode(file);
          formValues.qr = qrUrl;
        } catch (error: any) {
          errorNotification('Failed to upload QR code. Please try again.');

          console.log('upload error: ', error);
          setUploading(false);
          return;
        }
      } else if (typeof file === 'string') {
        // Keep existing URL if editing
        formValues.qr = file;
      } else {
        formValues.qr = null;
      }

      // Submit the form
      if (id) {
        update(formValues, {
          onSuccess: () => {
            successNotification('Successfully updated bank account.');
            navigate('/settings');
          },
          onError: (e: any) => {
            errorNotification(
              `Something went wrong while updating bank account details. ${e?.code ?? ''}`,
            );
          },
        });
      } else {
        mutate(formValues, {
          onSuccess: () => {
            successNotification('Successfully added bank account.');
            navigate('/settings');
          },
          onError: (e: any) => {
            errorNotification(
              `Something went wrong while adding bank account. ${e?.code ?? ''}`,
            );
          },
        });
      }
    } catch (error: any) {
      errorNotification('An unexpected error occurred. Please try again.');
      console.log('upload error: ', error);
    } finally {
      setUploading(false);
    }
  };

  const bankTypeOptions = [
    {
      value: 'bank',
      label: 'Traditional Bank',
      description: 'Standard bank accounts with routing numbers',
      icon: <IconBuildingBank size={20} color={theme.colors.blue[6]} />,
    },
    {
      value: 'e-wallet',
      label: 'E-Wallet',
      description: 'Digital payment services like GCASH, MAYA, etc.',
      icon: <IconWallet size={20} color={theme.colors.green[6]} />,
    },
  ];

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => navigate('/settings')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Edit Bank Account' : 'Create Bank Account'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/settings')}
            >
              Cancel
            </Button>
            <Button
              color="phBlue.9"
              type="submit"
              loading={isPending || updatePending || uploading}
              disabled={isPending || updatePending || uploading}
            >
              Save
            </Button>
          </Flex>
        </Flex>
        <ContentWrapper>
          <Stack align="flex-start">
            <RadioGroup
              w={'100%'}
              label="Account Type"
              description="Select the type of account you're adding"
              {...form.getInputProps('type')}
            >
              <Flex mt="sm" w={'100%'} justify={'center'} gap={20}>
                {bankTypeOptions.map((option) => (
                  <UnstyledButton
                    key={option.value}
                    onClick={() => {
                      form.setFieldValue(
                        'type',
                        option.value as 'bank' | 'e-wallet',
                      );
                    }}
                  >
                    <Paper
                      withBorder
                      p="md"
                      radius="md"
                      style={{
                        cursor: 'pointer',
                        borderColor:
                          form.values.type === option.value
                            ? theme.colors[
                                option.value === 'bank' ? 'blue' : 'green'
                              ][6]
                            : undefined,
                        backgroundColor:
                          form.values.type === option.value
                            ? colorScheme === 'dark'
                              ? `rgba(${option.value === 'bank' ? theme.colors.blue[8] : theme.colors.green[8]}, 0.3)`
                              : `rgba(${option.value === 'bank' ? theme.colors.blue[1] : theme.colors.green[1]}, 0.5)`
                            : undefined,
                      }}
                    >
                      <Group>
                        <Avatar
                          color={option.value === 'bank' ? 'blue' : 'green'}
                          radius="xl"
                        >
                          {option.icon}
                        </Avatar>
                        <div>
                          <Text fw={500}>{option.label}</Text>
                          <Text size="sm" c="dimmed">
                            {option.description}
                          </Text>
                        </div>
                      </Group>
                    </Paper>
                  </UnstyledButton>
                ))}
              </Flex>
            </RadioGroup>
            <Grid w={'100%'}>
              <Grid.Col span={6}>
                <TextInput
                  label="Account Nickname"
                  placeholder="e.g. Main Business Account"
                  required
                  {...form.getInputProps('name')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                {form.values.type === 'bank' ? (
                  <Select
                    label="Bank Provider"
                    placeholder="Choose provider"
                    data={philippineBanks}
                    required
                    {...form.getInputProps('bank_name')}
                    searchable
                    allowDeselect={false}
                  />
                ) : (
                  <Select
                    label="E-Wallet Provider"
                    placeholder="Choose provider"
                    data={philippineEwallets}
                    required
                    {...form.getInputProps('bank_name')}
                    searchable
                    allowDeselect={false}
                  />
                )}
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Account Name"
                  placeholder="Enter account holder name"
                  required
                  {...form.getInputProps('account_name')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Account Number"
                  placeholder="Enter account number"
                  required
                  {...form.getInputProps('account_number')}
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <Stack justify="flex-start">
                  <Group>
                    <Text fw={500}>Upload QR Code</Text>
                  </Group>
                  <CustomDropzone
                    multiple={false}
                    onFilesAccepted={handleFilesAccepted}
                    onFilesRejected={handleFilesRejected}
                    withButton={false}
                    w={'100%'}
                    orientation={'horizontal'}
                    buttonLabel="UPLOAD"
                    labelSize="md"
                    subLabelSize="xs"
                    maxFiles={1}
                  />

                  {file && (
                    <Stack mt="md" w={'100%'}>
                      <Group>
                        <Text fw={500} size="sm">
                          Preview
                        </Text>
                      </Group>

                      <Paper shadow="sm" p="md" w={'100%'}>
                        <Flex
                          align={'center'}
                          justify={'space-between'}
                          gap={10}
                        >
                          <Flex align={'center'} gap={10}>
                            <Avatar
                              radius={'sm'}
                              src={
                                file instanceof File
                                  ? URL.createObjectURL(file)
                                  : file
                              }
                              size={48}
                            />
                            <PhotoViewWrapper
                              src={
                                file instanceof File
                                  ? URL.createObjectURL(file)
                                  : file
                              }
                            >
                              <UnstyledButton>
                                <Text
                                  truncate="end"
                                  c={'blue'}
                                  size="sm"
                                  fw={500}
                                >
                                  {file instanceof File
                                    ? truncateString(file.name, 25)
                                    : 'QR Code'}
                                </Text>
                              </UnstyledButton>
                            </PhotoViewWrapper>
                          </Flex>
                          <ActionIcon variant="subtle" onClick={removeFile}>
                            <IconX />
                          </ActionIcon>
                        </Flex>

                        {progress > 0 && progress < 100 && (
                          <Progress color="blue" value={progress} mt="sm" />
                        )}
                      </Paper>
                    </Stack>
                  )}
                </Stack>
              </Grid.Col>
              <Stack mt={'md'}>
                <Switch
                  label="Active"
                  checked={active}
                  onChange={(e) => setActive(e.currentTarget.checked)}
                />
                <Switch
                  label="Set as Primary"
                  checked={primary}
                  onChange={(e) => setPrimary(e.currentTarget.checked)}
                />
              </Stack>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
};

export default CreateBankPage;
