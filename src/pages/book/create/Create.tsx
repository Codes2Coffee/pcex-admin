import {
  Button,
  Center,
  Divider,
  Drawer,
  Group,
  Loader,
  Stack,
  Stepper,
  Text,
} from '@mantine/core';
import { IconPackage, IconUserDown, IconUserShare } from '@tabler/icons-react';
import { useState } from 'react';
import Sender from './Sender';
import Receiver from './Receiver';
import Package from './Package';
import Preview from './Preview';
import { PackageForm, ReceiverForm, SenderForm } from '@/types/values';
import { DynamicModal } from '@/components/DynamicModal';
import { useDisclosure } from '@mantine/hooks';
// import { useAuth } from '@/components/AuthProvider';
import {
  formValidator,
  validateFormData,
} from '@/utils/validators/parcel_validator';
import { useGet, usePatch, usePost } from '@/hooks/react-query/react-query';
import { errorNotification } from '@/helpers/notification';
import { QueryObserverResult, RefetchOptions } from '@tanstack/react-query';

interface Props {
  opened: boolean;
  close: () => void;
  edit?: string;
  refetch: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<any, Error>>;
}

interface FormData {
  step1: SenderForm;
  step2: ReceiverForm;
  step3: PackageForm;
}

interface Address {
  region: string;
  province: string;
  city: string;
  barangay: string;
}

export interface SelectedAddress {
  sender: Address;
  receiver: Address;
}

