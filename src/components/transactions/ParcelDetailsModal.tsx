import { useGet } from '@/hooks/react-query/react-query';
import {
  Box,
  Card,
  Center,
  Grid,
  Group,
  Loader,
  LoadingOverlay,
  Modal,
  Tabs,
  Text,
  Timeline,
  Badge,
  Avatar,
  Tooltip,
  CopyButton,
  ActionIcon,
  Divider,
} from '@mantine/core';
import Waybill from '../Waybill';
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
import { getParcelStatus, getParcelStatusIcon } from '@/utils';
import {
  IconCheck,
  IconCopy,
  IconMapPin,
  IconTruck,
} from '@tabler/icons-react';
import OfficialReceipt from '../Receipt';

interface Props {
  close: () => void;
  opened: boolean;
  viewId?: string;
}

function ParcelDetailsModal({ close, opened, viewId }: Props) {
  const [parcelData, setParcelData] = useState<any>();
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
  } = useGet(`/admin/parcel/history/${viewId}`, [`getParcelHistory-${viewId}`]);

  useEffect(() => {
    if (!isLoading && data) {
      setParcelData(Array.isArray(data) ? data[0] : data);
    }
  }, [isLoading, data]);

  const generateQRCode = (value: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        bwipjs.toCanvas(canvas, {
          bcid: 'qrcode',
          text: value,
          scale: 3,
          width: 200,
          height: 200,
          includetext: false,
        });
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        reject(err);
      }
    });
  };

  const generateBarcode = (value: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        bwipjs.toCanvas(canvas, {
          bcid: 'code128',
          text: value,
          scale: 2,
          height: 20,
          includetext: false,
        });
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        reject(err);
      }
    });
  };

  const handleViewWaybill = async (parcel: Parcel) => {
    try {
      const [barcodeUrl, qrCodeUrl] = await Promise.all([
        generateBarcode(parcel.tracking_number),
        generateQRCode(parcel.tracking_number),
      ]);
      const blob = await pdf(
        <Waybill parcel={parcel} barcodeUrl={barcodeUrl} qrCode={qrCodeUrl} />,
      ).toBlob();
      window.open(URL.createObjectURL(blob), '_blank');
    } catch (error) {
      console.error('Failed to generate waybill:', error);
    }
  };

  const handleViewReceipt = async (parcel: Parcel) => {
    try {
      const qrCodeUrl = await generateQRCode(parcel.tracking_number);
      const total = parcel.shipping?.total || 0;
      const subtotal = total / 1.12; // Assuming 12% VAT
      const tax = total - subtotal;

      // Format customer address
      const customerAddress = parcel.sender_address
        ? `${parcel.sender_address.addressLine}, ${parcel.sender_address.barangay?.barangay_name || ''}, ${parcel.sender_address.city?.city_name || ''}, ${parcel.sender_address.province?.province_name || ''}, ${parcel.sender_address.region?.region_name || ''} ${parcel.sender_address.postal_code || ''}`
        : '';

      // Format receiver address
      const receiverAddress = parcel.receiver_address
        ? `${parcel.receiver_address.addressLine}, ${parcel.receiver_address.barangay?.barangay_name || ''}, ${parcel.receiver_address.city?.city_name || ''}, ${parcel.receiver_address.province?.province_name || ''}, ${parcel.receiver_address.region?.region_name || ''} ${parcel.receiver_address.postal_code || ''}`
        : '';

      const receiptData = {
        receiptNumber: parcel.tracking_number || 'N/A',
        date: new Date(parcel.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        customerName:
          `${parcel.sender?.first_name || ''} ${parcel.sender?.middle_name || ''} ${parcel.sender?.last_name || ''}`.trim(),
        customerAddress: customerAddress,
        customerTIN: 'N/A',
        trackingNumber: parcel.tracking_number || 'N/A',
        waybillNumber: parcel.tracking_number || 'N/A',
        item: parcel.item,
        subtotal: subtotal,
        tax: tax,
        total: total,
        receiverName:
          `${parcel.receiver?.first_name || ''} ${parcel.receiver?.middle_name || ''} ${parcel.receiver?.last_name || ''}`.trim() ||
          'N/A',
        receiverContactNumber: parcel.receiver?.phone || 'N/A',
        receiverAddress: receiverAddress || 'N/A',
        qrCodeUrl,
        package: parcel.package,
      };

      const blob = await pdf(
        <OfficialReceipt receiptData={receiptData} />,
      ).toBlob();
      window.open(URL.createObjectURL(blob), '_blank');
    } catch (error) {
      console.error('Failed to generate receipt:', error);
    }
  };

  return (
    <Modal
      onClose={close}
      opened={opened}
      size="lg"
      title={
        <Group justify="space-between">
          <Text size="lg" fw={600} c="phBlue.9">
            Parcel Details
          </Text>
          {parcelData?.tracking_number && (
            <Group gap="xs">
              <Text>{parcelData.tracking_number}</Text>
              <CopyButton value={parcelData.tracking_number}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? 'Copied!' : 'Copy tracking number'}>
                    <ActionIcon variant="subtle" size="sm" onClick={copy}>
                      {copied ? (
                        <IconCheck size={14} />
                      ) : (
                        <IconCopy size={14} />
                      )}
                    </ActionIcon>
                  </Tooltip>
                )}
              </CopyButton>
            </Group>
          )}
        </Group>
      }
    >
      {isLoading ? (
        <Center h={200}>
          <Loader type="dots" />
        </Center>
      ) : (
        <>
          {/* Header Section */}
          <Card withBorder radius="md" mb="md">
            <Group justify="space-between">
              <Group>
                <Avatar color="blue" radius="xl">
                  <IconTruck size={20} />
                </Avatar>
                <Box>
                  <Text size="sm" c="dimmed">
                    Current Status
                  </Text>
                  <Badge
                    variant="light"
                    color={getParcelStatus(parcelData?.status).color}
                    size="lg"
                  >
                    {getParcelStatus(parcelData?.status).label}
                  </Badge>
                </Box>
              </Group>
              <Group gap={'xs'}>
                <BlueButton
                  onClick={() => handleViewWaybill(parcelData!)}
                  disabled={isLoading || !parcelData}
                >
                  View Waybill
                </BlueButton>
                <BlueButton
                  onClick={() => handleViewReceipt(parcelData!)}
                  disabled={isLoading || !parcelData}
                >
                  View Stub
                </BlueButton>
              </Group>
            </Group>
          </Card>

          {/* Main Content */}
          <Tabs defaultValue="sender">
            <Tabs.List>
              <Tabs.Tab value="sender">Sender</Tabs.Tab>
              <Tabs.Tab value="recipient">Recipient</Tabs.Tab>
              <Tabs.Tab value="package">Package</Tabs.Tab>
              <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
              <Tabs.Tab value="history">History</Tabs.Tab>
            </Tabs.List>

            {/* Sender Tab */}
            <Tabs.Panel value="sender" mt="md">
              <Grid gutter="lg">
                <Grid.Col span={4}>
                  <Text size="sm" c="dimmed">
                    First Name
                  </Text>
                  <Text fw={600}>{parcelData?.sender.first_name}</Text>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Text size="sm" c="dimmed">
                    Middle Name
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender.middle_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Text size="sm" c="dimmed">
                    Last Name
                  </Text>
                  <Text fw={600}>{parcelData?.sender.last_name}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Contact Number
                  </Text>
                  <Text fw={600}>{parcelData?.sender.phone || 'N/A'}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Email
                  </Text>
                  <Text fw={600}>{parcelData?.sender.email || 'N/A'}</Text>
                </Grid.Col>
                <Grid.Col span={12}>
                  <Divider my="sm" />
                </Grid.Col>
                <Grid.Col span={12}>
                  <Group gap="xs">
                    <IconMapPin size={16} />
                    <Text fw={600}>Sender Address</Text>
                  </Group>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Address Line
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender_address.addressLine || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Postal Code
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender_address.postal_code || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Region
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender_address.region.region_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Province
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender_address.province.province_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    City
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender_address.city.city_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Barangay
                  </Text>
                  <Text fw={600}>
                    {parcelData?.sender_address.barangay.barangay_name || 'N/A'}
                  </Text>
                </Grid.Col>
              </Grid>
            </Tabs.Panel>

            {/* Recipient Tab */}
            <Tabs.Panel value="recipient" mt="md">
              <Grid gutter="lg">
                <Grid.Col span={4}>
                  <Text size="sm" c="dimmed">
                    First Name
                  </Text>
                  <Text fw={600}>{parcelData?.receiver.first_name}</Text>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Text size="sm" c="dimmed">
                    Middle Name
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver.middle_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={4}>
                  <Text size="sm" c="dimmed">
                    Last Name
                  </Text>
                  <Text fw={600}>{parcelData?.receiver.last_name}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Contact Number
                  </Text>
                  <Text fw={600}>{parcelData?.receiver.phone || 'N/A'}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Email
                  </Text>
                  <Text fw={600}>{parcelData?.receiver.email || 'N/A'}</Text>
                </Grid.Col>
                <Grid.Col span={12}>
                  <Divider my="sm" />
                </Grid.Col>
                <Grid.Col span={12}>
                  <Group gap="xs">
                    <IconMapPin size={16} />
                    <Text fw={600}>Recipient Address</Text>
                  </Group>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Address Line
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.addressLine || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Postal Code
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.postal_code || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Region
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.region.region_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Province
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.province.province_name ||
                      'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    City
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.city.city_name || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Barangay
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.barangay.barangay_name ||
                      'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={12}>
                  <Text size="sm" c="dimmed">
                    Note
                  </Text>
                  <Text fw={600}>
                    {parcelData?.receiver_address.note || 'N/A'}
                  </Text>
                </Grid.Col>
              </Grid>
            </Tabs.Panel>

            {/* Package Tab */}
            <Tabs.Panel value="package" mt="md">
              <Grid gutter="lg">
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Package Type
                  </Text>
                  <Text fw={600}>
                    {findPackageType(
                      pouchSizes,
                      boxSizes,
                      parcelData?.package?.type ?? '',
                    )?.type || 'N/A'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Package Size
                  </Text>
                  <Text fw={600}>
                    {parcelData?.package.type === 'custom'
                      ? `${parcelData?.custom_package_size?.length} × ${parcelData?.custom_package_size?.width} × ${parcelData?.custom_package_size?.height}`
                      : findPackageType(
                          pouchSizes,
                          boxSizes,
                          parcelData?.package?.type ?? '',
                        )?.label}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Item Description
                  </Text>
                  <Text fw={600}>{parcelData?.item.description}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Item Value
                  </Text>
                  <Text fw={600}>
                    {formatToPeso(parcelData?.item.value ?? 0)}
                  </Text>
                </Grid.Col>
              </Grid>
            </Tabs.Panel>

            {/* Shipping Tab */}
            <Tabs.Panel value="shipping" mt="md">
              <Grid gutter="lg">
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Payment Type
                  </Text>
                  <Text fw={600}>
                    {parcelData?.payment.type === 0
                      ? 'Regular'
                      : 'Cash on Delivery (COD)'}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Delivery Type
                  </Text>
                  <Text fw={600}>
                    {formatAndCapitalize(parcelData?.delivery_type || '')}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Shipping Fee
                  </Text>
                  <Text fw={600}>
                    {formatToPeso(parcelData?.shipping.amount ?? 0)}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Insurance Fee
                  </Text>
                  <Text fw={600}>
                    {formatToPeso(parcelData?.shipping.valuation ?? 0)}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Total Amount
                  </Text>
                  <Text fw={600}>
                    {formatToPeso(parcelData?.shipping.total ?? 0)}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">
                    Discount
                  </Text>
                  <Text fw={600}>
                    {formatToPeso(parcelData?.shipping.discount ?? 0)}
                  </Text>
                </Grid.Col>
                {parcelData?.payment.type === 1 && (
                  <>
                    <Grid.Col span={12}>
                      <Divider my="sm" />
                      <Text fw={600} mb="sm">
                        COD Payment Details
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="sm" c="dimmed">
                        Payment Method
                      </Text>
                      <Text fw={600}>
                        {parcelData?.payment.bank_type === 0
                          ? 'E-wallet'
                          : 'Bank'}
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="sm" c="dimmed">
                        {parcelData?.payment.bank_type === 0
                          ? 'E-wallet'
                          : 'Bank'}
                      </Text>
                      <Text fw={600}>{parcelData?.payment.bank}</Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="sm" c="dimmed">
                        Account Name
                      </Text>
                      <Text fw={600}>{parcelData?.payment.account_name}</Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="sm" c="dimmed">
                        Account Number
                      </Text>
                      <Text fw={600}>{parcelData?.payment.account_number}</Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="sm" c="dimmed">
                        COD Amount
                      </Text>
                      <Text fw={600}>
                        {formatToPeso(parcelData?.payment.amount ?? 0)}
                      </Text>
                    </Grid.Col>
                  </>
                )}
              </Grid>
            </Tabs.Panel>

            {/* History Tab */}
            <Tabs.Panel value="history" mt="md">
              <LoadingOverlay
                visible={historyLoading || historyRefetching}
                zIndex={1000}
                overlayProps={{ radius: 'sm', blur: 2 }}
              />
              <Card withBorder radius="md">
                <Text fw={700} size="md" mb="md">
                  Activity Logs
                </Text>
                {historyData?.length > 0 ? (
                  <Timeline active={historyData?.length - 1} bulletSize={24}>
                    {historyData?.map((data: any, index: number) => {
                      const { Icon, color } = getParcelStatusIcon(data?.type);

                      return (
                        <Timeline.Item
                          key={index}
                          bullet={<Icon size={16} />}
                          color={color}
                          title={formatAndCapitalize(data?.type)}
                        >
                          {data?.description && (
                            <Text size="sm" c="dimmed">
                              {data.description}
                            </Text>
                          )}
                          {data?.amount && (
                            <Text size="sm" c="dimmed">
                              Amount: {formatToPeso(data.amount)}
                            </Text>
                          )}
                          {data?.hub && (
                            <Text size="sm" c="dimmed">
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
                  <Text c="dimmed" ta="center" py="sm">
                    No activity logs available
                  </Text>
                )}
              </Card>
            </Tabs.Panel>
          </Tabs>
        </>
      )}
    </Modal>
  );
}

export default ParcelDetailsModal;
