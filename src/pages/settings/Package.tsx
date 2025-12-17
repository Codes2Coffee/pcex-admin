import BlueButton from '@/components/BlueButton';
import Can from '@/components/Can';
import { PermissionAdminModules } from '@/constants/permissions';
import { errorNotification, successNotification } from '@/helpers/notification';
import { usePost } from '@/hooks/react-query/react-query';
import { usePermissions } from '@/hooks/usePermission';
import { Flex, Grid, Group, NumberInput, Paper, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect } from 'react';

interface Props {
  settingsData: any;
}

function Package({ settingsData }: Props) {
  const { hasPermission } = usePermissions();
  const { mutate, isPending } = usePost('/admin/settings/package-size');
  const initialPackageSizes = {
    pouch_sm: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    pouch_md: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    pouch_lg: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    pouch_xl: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    box_sm: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    box_md: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    box_lg: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
    box_xl: { length: 0, width: 0, height: 0, price: 0, max_price: 0 },
  };

  const form = useForm({
    initialValues: initialPackageSizes,
  });

  useEffect(() => {
    if (settingsData) {
      form.setValues({
        box_lg: {
          length:
            settingsData?.box_lg?.length ?? initialPackageSizes.box_lg.length,
          width:
            settingsData?.box_lg?.width ?? initialPackageSizes.box_lg.width,
          height:
            settingsData?.box_lg?.height ?? initialPackageSizes.box_lg.height,
          price:
            settingsData?.box_lg?.price ?? initialPackageSizes.box_lg.price,
          max_price:
            settingsData?.box_lg?.max_price ??
            initialPackageSizes.box_lg.max_price,
        },
        box_md: {
          length:
            settingsData?.box_md?.length ?? initialPackageSizes.box_md.length,
          width:
            settingsData?.box_md?.width ?? initialPackageSizes.box_md.width,
          height:
            settingsData?.box_md?.height ?? initialPackageSizes.box_md.height,
          price:
            settingsData?.box_md?.price ?? initialPackageSizes.box_md.price,
          max_price:
            settingsData?.box_md?.max_price ??
            initialPackageSizes.box_md.max_price,
        },
        box_sm: {
          length:
            settingsData?.box_sm?.length ?? initialPackageSizes.box_sm.length,
          width:
            settingsData?.box_sm?.width ?? initialPackageSizes.box_sm.width,
          height:
            settingsData?.box_sm?.height ?? initialPackageSizes.box_sm.height,
          price:
            settingsData?.box_sm?.price ?? initialPackageSizes.box_sm.price,
          max_price:
            settingsData?.box_sm?.max_price ??
            initialPackageSizes.box_sm.max_price,
        },
        box_xl: {
          length:
            settingsData?.box_xl?.length ?? initialPackageSizes.box_xl.length,
          width:
            settingsData?.box_xl?.width ?? initialPackageSizes.box_xl.width,
          height:
            settingsData?.box_xl?.height ?? initialPackageSizes.box_xl.height,
          price:
            settingsData?.box_xl?.price ?? initialPackageSizes.box_xl.price,
          max_price:
            settingsData?.box_xl?.max_price ??
            initialPackageSizes.box_xl.max_price,
        },
        pouch_lg: {
          length:
            settingsData?.pouch_lg?.length ??
            initialPackageSizes.pouch_lg.length,
          width:
            settingsData?.pouch_lg?.width ?? initialPackageSizes.pouch_lg.width,
          height:
            settingsData?.pouch_lg?.height ??
            initialPackageSizes.pouch_lg.height,
          price:
            settingsData?.pouch_lg?.price ?? initialPackageSizes.pouch_lg.price,
          max_price:
            settingsData?.pouch_lg?.max_price ??
            initialPackageSizes.pouch_lg.max_price,
        },
        pouch_md: {
          length:
            settingsData?.pouch_md?.length ??
            initialPackageSizes.pouch_md.length,
          width:
            settingsData?.pouch_md?.width ?? initialPackageSizes.pouch_md.width,
          height:
            settingsData?.pouch_md?.height ??
            initialPackageSizes.pouch_md.height,
          price:
            settingsData?.pouch_md?.price ?? initialPackageSizes.pouch_md.price,
          max_price:
            settingsData?.pouch_md?.max_price ??
            initialPackageSizes.pouch_md.max_price,
        },
        pouch_sm: {
          length:
            settingsData?.pouch_sm?.length ??
            initialPackageSizes.pouch_sm.length,
          width:
            settingsData?.pouch_sm?.width ?? initialPackageSizes.pouch_sm.width,
          height:
            settingsData?.pouch_sm?.height ??
            initialPackageSizes.pouch_sm.height,
          price:
            settingsData?.pouch_sm?.price ?? initialPackageSizes.pouch_sm.price,
          max_price:
            settingsData?.pouch_sm?.max_price ??
            initialPackageSizes.pouch_sm.max_price,
        },
        pouch_xl: {
          length:
            settingsData?.pouch_xl?.length ??
            initialPackageSizes.pouch_xl.length,
          width:
            settingsData?.pouch_xl?.width ?? initialPackageSizes.pouch_xl.width,
          height:
            settingsData?.pouch_xl?.height ??
            initialPackageSizes.pouch_xl.height,
          price:
            settingsData?.pouch_xl?.price ?? initialPackageSizes.pouch_xl.price,
          max_price:
            settingsData?.pouch_xl?.max_price ??
            initialPackageSizes.pouch_xl.max_price,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsData]);

  const handleSubmit = (values: typeof form.values) => {
    if (!hasPermission(PermissionAdminModules.settings.update_package_size)) {
      errorNotification(
        'You do not have permission to update package settings.',
      );
      return;
    }
    mutate(values, {
      onSuccess: () => {
        successNotification('Successfully updated package settings.');
      },
      onError: (err) => {
        errorNotification(
          `Something went wrong while updating package settings. ${(err as any)?.code ?? ''}`,
        );
      },
    });
  };
  return (
    <form onSubmit={form.onSubmit(handleSubmit)} style={{ width: '100%' }}>
      <Paper p={40} w={'100%'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Pouch Small
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('pouch_sm.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('pouch_sm.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('pouch_sm.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('pouch_sm.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('pouch_sm.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Pouch Medium
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('pouch_md.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('pouch_md.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('pouch_md.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('pouch_md.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('pouch_md.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Pouch Large
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('pouch_lg.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('pouch_lg.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('pouch_lg.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('pouch_lg.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('pouch_lg.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Pouch XL
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('pouch_xl.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('pouch_xl.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('pouch_xl.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('pouch_xl.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('pouch_xl.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Box Small
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('box_sm.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('box_sm.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('box_sm.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('box_sm.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('box_sm.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Box Medium
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('box_md.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('box_md.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('box_md.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('box_md.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('box_md.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Box Large
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('box_lg.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('box_lg.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('box_lg.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('box_lg.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('box_lg.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Paper p={40} w={'100%'} mt={'lg'}>
        <Flex>
          <Text size="lg" fw={'600'}>
            Box XL
          </Text>
        </Flex>
        <Grid mt={'md'}>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Length"
              {...form.getInputProps('box_xl.length')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Width"
              {...form.getInputProps('box_xl.width')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <NumberInput
              rightSection={'/cm'}
              rightSectionWidth={35}
              label="Height"
              {...form.getInputProps('box_xl.height')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Price"
              {...form.getInputProps('box_xl.price')}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Max Price"
              {...form.getInputProps('box_xl.max_price')}
              required
            />
          </Grid.Col>
        </Grid>
      </Paper>
      <Can I={PermissionAdminModules.settings.update_package_size}>
        <Group justify="center" p={50}>
          <BlueButton
            type="submit"
            size="md"
            loading={isPending}
            disabled={isPending}
          >
            Update
          </BlueButton>
        </Group>
      </Can>
    </form>
  );
}

export default Package;
