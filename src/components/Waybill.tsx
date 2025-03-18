import React from 'react';
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';
import PCEXLOGO from '../assets/image/pcex-logo.png';
import { boxSizes, findPackageType, pouchSizes } from '@/utils/package';
import { formatToPesoV2 } from '@/utils/formatters';
import { Parcel } from '@/types/parcel';

// Define A6 size in points (105mm x 148mm)
const A6_WIDTH = 105 * 2.83465; // 297.63825 points
const A6_HEIGHT = 148 * 2.83465; // 419.5282 points

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    padding: 10,
    fontFamily: 'Helvetica',
    border: '1px solid black',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 5,
    marginBottom: 5,
  },
  headerBar: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  logo: {
    width: 60, // Smaller logo for A6 size
    height: 30,
  },
  trackingNumberCont: {
    paddingVertical: 5,
    border: '1px solid black',
    borderBottom: '1px solid black',
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  columnHalf: {
    width: '48%',
  },
  columnBorder: {
    flexDirection: 'column',
    border: '1px solid black',
    padding: 5,
    borderTop: 0,
  },
  label: {
    fontSize: 8, // Smaller font size for A6 size
    fontWeight: 'bold',
  },
  value: {
    fontSize: 8, // Smaller font size for A6 size
  },
  boldText: {
    fontWeight: 'bold',
    fontSize: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 15,
  },
  rowBar: {
    width: '68%',
    paddingHorizontal: 10,
    flexDirection: 'column',
    alignItems: 'center',
  },
  rowQr: {
    width: '28%',
  },
});

interface WaybillProps {
  parcel: Parcel;
  barcodeUrl: string;
  qrCode: string;
}

const Waybill: React.FC<WaybillProps> = ({ parcel, barcodeUrl, qrCode }) => {
  return (
    <Document>
      {/* Set custom A6 size */}
      <Page size={[A6_WIDTH, A6_HEIGHT]} style={styles.page}>
        {/* Header Section */}
        <View style={styles.header}>
          <Image src={PCEXLOGO} style={styles.logo} />
          <View style={styles.headerBar}>
            {barcodeUrl && (
              <Image src={barcodeUrl} style={{ width: 80, height: 20 }} />
            )}
            <Text style={styles.boldText}>{parcel.tracking_number}</Text>
          </View>
          <View>
            <Text style={styles.boldText}>Send Date</Text>
            <Text>{new Date(parcel.created_at).toLocaleDateString()}</Text>
          </View>
        </View>
        <View style={styles.trackingNumberCont}>
          <Text style={styles.trackingNumber}>{parcel.tracking_number}</Text>
        </View>

        {/* Sender Information */}
        <View style={styles.columnBorder}>
          <Text style={styles.label}>Sender:</Text>

          <View style={styles.section}>
            <View style={styles.columnHalf}>
              <Text
                style={styles.value}
              >{`${parcel.sender.first_name} ${parcel.sender.middle_name ?? ''} ${parcel.sender.last_name}`}</Text>
              <Text style={styles.value}>Phone: {parcel.sender.phone}</Text>
              <Text style={styles.value}>
                Email: {parcel.sender.email ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.columnHalf}>
              <Text
                style={styles.value}
              >{`${parcel.sender_address.addressLine}, ${parcel.sender_address.barangay.barangay_name}, ${parcel.sender_address.city.city_name}, ${parcel.sender_address.province.province_name}, ${parcel.sender_address.region.region_name} ${parcel.sender_address.postal_code}`}</Text>
              <Text style={styles.value}>
                Note: {parcel.sender_address.note ?? 'N/A'}
              </Text>
            </View>
          </View>
        </View>
        {/* Recipient Information */}
        <View style={styles.columnBorder}>
          <Text style={styles.label}>Recipient:</Text>

          <View style={styles.section}>
            <View style={styles.columnHalf}>
              <Text
                style={styles.value}
              >{`${parcel.receiver.first_name} ${parcel.receiver.middle_name ?? ''} ${parcel.receiver.last_name}`}</Text>
              <Text style={styles.value}>Phone: {parcel.receiver.phone}</Text>
              <Text style={styles.value}>
                Email: {parcel.receiver.email ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.columnHalf}>
              <Text
                style={styles.value}
              >{`${parcel.receiver_address.addressLine}, ${parcel.receiver_address.barangay.barangay_name}, ${parcel.receiver_address.city.city_name}, ${parcel.receiver_address.province.province_name}, ${parcel.receiver_address.region.region_name} ${parcel.receiver_address.postal_code}`}</Text>
              <Text style={styles.value}>
                Note: {parcel.receiver_address.note ?? 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Shipping Information */}
        <View style={styles.columnBorder}>
          <Text style={styles.label}>Shipping Info:</Text>

          <View style={styles.section}>
            <View style={styles.columnHalf}>
              <Text style={styles.value}>Goods: {parcel.item.description}</Text>
              <Text style={styles.value}>
                Valuation: {formatToPesoV2(parcel.item.value) ?? 'N/A'}
              </Text>
              <Text style={styles.value}>
                Declared Weight (Kg): {parcel.package.weight ?? 'N/A'}
              </Text>
              <Text style={styles.value}>
                Type: {parcel.delivery_type ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.columnHalf}>
              <Text style={styles.value}>
                Size (cm):{' '}
                {parcel.package.type === 'custom'
                  ? `${parcel.custom_package_size?.length} x ${parcel.custom_package_size?.width} x ${parcel.custom_package_size?.height}`
                  : findPackageType(pouchSizes, boxSizes, parcel.package.type)
                      .label}
              </Text>
              <Text style={styles.value}>
                Payment:
                {parcel.payment.type === 0
                  ? 'Regular'
                  : 'Cash on Delivery (COD)'}
              </Text>
              <Text style={styles.value}>Total: {parcel.shipping.total}</Text>
            </View>
          </View>
        </View>
        <View style={styles.footer}>
          {barcodeUrl && (
            <View style={styles.rowBar}>
              <Image src={barcodeUrl} style={{ width: '100%', height: 100 }} />
              <Text style={styles.boldText}>{parcel.tracking_number}</Text>
            </View>
          )}
          {qrCode && (
            <View style={styles.rowQr}>
              <Image src={qrCode} style={{ width: '100%', height: 100 }} />
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
};

export default Waybill;
