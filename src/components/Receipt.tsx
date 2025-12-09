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

// Define A6 landscape size in points (148mm x 105mm)
const A6_LANDSCAPE_WIDTH = 148 * 2.83465; // 419.5282 points
const A6_LANDSCAPE_HEIGHT = 105 * 2.83465 * 0.7; // 208.346775 points (reduced by 30%)

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    padding: 10,
    fontFamily: 'Helvetica',
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid #000',
    paddingBottom: 8,
  },
  logo: {
    width: 60,
    height: 30,
  },
  leftSection: {
    width: '30%',
  },
  rightSection: {
    width: '70%',
  },
  textSmall: {
    fontSize: 12,
  },
  textMd: {
    fontSize: 12,
    fontWeight: 600,
  },
  column: {
    flexDirection: 'column',
    gap: 10,
  },
  row: { flexDirection: 'row', gap: 15 },
  rowMain: { flexDirection: 'row' },
  qrCont: {
    borderRight: '1px solid #000',
    paddingTop: 5,
    paddingRight: 5,
  },
  paddingSmall: {
    padding: 5,
  },
});

interface OfficialReceiptProps {
  receiptData: {
    receiptNumber: string;
    date: string;
    customerName: string;
    customerAddress: string;
    customerTIN: string;
    trackingNumber: string;
    waybillNumber: string;
    item: any;
    subtotal: number;
    tax: number;
    total: number;
    receiverName: string;
    receiverContactNumber: string;
    receiverAddress: string;
    qrCodeUrl: string;
    package: any;
  };
}

const OfficialReceipt: React.FC<OfficialReceiptProps> = ({ receiptData }) => {
  const formatCurrency = (amount: number) => {
    return `PHP ${amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
  };

  return (
    <Document>
      <Page
        size={[A6_LANDSCAPE_WIDTH, A6_LANDSCAPE_HEIGHT]}
        style={styles.page}
      >
        <View style={styles.header}>
          <View style={styles.leftSection}>
            <Image src={PCEXLOGO} style={styles.logo} />
          </View>
          <View style={styles.rightSection}>
            <View style={styles.column}>
              <Text style={styles.textMd}>{receiptData.receiptNumber}</Text>
              <View style={styles.row}>
                <Text style={styles.textSmall}>{receiptData.date}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={styles.rowMain}>
          <View style={[styles.leftSection, styles.qrCont]}>
            <Image
              src={receiptData.qrCodeUrl}
              style={{ width: '100%', height: 'auto' }}
            />
          </View>
          <View style={[styles.rightSection]}>
            <View
              style={[
                styles.paddingSmall,
                {
                  width: '100%',
                  flexDirection: 'column',
                  borderBottom: '1px solid #000',
                  gap: 5,
                },
              ]}
            >
              <View style={styles.row}>
                <Text style={styles.textSmall}>
                  To: {receiptData.receiverName}
                </Text>
                <Text style={styles.textMd}>
                  To: {receiptData.receiverContactNumber}
                </Text>
              </View>
              <Text style={styles.textSmall}>
                {receiptData.receiverAddress}
              </Text>
            </View>
            <View
              style={[
                styles.paddingSmall,
                {
                  width: '100%',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 10,
                },
              ]}
            >
              <View style={{ flexDirection: 'column', gap: 5 }}>
                <Text style={styles.textSmall}>
                  Weight: {receiptData.package.weight || 0}
                </Text>
                <Text style={styles.textSmall}>
                  Goods: {receiptData.item.description || ''}
                </Text>
                <Text style={styles.textSmall}>
                  Total: {formatCurrency(receiptData.total) || ''}
                </Text>
              </View>
              <View style={{ flexDirection: 'column', gap: 5 }}>
                <Text style={styles.textSmall}>Payment: CASH</Text>
                <Text style={styles.textSmall}>COD:</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default OfficialReceipt;
