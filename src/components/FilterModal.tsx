import BlueButton from '@/components/BlueButton';
import {
  Button,
  Group,
  Modal,
  NumberInput,
  Select,
  Stack,
  Switch,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { useEffect } from 'react';

export interface FilterField {
  name: string;
  label: string;
  type: 'select' | 'switch' | 'number' | 'date' | 'dateRange';
  options?: { value: string; label: string }[];
  // For number type: 'min' | 'max' | 'range' - determines if it's a single value or range
  numberType?: 'min' | 'max' | 'range';
  // For dateRange type: specify the field names for from/to
  dateFromField?: string;
  dateToField?: string;
}

interface FilterModalProps {
  opened: boolean;
  onClose: () => void;
  onApply: (filters: Record<string, any>) => void;
  onCancel?: () => void;
  fields: FilterField[];
  initialValues?: Record<string, any>;
  title?: string;
}

export function FilterModal({
  opened,
  onClose,
  onApply,
  onCancel,
  fields,
  initialValues = {},
  title = 'Filter',
}: FilterModalProps) {
  const form = useForm({
    initialValues: initialValues,
  });

  // Update form values when initialValues change (e.g., when modal opens)
  useEffect(() => {
    if (opened) {
      form.setValues(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, initialValues]);

  const handleApply = () => {
    const values = form.values;
    // Build filter params
    const filters: Record<string, any> = {};

    fields.forEach((field) => {
      if (field.type === 'switch') {
        const value = values[field.name];
        // For switches, only include if checked (true)
        if (value === true) {
          filters[`filter.${field.name}`] = `$eq:true`;
        }
      } else if (field.type === 'select') {
        const value = values[field.name];
        // For selects, include if value is not empty
        if (value !== undefined && value !== null && value !== '') {
          filters[`filter.${field.name}`] = `$eq:${value}`;
        }
      } else if (field.type === 'number') {
        const numberType = field.numberType || 'range';
        if (numberType === 'min') {
          const value = values[field.name];
          if (value !== undefined && value !== null && value !== '') {
            filters[`filter.${field.name}`] = `$gte:${value}`;
          }
        } else if (numberType === 'max') {
          const value = values[field.name];
          if (value !== undefined && value !== null && value !== '') {
            filters[`filter.${field.name}`] = `$lte:${value}`;
          }
        } else if (numberType === 'range') {
          // For range, we need min and max fields
          const minValue = values[`${field.name}_min`];
          const maxValue = values[`${field.name}_max`];
          if (minValue !== undefined && minValue !== null && minValue !== '') {
            filters[`filter.${field.name}_min`] = `$gte:${minValue}`;
          }
          if (maxValue !== undefined && maxValue !== null && maxValue !== '') {
            filters[`filter.${field.name}_max`] = `$lte:${maxValue}`;
          }
        }
      } else if (field.type === 'date') {
        const value = values[field.name];
        if (value) {
          // Format date as ISO string or YYYY-MM-DD
          const dateStr =
            value instanceof Date ? value.toISOString().split('T')[0] : value;
          filters[`filter.${field.name}`] = `$eq:${dateStr}`;
        }
      } else if (field.type === 'dateRange') {
        const fromField = field.dateFromField || `${field.name}_from`;
        const toField = field.dateToField || `${field.name}_to`;
        const fromValue = values[fromField];
        const toValue = values[toField];

        if (fromValue) {
          const dateStr =
            fromValue instanceof Date
              ? fromValue.toISOString().split('T')[0]
              : fromValue;
          // Use a special key format for date range from
          filters[`filter.${field.name}_from`] = `$gte:${dateStr}`;
        }
        if (toValue) {
          const dateStr =
            toValue instanceof Date
              ? toValue.toISOString().split('T')[0]
              : toValue;
          // Use a special key format for date range to
          filters[`filter.${field.name}_to`] = `$lte:${dateStr}`;
        }
      }
    });

    onApply(filters);
    onClose();
  };

  const handleCancel = () => {
    form.setValues(initialValues);
    if (onCancel) {
      onCancel();
    }
    onClose();
  };

  return (
    <Modal opened={opened} onClose={handleCancel} title={title} size="md">
      <form onSubmit={form.onSubmit(handleApply)}>
        <Stack gap="md">
          {fields.map((field) => (
            <div key={field.name}>
              {field.type === 'select' && (
                <Select
                  label={field.label}
                  placeholder={`Select ${field.label}`}
                  data={field.options || []}
                  clearable
                  {...form.getInputProps(field.name)}
                />
              )}
              {field.type === 'switch' && (
                <Switch
                  label={field.label}
                  {...form.getInputProps(field.name, { type: 'checkbox' })}
                />
              )}
              {field.type === 'number' && (
                <>
                  {field.numberType === 'range' ? (
                    <>
                      <NumberInput
                        label={`${field.label} (Min)`}
                        placeholder={`Enter minimum ${field.label}`}
                        min={0}
                        {...form.getInputProps(`${field.name}_min`)}
                      />
                      <NumberInput
                        label={`${field.label} (Max)`}
                        placeholder={`Enter maximum ${field.label}`}
                        min={0}
                        mt="md"
                        {...form.getInputProps(`${field.name}_max`)}
                      />
                    </>
                  ) : (
                    <NumberInput
                      label={field.label}
                      placeholder={`Enter ${field.label}`}
                      min={0}
                      {...form.getInputProps(field.name)}
                    />
                  )}
                </>
              )}
              {field.type === 'date' && (
                <DatePickerInput
                  label={field.label}
                  placeholder={`Pick ${field.label}`}
                  value={
                    form.values[field.name]
                      ? new Date(form.values[field.name])
                      : null
                  }
                  onChange={(value) =>
                    form.setFieldValue(
                      field.name,
                      value ? value.toISOString().split('T')[0] : null,
                    )
                  }
                  clearable
                />
              )}
              {field.type === 'dateRange' && (
                <>
                  <DatePickerInput
                    label={`${field.label} (From)`}
                    placeholder="Pick start date"
                    value={
                      form.values[field.dateFromField || `${field.name}_from`]
                        ? new Date(
                            form.values[
                              field.dateFromField || `${field.name}_from`
                            ],
                          )
                        : null
                    }
                    onChange={(value) =>
                      form.setFieldValue(
                        field.dateFromField || `${field.name}_from`,
                        value ? value.toISOString().split('T')[0] : null,
                      )
                    }
                    clearable
                  />
                  <DatePickerInput
                    label={`${field.label} (To)`}
                    placeholder="Pick end date"
                    value={
                      form.values[field.dateToField || `${field.name}_to`]
                        ? new Date(
                            form.values[
                              field.dateToField || `${field.name}_to`
                            ],
                          )
                        : null
                    }
                    onChange={(value) =>
                      form.setFieldValue(
                        field.dateToField || `${field.name}_to`,
                        value ? value.toISOString().split('T')[0] : null,
                      )
                    }
                    clearable
                    mt="md"
                  />
                </>
              )}
            </div>
          ))}
        </Stack>

        <Group justify="flex-end" mt="xl">
          <Button variant="light" onClick={handleCancel}>
            Cancel
          </Button>
          <BlueButton type="submit">Apply</BlueButton>
        </Group>
      </form>
    </Modal>
  );
}
