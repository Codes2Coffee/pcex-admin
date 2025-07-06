import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import {
  Button,
  Flex,
  Grid,
  Stack,
  Switch,
  TextInput,
  Group,
  Text,
  ActionIcon,
  Progress,
  Paper,
  Avatar,
  UnstyledButton,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { IconChevronLeft, IconX } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import CustomDropzone from '@/components/CustomDropzone';
import { FileRejection } from '@mantine/dropzone';
import { truncateString } from '@/utils/formatters';
import PhotoViewWrapper from '@/components/PhotoViewWrapper';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { storage } from '@/firebase';

interface LicenseData {
  number: string;
  expiry_date: string;
  date_issued: string;
  image_back: File | string | null;
  image_front: File | string | null;
}

interface DriverFormValues {
  firstname: string;
  lastname: string;
  middlename: string;
  email: string;
  contact_number: string;
  status: number;
  nbi_clearance: File | string | null;
  police_clearance: File | string | null;
  address: string;
  license: LicenseData;
}

function CreateDriver() {
  const navigate = useNavigate();
  const location = useLocation();
  const [active, setActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { mutate, isPending } = usePost('/admin/driver');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/driver/${id}`,
  );
  const { data: driverData } = useGet(
    `/admin/driver/${id}`,
    ['getDriverDetails'],
    undefined,
    !!id,
  );

  const form = useForm<DriverFormValues>({
    initialValues: {
      firstname: '',
      lastname: '',
      middlename: '',
      email: '',
      contact_number: '',
      status: 1,
      nbi_clearance: null,
      police_clearance: null,
      address: '',
      license: {
        number: '',
        expiry_date: '',
        date_issued: '',
        image_back: null,
        image_front: null,
      },
    },
    validate: {
      contact_number: (value: string) =>
        value.trim().length > 0
          ? /^(09)\d{9}$/.test(value.trim())
            ? null
            : 'Invalid phone number'
          : 'Contact number is required',
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      firstname: (value) => (value ? null : 'First name is required'),
      lastname: (value) => (value ? null : 'Last name is required'),
      address: (value) => (value ? null : 'Address is required'),
      nbi_clearance: (value) => (!value ? 'NBI clearance is required' : null),
      police_clearance: (value) =>
        !value ? 'Police clearance is required' : null,
      license: {
        number: (value) => (value ? null : 'License number is required'),
        image_front: (value) =>
          !value ? 'License front image is required' : null,
        image_back: (value) =>
          !value ? 'License back image is required' : null,
        expiry_date: (value) => (!value ? 'Expiration date is required' : null),
        date_issued: (value) => (!value ? 'Issued date is required' : null),
      },
    },
  });

  useEffect(() => {
    if (driverData && id) {
      const licenseExpiryDate = driverData.license?.expiry_date
        ? new Date(driverData.license.expiry_date)
        : null;
      const licenseDateIssued = driverData.license?.date_issued
        ? new Date(driverData.license.date_issued)
        : null;

      form.setValues({
        firstname: driverData.firstname ?? '',
        middlename: driverData.middlename ?? '',
        lastname: driverData.lastname ?? '',
        email: driverData.email ?? '',
        contact_number: driverData.contact_number ?? '',
        status: driverData.status ?? 1,
        nbi_clearance: driverData.nbi_clearance ?? null,
        police_clearance: driverData.police_clearance ?? null,
        address: driverData.address ?? '',
        license: {
          number: driverData.license?.number ?? '',
          expiry_date: licenseExpiryDate?.toISOString() ?? '',
          date_issued: licenseDateIssued?.toISOString() ?? '',
          image_back: driverData.license?.image_back ?? null,
          image_front: driverData.license?.image_front ?? null,
        },
      });
      setActive(driverData.status === 1);
    }
  }, [driverData, id]);

  const removeFile = (
    field:
      | 'nbi_clearance'
      | 'police_clearance'
      | 'license.image_front'
      | 'license.image_back',
  ) => {
    if (field.includes('license.')) {
      const licenseField = field.split('.')[1] as keyof LicenseData;
      form.setFieldValue(`license.${licenseField}`, null);
      form.validateField(`license.${licenseField}`);
    } else {
      form.setFieldValue(field, null);
      form.validateField(field);
    }
    setProgress(0);
  };

  const handleFilesAccepted = (newFiles: File[], field: string) => {
    if (newFiles.length > 0) {
      if (field.includes('license.')) {
        const licenseField = field.split('.')[1] as keyof LicenseData;
        form.setFieldValue(`license.${licenseField}`, newFiles[0]);
      } else {
        form.setFieldValue(
          field as keyof Omit<DriverFormValues, 'license'>,
          newFiles[0],
        );
      }
    }
  };

  const uploadDocument = async (
    fileToUpload: File,
    path: string,
  ): Promise<string> => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
      fileType: 'image/webp',
    };

    try {
      const compressedFile = await imageCompression(fileToUpload, options);
      const originalNameWithoutExt = fileToUpload.name.replace(/\.[^/.]+$/, '');
      const fileName = `${path}/${Date.now()}-${originalNameWithoutExt}.webp`;
      const storageRef = ref(storage, `images/drivers/${fileName}`);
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

  const handleSubmit = async (values: DriverFormValues) => {
    const errors = form.validate();
    if (errors.hasErrors) {
      errorNotification('Please fill in all required fields');
      return;
    }

    try {
      setUploading(true);

      const payload: any = {
        firstname: values.firstname,
        lastname: values.lastname,
        contact_number: values.contact_number,
        status: active ? 1 : 0,
        address: values.address,
        license: {
          number: values.license.number,
          expiry_date: values.license.expiry_date,
          date_issued: values.license.date_issued,
        },
      };

      if (values.middlename) {
        payload.middlename = values.middlename;
      }
      if (values.email) {
        payload.email = values.email;
      }

      const uploadPromises: Promise<void>[] = [];

      // NBI Clearance
      if (values.nbi_clearance instanceof File) {
        uploadPromises.push(
          uploadDocument(values.nbi_clearance, 'nbi-clearances').then((url) => {
            payload.nbi_clearance = url;
          }),
        );
      } else if (typeof values.nbi_clearance === 'string') {
        payload.nbi_clearance = values.nbi_clearance;
      }

      // Police Clearance
      if (values.police_clearance instanceof File) {
        uploadPromises.push(
          uploadDocument(values.police_clearance, 'police-clearances').then(
            (url) => {
              payload.police_clearance = url;
            },
          ),
        );
      } else if (typeof values.police_clearance === 'string') {
        payload.police_clearance = values.police_clearance;
      }

      // License Front Image
      if (values.license.image_front instanceof File) {
        uploadPromises.push(
          uploadDocument(values.license.image_front, 'license-front').then(
            (url) => {
              payload.license.image_front = url;
            },
          ),
        );
      } else if (typeof values.license.image_front === 'string') {
        payload.license.image_front = values.license.image_front;
      }

      // License Back Image
      if (values.license.image_back instanceof File) {
        uploadPromises.push(
          uploadDocument(values.license.image_back, 'license-back').then(
            (url) => {
              payload.license.image_back = url;
            },
          ),
        );
      } else if (typeof values.license.image_back === 'string') {
        payload.license.image_back = values.license.image_back;
      }

      await Promise.all(uploadPromises);

      const mutationFn = id ? update : mutate;
      const successMsg = id
        ? 'Successfully updated driver.'
        : 'Successfully created driver.';

      mutationFn(payload, {
        onSuccess: () => {
          successNotification(successMsg);
          navigate('/drivers');
        },
        onError: (e: any) => {
          if (e?.code === 'email-is-taken') {
            errorNotification(
              'The email entered is already registered in our system.',
            );
          } else {
            errorNotification(
              `Something went wrong while ${id ? 'updating' : 'creating'} driver.`,
            );
          }
        },
      });
    } catch (error) {
      errorNotification('An unexpected error occurred. Please try again.');
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const renderFileUploadSection = (
    field: string,
    label: string,
    required: boolean = true,
  ) => {
    const error = form.getInputProps(field).error;

    return (
      <Stack>
        <Text fw={500}>
          {label}{' '}
          <Text span c={'red'}>
            {required && '*'}
          </Text>
        </Text>
        <CustomDropzone
          multiple={false}
          onFilesAccepted={(files) => {
            handleFilesAccepted(files, field);
            // Clear error when file is selected
            if (field.includes('license.')) {
              form.clearFieldError(`license.${field.split('.')[1]}`);
            } else {
              form.clearFieldError(field);
            }
          }}
          onFilesRejected={(rejections: FileRejection[]) => {
            errorNotification(
              'File rejected. Please check file type and size.',
            );
            console.log(rejections);
          }}
          withButton={false}
          w={'100%'}
          orientation={'horizontal'}
          buttonLabel="UPLOAD"
          labelSize="md"
          subLabelSize="xs"
          maxFiles={1}
        />
        {error && (
          <Text size="sm" c="red">
            {error}
          </Text>
        )}
        {renderFilePreview(field, label)}
      </Stack>
    );
  };

  const renderFilePreview = (field: string, label: string) => {
    const file = field.includes('license.')
      ? form.values.license[field.split('.')[1] as keyof LicenseData]
      : form.values[field as keyof Omit<DriverFormValues, 'license'>];

    if (!file) return null;

    const fileUrl = file instanceof File ? URL.createObjectURL(file) : file;
    const fileName = file instanceof File ? file.name : label;

    if (!fileUrl || typeof fileUrl !== 'string') return null;

    return (
      <Stack mt="md" w={'100%'}>
        <Group>
          <Text fw={500} size="sm">
            {label} Preview
          </Text>
        </Group>
        <Paper shadow="sm" p="md" w={'100%'}>
          <Flex align={'center'} justify={'space-between'} gap={10}>
            <Flex align={'center'} gap={10}>
              <Avatar radius={'sm'} src={fileUrl} size={48} />
              <PhotoViewWrapper src={fileUrl}>
                <UnstyledButton>
                  <Text truncate="end" c={'blue'} size="sm" fw={500}>
                    {truncateString(fileName, 25)}
                  </Text>
                </UnstyledButton>
              </PhotoViewWrapper>
            </Flex>
            <ActionIcon
              variant="subtle"
              onClick={() => removeFile(field as any)}
            >
              <IconX />
            </ActionIcon>
          </Flex>
          {progress > 0 && progress < 100 && (
            <Progress color="blue" value={progress} mt="sm" />
          )}
        </Paper>
      </Stack>
    );
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => navigate('/drivers')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Edit Driver' : 'Create Driver'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/drivers')}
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
            <Grid w={'100%'}>
              {/* Personal Information Section */}
              <Grid.Col span={6}>
                <TextInput
                  label="Firstname"
                  placeholder="Enter Firstname"
                  required
                  {...form.getInputProps('firstname')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Middlename (Optional)"
                  placeholder="Enter Middlename"
                  {...form.getInputProps('middlename')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Lastname"
                  placeholder="Enter Lastname"
                  required
                  {...form.getInputProps('lastname')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Contact Number"
                  placeholder="09XXXXXXXXX"
                  required
                  type="number"
                  maxLength={11}
                  {...form.getInputProps('contact_number')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Email"
                  placeholder="Enter email"
                  type="email"
                  {...form.getInputProps('email')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Address"
                  placeholder="Enter complete address"
                  required
                  {...form.getInputProps('address')}
                />
              </Grid.Col>
              {/* License Information Section */}
              <Grid.Col span={4}>
                <TextInput
                  label="License Number"
                  placeholder="Enter license number"
                  required
                  {...form.getInputProps('license.number')}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <DateInput
                  label="Date Issued"
                  placeholder="Select date"
                  required
                  value={
                    form.values.license.date_issued
                      ? new Date(form.values.license.date_issued)
                      : null
                  }
                  onChange={(date) =>
                    form.setFieldValue(
                      'license.date_issued',
                      date?.toISOString() || '',
                    )
                  }
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <DateInput
                  label="Expiry Date"
                  placeholder="Select date"
                  required
                  value={
                    form.values.license.expiry_date
                      ? new Date(form.values.license.expiry_date)
                      : null
                  }
                  onChange={(date) =>
                    form.setFieldValue(
                      'license.expiry_date',
                      date?.toISOString() || '',
                    )
                  }
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <Switch
                  label="Active"
                  checked={active}
                  onChange={(e) => setActive(e.currentTarget.checked)}
                />
              </Grid.Col>

              {/* Documents Section */}
              <Grid.Col span={6}>
                <Stack>
                  {renderFileUploadSection(
                    'nbi_clearance',
                    'NBI Clearance',
                    true,
                  )}
                </Stack>
              </Grid.Col>
              <Grid.Col span={6}>
                <Stack>
                  {renderFileUploadSection(
                    'police_clearance',
                    'Police Clearance',
                    true,
                  )}
                </Stack>
              </Grid.Col>

              <Grid.Col span={6}>
                <Stack>
                  {renderFileUploadSection(
                    'license.image_front',
                    'License Front Image',
                    true,
                  )}
                </Stack>
              </Grid.Col>
              <Grid.Col span={6}>
                <Stack>
                  {renderFileUploadSection(
                    'license.image_back',
                    'License Back Image',
                    true,
                  )}
                </Stack>
              </Grid.Col>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateDriver;
