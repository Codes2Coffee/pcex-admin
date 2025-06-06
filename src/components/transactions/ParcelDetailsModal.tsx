import { useGet } from '@/hooks/react-query/react-query';
import {
  Center,
  Grid,
  Group,
  Loader,
  LoadingOverlay,
  Modal,
  Stack,
  Tabs,
  Text,
  Timeline,
} from '@mantine/core';
import { pdf } from '@react-pdf/renderer';
import bwipjs from 'bwip-js';
import BlueButton from '../BlueButton';
import { Parcel } from '@/types/parcel';
import { useEffect, useState } from 'react';
import { boxSizes, findPackageType, pouchSizes } from '@/utils/package';
import {
  formatAndCapitalize,
  formatIsoDate,
  formatToPeso,
} from '@/utils/formatters';
import Waybill from '../Waybill';
import { getParcelStatusIcon } from '@/utils';

interface Props {
  close: () => void;
  opened: boolean;
  viewId?: string;
}

function ParcelDetailsModal({ close, opened, viewId }: Props) {
  const [parcelData, setParcelData] = useState<Parcel>();
  const { data, isLoading } = useGet(
    `/admin/parcel/${viewId}`,
    ['getParcelDetails'],
    undefined,
    !!viewId,
  );
  const {
    data: historyData,
    isLoading: historyLoading,
    isRefetching: historyRefetching,
  } = useGet(`/admin/parcel/history/${viewId}`, ['getParcelHistory']);
  useEffect(() => {
    if (!isLoading && data) {
      if (Array.isArray(data)) {
        setParcelData(data[0]);
      } else {
        setParcelData(data);
      }
    }
  }, [isLoading, data]);
  const generateQRCode = (value: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      try {
        // Validate the input
        if (!value || typeof value !== 'string') {
          throw new Error(
            'Invalid QR code text: value must be a non-empty string',
          );
        }

        // Create a temporary canvas
        const canvas = document.createElement('canvas');

        // Generate the QR code
        bwipjs.toCanvas(canvas, {
          bcid: 'qrcode', // QR code type
          text: value, // Text to encode
          scale: 3, // Scale factor (adjust as needed)
          width: 200, // Width of the QR code (optional)
          height: 200, // Height of the QR code (optional)
          includetext: false, // Hide text below QR code
        });

        // Convert canvas to a data URL (base64 image)
        const dataUrl = canvas.toDataURL('image/png');
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      }
    });
  };
  const generateBarcode = (value: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      try {
        // Validate the input
        if (!value || typeof value !== 'string') {
          throw new Error(
            'Invalid barcode text: value must be a non-empty string',
          );
        }

        // Create a temporary canvas
        const canvas = document.createElement('canvas');

        // Generate the barcode
        bwipjs.toCanvas(canvas, {
          bcid: 'code128', // Barcode type
          text: value, // Text to encode
          scale: 2, // Scale factor
          height: 20, // Smaller barcode height for A6
          includetext: false, // Hide text below barcode
        });

        // Convert canvas to a data URL (base64 image)
        const dataUrl = canvas.toDataURL('image/png');
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      }
    });
  };

  const handleViewWaybill = async (parcel: Parcel) => {
    try {
      // Ensure the tracking number is valid
      if (
        !parcel.tracking_number ||
        typeof parcel.tracking_number !== 'string'
      ) {
        throw new Error('Invalid tracking number');
      }

      // Generate the barcode
      const barcodeUrl = await generateBarcode(parcel.tracking_number);
      const qrCodeUrl = await generateQRCode(parcel.tracking_number);

      // Create the PDF document
      const doc = (
        <Waybill parcel={parcel} barcodeUrl={barcodeUrl} qrCode={qrCodeUrl} />
      );

      // Generate the PDF as a Blob
      const blob = await pdf(doc).toBlob();

      // Create a Blob URL
      const pdfUrl = URL.createObjectURL(blob);

      // Open the PDF in a new tab
      window.open(pdfUrl, '_blank');
    } catch (error) {
      console.error('Failed to generate or download PDF:', error);
    }
  };
  console.log(isLoading, data);
  return (
    <Modal
      onClose={close}
      opened={opened}
      size={'lg'}
      title={
        <Text size="lg" fw={600} c={'phBlue.9'}>
          Parcel Details ({parcelData?.tracking_number})
        </Text>
      }
    >
      {isLoading ? (
        <Center>
          <Loader type="dots" />
        </Center>
      ) : (
        <>
          <Group justify="flex-end" mb={'md'}>
            <BlueButton
              onClick={() => handleViewWaybill(parcelData!)}
              disabled={isLoading || !parcelData}
            >
              View Waybill
            </BlueButton>
          </Group>
          <Tabs defaultValue={'sender'}>
            <Tabs.List>
              <Tabs.Tab value="sender">Sender</Tabs.Tab>
              <Tabs.Tab value="recipient">Recipient</Tabs.Tab>
              <Tabs.Tab value="package">Package</Tabs.Tab>
              <Tabs.Tab value="history">History</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel mt={'md'} value="sender">
              <Grid gutter={'lg'}>
                <Grid.Col span={4}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      First Name
                    </Text>
                    <Text fw={600}>{parcelData?.sender.first_name}</Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Middle Name
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender.middle_name
                        ? parcelData?.sender.middle_name
                        : 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Last Name
                    </Text>
                    <Text fw={600}>{parcelData?.sender.last_name}</Text>
                  </Stack>
                </Grid.Col>
                {/* contact */}
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Contact Number
                    </Text>
                    <Text fw={600}>{parcelData?.sender.phone ?? 'N/A'}</Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Email
                    </Text>
                    <Text fw={600}>{parcelData?.sender.email ?? 'N/A'}</Text>
                  </Stack>
                </Grid.Col>
                {/* Address */}
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Address Line
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender_address.addressLine ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Postal Code
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender_address.postal_code ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Region
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender_address.region.region_name ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Province
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender_address.province.province_name ??
                        'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      City
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender_address.city.city_name ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Barangay
                    </Text>
                    <Text fw={600}>
                      {parcelData?.sender_address.barangay.barangay_name ??
                        'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
              </Grid>
            </Tabs.Panel>
            <Tabs.Panel mt={'md'} value="recipient">
              <Grid gutter={'lg'}>
                <Grid.Col span={4}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      First Name
                    </Text>
                    <Text fw={600}>{parcelData?.receiver.first_name}</Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Middle Name
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver.middle_name
                        ? parcelData?.receiver.middle_name
                        : 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Last Name
                    </Text>
                    <Text fw={600}>{parcelData?.receiver.last_name}</Text>
                  </Stack>
                </Grid.Col>
                {/* contact */}
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Contact Number
                    </Text>
                    <Text fw={600}>{parcelData?.receiver.phone ?? 'N/A'}</Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Email
                    </Text>
                    <Text fw={600}>{parcelData?.receiver.email ?? 'N/A'}</Text>
                  </Stack>
                </Grid.Col>
                {/* Address */}
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Address Line
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.addressLine ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Postal Code
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.postal_code ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Region
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.region.region_name ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Province
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.province.province_name ??
                        'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      City
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.city.city_name ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Barangay
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.barangay.barangay_name ??
                        'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Note
                    </Text>
                    <Text fw={600}>
                      {parcelData?.receiver_address.note ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
              </Grid>
            </Tabs.Panel>
            <Tabs.Panel mt={'md'} value="package">
              <Grid>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Package Type
                    </Text>
                    <Text fw={600}>
                      {findPackageType(
                        pouchSizes,
                        boxSizes,
                        parcelData?.package?.type ?? '',
                      )?.type ?? 'N/A'}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Package Size
                    </Text>
                    <Text fw={600}>
                      {parcelData?.package.type === 'custom'
                        ? parcelData?.custom_package_size?.length +
                          ' X ' +
                          parcelData?.custom_package_size?.width +
                          ' X ' +
                          parcelData?.custom_package_size?.height
                        : findPackageType(
                            pouchSizes,
                            boxSizes,
                            parcelData?.package?.type ?? '',
                          )?.label}
                    </Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Item Description
                    </Text>
                    <Text fw={600}>{parcelData?.item.description}</Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Item Value
                    </Text>
                    <Text fw={600}>{parcelData?.item.value}</Text>
                  </Stack>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Stack gap={5}>
                    <Text size="sm" c={'dark'}>
                      Payment Type
                    </Text>
                    <Text fw={600}>
                      {parcelData?.payment.type === 0
                        ? 'Regular'
                        : 'Cash on Delivery (COD)'}
                    </Text>
                  </Stack>
                </Grid.Col>
                {parcelData?.payment.type === 1 && (
                  <>
                    <Grid.Col span={6}>
                      <Stack gap={5}>
                        <Text size="sm" c={'dark'}>
                          Payment Method
                        </Text>
                        <Text fw={600}>
                          {parcelData?.payment.bank_type === 0
                            ? 'Ewallet'
                            : 'Bank'}
                        </Text>
                      </Stack>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Stack gap={5}>
                        <Text size="sm" c={'dark'}>
                          {parcelData?.payment.bank_type === 0
                            ? 'Ewallet:'
                            : 'Bank:'}
                        </Text>
                        <Text fw={600}>{parcelData?.payment.bank}</Text>
                      </Stack>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Stack gap={5}>
                        <Text size="sm" c={'dark'}>
                          Account Name
                        </Text>
                        <Text fw={600}>{parcelData?.payment.account_name}</Text>
                      </Stack>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Stack gap={5}>
                        <Text size="sm" c={'dark'}>
                          Account Number
                        </Text>
                        <Text fw={600}>
                          {parcelData?.payment.account_number}
                        </Text>
                      </Stack>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Stack gap={5}>
                        <Text size="sm" c={'dark'}>
                          Amount
                        </Text>
                        <Text fw={600}>
                          {formatToPeso(parcelData?.payment.amount ?? 0)}
                        </Text>
                      </Stack>
                    </Grid.Col>
                  </>
                )}
              </Grid>
            </Tabs.Panel>
            <Tabs.Panel mt={'md'} value="history">
              <LoadingOverlay
                visible={historyLoading || historyRefetching}
                zIndex={1000}
                overlayProps={{ radius: 'sm', blur: 2 }}
              />
              <Stack mt={'lg'}>
                <Text fw={700} size="md">
                  Activity Logs
                </Text>
                {historyData?.length > 0 ? (
                  <Timeline
                    color="red"
                    active={historyData?.length - 1}
                    bulletSize={25}
                  >
                    {historyData?.map((data: any, index: number) => {
                      const isIssueType = [
                        'missing',
                        'issue_resolved',
                      ].includes(data?.type);
                      const showDescription = isIssueType && data?.description;
                      const showHub = data?.hub;
                      const Icon = getParcelStatusIcon(data?.type).Icon;
                      const color = getParcelStatusIcon(data?.type).color;

                      return (
                        <Timeline.Item
                          title={formatAndCapitalize(data?.type)}
                          bullet={<Icon />}
                          key={index}
                          color={color}
                        >
                          {showDescription && (
                            <Text c="dimmed" size="sm">
                              Description: {data.description}
                            </Text>
                          )}
                          {showHub && (
                            <Text c="dimmed" size="sm">
                              Hub: {data.hub}
                            </Text>
                          )}
                          <Text size="xs" mt={4}>
                            {formatIsoDate(data?.updated_at)}
                          </Text>
                        </Timeline.Item>
                      );
                    })}
                  </Timeline>
                ) : (
                  <Text>No Activities.</Text>
                )}
              </Stack>
            </Tabs.Panel>
          </Tabs>
        </>
      )}
    </Modal>
  );
}

export default ParcelDetailsModal;
