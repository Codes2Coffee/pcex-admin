import ContentWrapper from '@/components/ContentWrapper';
import { errorNotification, successNotification } from '@/helpers/notification';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import { VEHICLE_STATUS } from '@/utils';
import {
  Button,
  Flex,
  Grid,
  Select,
  Stack,
  Textarea,
  TextInput,
  Image,
  Group,
  Text,
  Box,
  Card,
  rem,
  Progress,
  Center,
  AspectRatio,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconChevronLeft, IconPhoto, IconTrash } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '@/firebase';
import imageCompression from 'browser-image-compression';
import { DateInput } from '@mantine/dates';
import ColorPickerInput from '@/components/ColorPickerInput';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';

interface VehicleFormValues {
  name: string;
  type: string;
  driver: string;
  status: string;
  rejection_notes: string;
  image: string;
  model: string;
  brand: string;
  purchased_date: string | Date;
  registration_date: string | Date;
  color: string;
  insurance_expiry: string | Date;
  or_cr_expiry: string | Date;
}

function CreateVehicle() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const [progress, setProgress] = useState(0);

  const { data: driverSelect } = useGet('/admin/driver/select', [
    'getDriverSelect',
  ]);
  const { mutate, isPending } = usePost('/admin/vehicle');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/vehicle/${id}`,
  );
  const { data: vehicleData } = useGet(
    `/admin/vehicle/${id}`,
    ['getVehicleDetails'],
    undefined,
    !!id,
  );

  const { data: vehicleTypes } = useGet('/admin/vehicle/types', [
    'getVehicleTypes',
  ]);

  const form = useForm<VehicleFormValues>({
    initialValues: {
      name: '',
      type: '',
      driver: '',
      status: '',
      rejection_notes: '',
      image: '',
      model: '',
      brand: '',
      purchased_date: '',
      registration_date: '',
      color: '',
      insurance_expiry: '',
      or_cr_expiry: '',
    },
    validate: {
      // driver: (val: any) => (!val ? 'Driver is required.' : null),
    },
  });

  useEffect(() => {
    if (vehicleData && id) {
      const parseDate = (
        dateValue: string | Date | null | undefined,
      ): string | Date => {
        if (!dateValue) return '';
        const date =
          dateValue instanceof Date ? dateValue : new Date(dateValue);
        return isNaN(date.getTime()) ? '' : date;
      };

      form.setValues({
        name: vehicleData?.name ?? '',
        type: vehicleData?.type ?? '',
        driver: vehicleData?.driver ?? '',
        status: vehicleData?.status ?? '',
        rejection_notes: vehicleData?.rejection_notes ?? '',
        image: vehicleData?.image ?? '',
        model: vehicleData?.model ?? '',
        brand: vehicleData?.brand ?? '',
        purchased_date: parseDate(vehicleData.purchased_date),
        registration_date: parseDate(vehicleData.registration_date),
        color: vehicleData?.color ?? '',
        insurance_expiry: parseDate(vehicleData.insurance_expiry),
        or_cr_expiry: parseDate(vehicleData.or_cr_expiry),
      });
      if (vehicleData?.image) {
        setPreview(vehicleData.image);
      }
    }
  }, [vehicleData, id]);

  // Helper function to safely parse date value for DateInput
  const parseDateValue = (
    dateValue: string | Date | null | undefined,
  ): Date | null => {
    if (!dateValue) return null;
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    return isNaN(date.getTime()) ? null : date;
  };

  // Helper function to safely convert Date to ISO string
  const dateToISOString = (date: Date | null): string => {
    if (!date || isNaN(date.getTime())) return '';
    return date.toISOString();
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file) {
      form.setFieldValue('image', '');
      setPreview('');
      return;
    }
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
      fileType: file.type.includes('image') ? 'image/webp' : file.type,
    };

    try {
      setUploading(true);
      setProgress(0);
      let processedFile = file;
      if (file.type.includes('image')) {
        processedFile = await imageCompression(file, options);
      }
      const fileName = `vehicles/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, fileName);

      const uploadTask = uploadBytesResumable(storageRef, processedFile);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(progress);
        },
        (error) => {
          console.error('Error uploading image:', error);
          errorNotification('Failed to upload image');
          setUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          form.setFieldValue('image', downloadURL);
          setPreview(downloadURL);
          successNotification('Image uploaded successfully');
          setUploading(false);
        },
      );
    } catch (error) {
      console.error('Error uploading image:', error);
      errorNotification('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (values: any) => {
    const { status, rejection_notes, driver, ...newValues } = values;
    if (driver) {
      newValues.driver = driver;
    }
    if (id) {
      newValues.status = status;
      if (status === 'rejected') {
        newValues.rejection_notes = rejection_notes;
      }
      update(newValues, {
        onSuccess: () => {
          successNotification('Successfully updated vehicle.');
          navigate('/vehicles');
        },
        onError: (e: any) => {
          console.log(e);
          errorNotification('Something went wrong while updating vehicle.');
        },
      });
    } else {
      mutate(newValues, {
        onSuccess: () => {
          successNotification('Successfully created vehicle.');
          navigate('/vehicles');
        },
        onError: (e: any) => {
          console.log(e);
          errorNotification('Something went wrong while creating vehicle.');
        },
      });
    }
  };

  const vehicleStatusOptions = Object.values(VEHICLE_STATUS).map((status) => ({
    value: status,
    label: status.charAt(0).toUpperCase() + status.slice(1),
  }));

  return (
    <form
      onSubmit={(event) =>
        form.onSubmit(() => handleSubmit(form.values))(event)
      }
    >
      <Stack px={50} mt={50} gap={40}>
        <Flex justify={'space-between'} align={'center'}>
          <Button
            onClick={() => navigate('/vehicles')}
            variant="transparent"
            color="defaultBlue.9"
            leftSection={<IconChevronLeft />}
            size="compact-lg"
          >
            {id ? 'Update Vehicle' : 'Create Vehicle'}
          </Button>
          <Flex gap={10} align={'center'}>
            <Button
              color="defaultBlue.9"
              variant="outline"
              onClick={() => navigate('/vehicles')}
            >
              Cancel
            </Button>
            <Button
              color="phBlue.9"
              type="submit"
              loading={isPending || updatePending}
              disabled={isPending || updatePending || uploading}
            >
              {id ? 'Update' : 'Save'}
            </Button>
          </Flex>
        </Flex>
        <ContentWrapper>
          <Stack align="flex-start">
            <Grid w={'100%'} align="flex-start">
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Box>
                  <Group>
                    <Text fw={500} size="sm" mb={4}>
                      Vehicle Image
                    </Text>
                  </Group>

                  {preview ? (
                    <Card withBorder p={0} radius="md" w="100%" maw={400}>
                      <AspectRatio ratio={16 / 9}>
                        <Image
                          src={preview}
                          alt="Vehicle preview"
                          style={{ objectFit: 'cover' }}
                        />
                      </AspectRatio>
                      <Group p="sm" justify="space-between" gap="xs">
                        <Text size="sm" c="dimmed" truncate>
                          {uploading ? 'Uploading...' : 'Vehicle image'}
                        </Text>
                        <Button
                          variant="subtle"
                          color="red"
                          size="compact-xs"
                          onClick={() => {
                            setPreview('');
                            form.setFieldValue('image', '');
                          }}
                          leftSection={<IconTrash size={14} />}
                        >
                          Remove
                        </Button>
                      </Group>
                      {uploading && (
                        <Progress value={progress} size="sm" radius={0} />
                      )}
                    </Card>
                  ) : (
                    <Dropzone
                      onDrop={(files) => handleImageUpload(files[0])}
                      onReject={() => errorNotification('File rejected')}
                      maxSize={5 * 1024 ** 2}
                      accept={IMAGE_MIME_TYPE}
                      loading={uploading}
                      maxFiles={1}
                      radius="md"
                      style={{
                        borderStyle: 'dashed',
                        cursor: 'pointer',
                        minHeight: rem(120),
                      }}
                    >
                      <Center
                        style={{ pointerEvents: 'none', padding: rem(16) }}
                      >
                        <Group gap="xs" wrap="nowrap">
                          <Dropzone.Idle>
                            <IconPhoto
                              style={{
                                width: rem(24),
                                height: rem(24),
                                color: 'var(--mantine-color-dimmed)',
                              }}
                              stroke={1.5}
                            />
                          </Dropzone.Idle>
                          <div>
                            <Text size="sm" inline>
                              Drag image or click to browse
                            </Text>
                            <Text size="xs" c="dimmed" inline mt={4}>
                              Max 5MB • PNG, JPG, WEBP
                            </Text>
                          </div>
                        </Group>
                      </Center>
                    </Dropzone>
                  )}
                </Box>
              </Grid.Col>
              <Grid.Col span={6}>
                <Grid.Col span={12}>
                  <TextInput
                    label="Vehicle Name"
                    placeholder="Enter Name"
                    required
                    {...form.getInputProps('name')}
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <Select
                    required
                    label="Vehicle Type"
                    placeholder="Select Vehicle Type"
                    searchable
                    {...form.getInputProps('type')}
                    data={vehicleTypes?.map((type: any) => ({
                      label: type.name,
                      value: type._id,
                    }))}
                    allowDeselect={false}
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <TextInput
                    label="Brand"
                    required
                    placeholder="Enter Brand"
                    {...form.getInputProps('brand')}
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <TextInput
                    label="Model"
                    required
                    placeholder="Enter Model"
                    {...form.getInputProps('model')}
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <ColorPickerInput
                    placeholder="Select from picker"
                    label="Color"
                    required
                    value={form.values.color}
                    onChange={(value) => form.setFieldValue('color', value)}
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <DateInput
                    label="Purchased Date"
                    required
                    placeholder="Select Date"
                    value={parseDateValue(form.values.purchased_date)}
                    onChange={(date) =>
                      form.setFieldValue(
                        'purchased_date',
                        dateToISOString(date),
                      )
                    }
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <DateInput
                    label="Registration Date"
                    required
                    placeholder="Select Date"
                    value={parseDateValue(form.values.registration_date)}
                    onChange={(date) =>
                      form.setFieldValue(
                        'registration_date',
                        dateToISOString(date),
                      )
                    }
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <DateInput
                    label="Insurance Expiry"
                    required
                    placeholder="Select Date"
                    value={parseDateValue(form.values.insurance_expiry)}
                    onChange={(date) =>
                      form.setFieldValue(
                        'insurance_expiry',
                        dateToISOString(date),
                      )
                    }
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <DateInput
                    label="OR/CR Expiry"
                    required
                    placeholder="Select Date"
                    value={parseDateValue(form.values.or_cr_expiry)}
                    onChange={(date) =>
                      form.setFieldValue('or_cr_expiry', dateToISOString(date))
                    }
                  />
                </Grid.Col>

                <Grid.Col span={12}>
                  <Select
                    label="Driver"
                    placeholder="Select Driver"
                    disabled={id && vehicleData?.owner ? true : false}
                    searchable
                    {...form.getInputProps('driver')}
                    data={driverSelect?.map((hub: any) => ({
                      label: hub.name,
                      value: hub._id,
                    }))}
                  />
                </Grid.Col>

                {id && (
                  <Grid.Col span={12}>
                    <Select
                      required
                      label="Status"
                      placeholder="Select Status"
                      searchable
                      {...form.getInputProps('status')}
                      data={vehicleStatusOptions}
                      allowDeselect={false}
                    />
                  </Grid.Col>
                )}

                {form.values.status === 'rejected' && (
                  <Grid.Col span={12}>
                    <Textarea
                      label="Notes"
                      {...form.getInputProps('rejection_notes')}
                    />
                  </Grid.Col>
                )}
              </Grid.Col>
            </Grid>
          </Stack>
        </ContentWrapper>
      </Stack>
    </form>
  );
}

export default CreateVehicle;
