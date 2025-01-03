import {
  Box,
  Button,
  Checkbox,
  Divider,
  Drawer,
  Grid,
  Group,
  Text,
} from '@mantine/core';
import { useForm } from '@mantine/form';

interface Props {
  opened: boolean;
  close: () => void;
  edit?: boolean;
}

const data = [
  {
    name: 'Dashboard',
    items: {
      read: 'product.read',
    },
  },
  {
    name: 'Users Management',
    items: {
      read: 'user.read',
      create: 'user.create',
      update: 'user.update',
      delete: 'user.delete',
    },
  },
  {
    name: 'Delivery Management',
    items: {
      read: 'delivery.read',
      create: 'delivery.create',
      update: 'delivery.update',
      delete: 'delivery.delete',
      cancel: 'delivery.cancel',
    },
  },
  {
    name: 'Financial Management',
    items: {
      read: 'finance.read',
      create: 'finance.create',
      update: 'finance.update',
      delete: 'finance.delete',
    },
  },
  {
    name: 'System Configuration',
    items: {
      read: 'system.read',
      update: 'system.update',
    },
  },
];

function CreateRole({ close, opened, edit = false }: Props) {
  const form = useForm<{
    name: string;
    permissions: string[];
  }>({
    initialValues: {
      name: '',
      permissions: [],
    },
    validate: {
      name: (val) => (!val ? 'Required.' : null),
      permissions: (val) =>
        !val || val.length < 1 ? 'Select permissions.' : null,
    },
  });

  const handleCheckboxChange = (checked: boolean, value: string) => {
    form.setFieldValue(
      'permissions',
      checked
        ? [...form.values.permissions, value]
        : form.values.permissions.filter((permission) => permission !== value),
    );
  };
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.validate();
    if (form.isValid()) {
      console.log(form.values);
    }
  };
  return (
    <Drawer
      onClose={close}
      opened={opened}
      title={
        <Text size="lg" fw={500}>
          {edit ? 'Edit Role' : 'Create Role'}
        </Text>
      }
      size={'sm'}
      position="right"
      overlayProps={{ backgroundOpacity: 0.5, blur: 4 }}
    >
      <Divider />
      <form onSubmit={handleSubmit}>
        {data?.map((permission, index) => (
          <Box key={index} mb="md" mt={'md'}>
            <Text style={{ textTransform: 'capitalize' }} fw={700}>
              {permission.name}
            </Text>
            <Grid mt="sm">
              {Object.entries(permission.items).map(([key, value]: any) => (
                <Grid.Col span={6} key={value}>
                  <Checkbox
                    key={value}
                    label={key.charAt(0).toUpperCase() + key.slice(1)}
                    checked={form.values.permissions.includes(value)}
                    onChange={(event) =>
                      handleCheckboxChange(event.currentTarget.checked, value)
                    }
                  />
                </Grid.Col>
              ))}
            </Grid>
          </Box>
        ))}
        <Divider mt={'md'} />
        <Group grow gap={10} mt={'lg'}>
          <Button variant="outline" color="defaultBlue.9">
            Cancel
          </Button>
          <Button color="blue" type="submit">
            Save
          </Button>
        </Group>
      </form>
    </Drawer>
  );
}

export default CreateRole;
