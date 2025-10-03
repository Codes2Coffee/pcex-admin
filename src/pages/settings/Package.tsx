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
    pouch_sm: { length: 0, width: 0, height: 0 },
    pouch_md: { length: 0, width: 0, height: 0 },
    pouch_lg: { length: 0, width: 0, height: 0 },
    pouch_xl: { length: 0, width: 0, height: 0 },
    box_sm: { length: 0, width: 0, height: 0 },
    box_md: { length: 0, width: 0, height: 0 },
    box_lg: { length: 0, width: 0, height: 0 },
    box_xl: { length: 0, width: 0, height: 0 },
  };

  const form = useForm({
    initialValues: initialPackageSizes,
  });

  useEffect(() => {
    if (settingsData) {
      form.setFieldValue(
        'box_lg',
        settingsData?.box_lg || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'box_md',
        settingsData?.box_md || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'box_sm',
        settingsData?.box_sm || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'box_xl',
        settingsData?.box_xl || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'pouch_lg',
        settingsData?.pouch_lg || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'pouch_md',
        settingsData?.pouch_md || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'pouch_sm',
        settingsData?.pouch_sm || { length: 0, width: 0, height: 0 },
      );
      form.setFieldValue(
        'pouch_xl',
        settingsData?.pouch_xl || { length: 0, width: 0, height: 0 },
      );
    }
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