function CreateBooking({ close, opened, edit, refetch }: Props) {
  const [activeStep, setActiveStep] = useState(0);
  const [senderEdit, setSenderEdit] = useState(false);
  const [receiverEdit, setReceiverEdit] = useState(false);
  const [modalOpened, { open: modalOpen, close: modalClose }] =
    useDisclosure(false);
  // const { currentUser } = useAuth();

  const { mutate, isPending } = usePost('/admin/parcel');
  const { mutate: update, isPending: updatePending } = usePatch(
    `/admin/parcel/${edit}`,
  );

  const { data: parcelData, isLoading: isParcelFetching } = useGet(
    `/admin/parcel/${edit}`,
    ['getParcelDetails'],
    undefined,
    !!edit,
  );

  console.log('parcel details: ', parcelData);

  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress>({
    sender: {
      region: '',
      province: '',
      city: '',
      barangay: '',
    },
    receiver: {
      region: '',
      province: '',
      city: '',
      barangay: '',
    },
  });

  const [formData, setFormData] = useState<FormData>({
    step1: {
      sender: {
        first_name: '',
        email: '',
        last_name: '',
        middle_name: '',
        phone: '',
      },
      sender_address: {
        addressLine: '',
        barangay: '',
        city: '',
        postal_code: '',
        province: '',
        region: '',
      },
      origin_hub: '',
    }, // Step 1 data
    step2: {
      receiver: {
        first_name: '',
        email: '',
        last_name: '',
        middle_name: '',
        phone: '',
      },
      receiver_address: {
        addressLine: '',
        barangay: '',
        city: '',
        postal_code: '',
        province: '',
        region: '',
        note: '',
      },
      destination_hub: '',
    }, // Step 2 data
    step3: {
      custom_package_size: {
        height: '',
        length: '',
        width: '',
      },
      delivery_type: 'regular',
      // destinationHub: '',
      item: {
        description: '',
        value: '',
      },
      // nextHub: '',
      // originHub: '',
      package: {
        type: 'pouch_sm',
        weight: '',
      },
      payment: {
        type: '',
        amount: '',
        who_pays: 'sender',
      },
      with_insurance: false,
      fulfillment_method: 'pickup',
    }, // Step 3 data
  });

  console.log(formData);
  const resetForm = () => {
    setActiveStep(0);
    setFormData({
      step1: {
        sender: {
          first_name: '',
          email: '',
          last_name: '',
          middle_name: '',
          phone: '',
        },
        sender_address: {
          addressLine: '',
          barangay: '',
          city: '',
          postal_code: '',
          province: '',
          region: '',
        },
        origin_hub: '',
      },
      step2: {
        receiver: {
          first_name: '',
          email: '',
          last_name: '',
          middle_name: '',
          phone: '',
        },
        receiver_address: {
          addressLine: '',
          barangay: '',
          city: '',
          postal_code: '',
          province: '',
          region: '',
          note: '',
        },
        destination_hub: '',
      },
      step3: {
        custom_package_size: {
          height: '',
          length: '',
          width: '',
        },
        delivery_type: 'regular',
        // destinationHub: '',
        item: {
          description: '',
          value: '',
        },
        // nextHub: '',
        // originHub: '',
        package: {
          type: 'pouch_sm',
          weight: '',
        },
        payment: {
          amount: '',
          type: '',
          who_pays: 'sender',
        },
        with_insurance: false,
        fulfillment_method: 'pickup',
      },
    });
  };

  const nextStep = () =>
    setActiveStep((current) => (current < 3 ? current + 1 : current));
  const prevStep = () =>
    setActiveStep((current) => (current > 0 ? current - 1 : current));

  const updateFormData = (step: string, data: object) => {
    setFormData((prev) => ({ ...prev, [step]: data }));
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <Sender
            data={formData.step1}
            onSubmit={(data: any) => handleStepSubmit(1, data)}
            setSelectedAddress={setSelectedAddress}
            senderEdit={senderEdit}
            setSenderEdit={setSenderEdit}
            edit={edit}
            parcelData={Array.isArray(parcelData) ? parcelData[0] : parcelData}
          />
        );
      case 1:
        return (
          <Receiver
            data={formData.step2}
            onSubmit={(data: any) => handleStepSubmit(2, data)}
            setSelectedAddress={setSelectedAddress}
            receiverEdit={receiverEdit}
            setReceiverEdit={setReceiverEdit}
            edit={edit}
            parcelData={Array.isArray(parcelData) ? parcelData[0] : parcelData}
          />
        );
      case 2:
        return (
          <Package
            data={formData.step3}
            onSubmit={(data: any) => handleStepSubmit(3, data)}
            edit={edit}
            parcelData={Array.isArray(parcelData) ? parcelData[0] : parcelData}
          />
        );
      default:
        return (
          <Preview
            data={formData}
            onEdit={(step: number) => setActiveStep(step)}
            selectedAddress={selectedAddress}
            setReceiverEdit={setReceiverEdit}
            setSenderEdit={setSenderEdit}
          />
        );
    }
  };

  const handleStepSubmit = (step: number, data: object) => {
    console.log('READ', data);
    updateFormData(`step${step}`, data);
    nextStep();
  };

  const handleSubmit = () => {
    const { hasError, errors } = validateFormData(formData, formValidator);
    console.log('errors: ', hasError, '&&', errors);
    const mergedData = {
      ...formData.step1,
      ...formData.step2,
      ...formData.step3,
    };

    const {
      custom_package_size,
      package: pkg,
      sender,
      receiver,
      destination_hub,
      origin_hub,
      item,
      payment,
      ...newData
    } = mergedData;

    const { email: receiverEmail, ...newReceiver } = receiver;
    const { email: senderEmail, ...newSender } = sender;

    const { amount, type, ...newPaymentValues }: any = payment;

    if (type === '1') {
      newPaymentValues.amount = parseFloat(amount);
    }

    newPaymentValues.type = parseInt(type);

    const updatedData = {
      ...newData,
      package: {
        ...pkg,
        weight: pkg.weight ? parseFloat(pkg.weight) : 0,
      },
      ...(pkg.type === 'custom' && {
        custom_package_size: {
          length: parseFloat(custom_package_size.length) || 0,
          width: parseFloat(custom_package_size.width) || 0,
          height: parseFloat(custom_package_size.height) || 0,
        },
      }),
      item: {
        ...item,
        value: parseFloat(item.value) || 0,
      },
      payment: {
        ...newPaymentValues,
      },
      sender: {
        ...newSender,
        ...(senderEmail ? { email: senderEmail } : {}),
      },
      receiver: {
        ...newReceiver,
        ...(receiverEmail ? { email: receiverEmail } : {}),
      },
      destination_hub: destination_hub,
      origin_hub: origin_hub,
    };
    console.log('UPDATED DATA: ', updatedData);

    if (!hasError) {
      if (edit) {
        update(updatedData, {
          onSuccess: () => {
            modalOpen();
            refetch();
          },
          onError: (err: any) => {
            const errMessage =
              err?.message || err?.message?.[0] || err?.code || '';
            errorNotification(
              `Something went wrong while updating parcel. ${errMessage}`,
            );
          },
        });
      } else {
        mutate(updatedData, {
          onSuccess: () => {
            modalOpen();
            refetch();
          },
          onError: (err: any) => {
            const errMessage =
              err?.message || err?.message?.[0] || err?.code || '';
            errorNotification(
              `Something went wrong while creating parcel. ${errMessage}`,
            );
          },
        });
      }
    } else {
      errorNotification(
        'Please double check all steps and make sure all fields are filled in.',
      );
    }
  };
  return (
    <Drawer
      onClose={() => {
        resetForm();
        close();
      }}
      opened={opened}
      title={
        <Text size="lg" fw={500}>
          {edit ? 'Edit Parcel' : 'Create Parcel'}
        </Text>
      }
      size={'lg'}
      position="right"
      overlayProps={{ backgroundOpacity: 0.5, blur: 4 }}
    >
      {isParcelFetching && edit ? (
        <Center>
          <Loader type="dots" />
        </Center>
      ) : (
        <>
          <Divider />
          <Stack py={20} px={50}>
            <Stepper
              active={activeStep}
              onStepClick={setActiveStep}
              allowNextStepsSelect={false}
              styles={(theme) => ({
                separator: {
                  backgroundColor: theme.colors.gray[4],
                },
              })}
            >
              <Stepper.Step
                icon={<IconUserShare />}
                label="Sender"
                color={
                  activeStep === 0
                    ? 'yellow'
                    : activeStep > 0
                      ? 'green'
                      : 'gray'
                }
              />
              <Stepper.Step
                icon={<IconUserDown />}
                label="Receiver"
                color={
                  activeStep === 1
                    ? 'yellow'
                    : activeStep > 1
                      ? 'green'
                      : 'gray'
                }
              />
              <Stepper.Step
                icon={<IconPackage />}
                label="Package"
                color={
                  activeStep === 2
                    ? 'yellow'
                    : activeStep > 2
                      ? 'green'
                      : 'gray'
                }
              />
            </Stepper>

            {renderStep()}
            {activeStep < 4 && (
              <Group justify="center" mt="xl">
                <Button
                  onClick={prevStep}
                  disabled={activeStep === 0}
                  variant="outline"
                >
                  Back
                </Button>
                {activeStep === 3 ? (
                  <Button
                    color="phBlue.9"
                    onClick={handleSubmit}
                    loading={isPending || updatePending}
                    disabled={isPending || updatePending}
                  >
                    Submit
                  </Button>
                ) : (
                  <Button
                    form={`step-${activeStep + 1}-form`}
                    type="submit"
                    color="phBlue.9"
                  >
                    {activeStep === 2 ? 'Preview' : 'Next'}
                  </Button>
                )}
              </Group>
            )}
          </Stack>
          <DynamicModal
            onClose={() => {
              modalClose();
              resetForm();
              close();
            }}
            opened={modalOpened}
            title={
              edit
                ? 'Booking Successfully Updated.'
                : 'Booking Successfully Created.'
            }
            type="success"
            onCancel={() => {
              modalClose();
              resetForm();
              close();
            }}
            onProceed={() => {
              resetForm();
              close();
              modalClose();
            }}
            proceedLabel="View Waybill"
          />
        </>
      )}
    </Drawer>
  );
}

export default CreateBooking;
