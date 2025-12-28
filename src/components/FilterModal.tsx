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
  type: 'select' | 'switch' | 'number' | 'date' | 'dateRange' | 'datePreset';
  options?: { value: string; label: string }[];
  // For number type: 'min' | 'max' | 'range' - determines if it's a single value or range
  numberType?: 'min' | 'max' | 'range';
  // For dateRange type: specify the field names for from/to
  dateFromField?: string;
  dateToField?: string;
  // For datePreset type: specify the field names for custom date range
  dateStartField?: string;
  dateEndField?: string;
  // If true, the parameter will be used as a direct query param (not filter.*)
  directParam?: boolean;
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
          if (field.directParam) {
            // Direct params (e.g., total_profit_min, total_profit_max) - no filter. prefix, no operator
            if (
              minValue !== undefined &&
              minValue !== null &&
              minValue !== ''
            ) {
              filters[`${field.name}_min`] = minValue;
            }
            if (
              maxValue !== undefined &&
              maxValue !== null &&
              maxValue !== ''
            ) {
              filters[`${field.name}_max`] = maxValue;
            }
          } else {
            // Filter params with filter. prefix and operators
            if (
              minValue !== undefined &&
              minValue !== null &&
              minValue !== ''
            ) {
              filters[`filter.${field.name}_min`] = `$gte:${minValue}`;
            }
            if (
              maxValue !== undefined &&
              maxValue !== null &&
              maxValue !== ''
            ) {
              filters[`filter.${field.name}_max`] = `$lte:${maxValue}`;
            }
          }
        }
      } else if (field.type === 'date') {
        const value = values[field.name];
        if (value) {
          // Format date as YYYY-MM-DD string (value is already a string from form)
          filters[`filter.${field.name}`] = `$eq:${value}`;
        }
      } else if (field.type === 'dateRange') {
        const fromField = field.dateFromField || `${field.name}_from`;
        const toField = field.dateToField || `${field.name}_to`;
        const fromValue = values[fromField];
        const toValue = values[toField];

        if (fromValue) {
          // Value is already a YYYY-MM-DD string from form
          filters[`filter.${field.name}_from`] = `$gte:${fromValue}`;
        }
        if (toValue) {
          // Value is already a YYYY-MM-DD string from form
          filters[`filter.${field.name}_to`] = `$lte:${toValue}`;
        }
      } else if (field.type === 'datePreset') {
        const presetValue = values[field.name];
        if (
          presetValue !== undefined &&
          presetValue !== null &&
          presetValue !== ''
        ) {
          filters[field.name] = presetValue;

          // If custom is selected, include date_start and date_end
          if (presetValue === 'custom') {
            const startField = field.dateStartField || 'date_start';
            const endField = field.dateEndField || 'date_end';
            const startValue = values[startField];
            const endValue = values[endField];

            if (startValue) {
              // Value is already a YYYY-MM-DD string from form
              filters[startField] = startValue;
            }
            if (endValue) {
              // Value is already a YYYY-MM-DD string from form
              filters[endField] = endValue;
            }
          }
        }
      }
    });

    onApply(filters);
    onClose();
  };

  // Helper function to format Date object to YYYY-MM-DD string in local timezone
  const formatLocalDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Helper function to parse date string (YYYY-MM-DD) to local Date object
  const parseLocalDate = (
    dateValue: string | Date | null | undefined,
  ): Date | null => {
    if (!dateValue) return null;
    // If it's already a Date object, return it
    if (dateValue instanceof Date) return dateValue;
    // Parse YYYY-MM-DD format and create local date
    const dateString = String(dateValue);
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
    return new Date(dateString);
  };

  const handleClear = () => {
    // Clear all form fields
    const emptyValues: Record<string, any> = {};
    fields.forEach((field) => {
      if (field.type === 'switch') {
        emptyValues[field.name] = false;
      } else if (field.type === 'number' && field.numberType === 'range') {
        emptyValues[`${field.name}_min`] = null;
        emptyValues[`${field.name}_max`] = null;
      } else if (field.type === 'dateRange') {
        const fromField = field.dateFromField || `${field.name}_from`;
        const toField = field.dateToField || `${field.name}_to`;
        emptyValues[fromField] = null;
        emptyValues[toField] = null;
      } else if (field.type === 'datePreset') {
        emptyValues[field.name] = null;
        const startField = field.dateStartField || 'date_start';
        const endField = field.dateEndField || 'date_end';
        emptyValues[startField] = null;
        emptyValues[endField] = null;
      } else {
        emptyValues[field.name] = null;
      }
    });
    form.setValues(emptyValues);
    // Apply empty filters
    onApply({});
    onClose();
  };

  return (
    <Modal opened={opened} onClose={handleClear} title={title} size="md">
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
                      <Group align="flex-start" w={'100%'}>
                        <NumberInput
                          flex={1}
                          label={`${field.label} (Min)`}
                          placeholder={`Enter minimum ${field.label}`}
                          min={0}
                          {...form.getInputProps(`${field.name}_min`)}
                        />
                        <NumberInput
                          flex={1}
                          label={`${field.label} (Max)`}
                          placeholder={`Enter maximum ${field.label}`}
                          min={0}
                          {...form.getInputProps(`${field.name}_max`)}
                        />
                      </Group>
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
                      ? parseLocalDate(form.values[field.name])
                      : null
                  }
                  onChange={(value) =>
                    form.setFieldValue(
                      field.name,
                      value ? formatLocalDate(value) : null,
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
                        ? parseLocalDate(
                            form.values[
                              field.dateFromField || `${field.name}_from`
                            ],
                          )
                        : null
                    }
                    onChange={(value) =>
                      form.setFieldValue(
                        field.dateFromField || `${field.name}_from`,
                        value ? formatLocalDate(value) : null,
                      )
                    }
                    clearable
                  />
                  <DatePickerInput
                    label={`${field.label} (To)`}
                    placeholder="Pick end date"
                    value={
                      form.values[field.dateToField || `${field.name}_to`]
                        ? parseLocalDate(
                            form.values[
                              field.dateToField || `${field.name}_to`
                            ],
                          )
                        : null
                    }
                    onChange={(value) =>
                      form.setFieldValue(
                        field.dateToField || `${field.name}_to`,
                        value ? formatLocalDate(value) : null,
                      )
                    }
                    clearable
                    mt="md"
                  />
                </>
              )}
              {field.type === 'datePreset' && (
                <>
                  <Select
                    label={field.label}
                    placeholder={`Select ${field.label}`}
                    data={field.options || []}
                    clearable
                    {...form.getInputProps(field.name)}
                    onChange={(value) => {
                      form.setFieldValue(field.name, value || '');
                      // Clear date fields when preset changes from custom
                      if (value !== 'custom') {
                        const startField = field.dateStartField || 'date_start';
                        const endField = field.dateEndField || 'date_end';
                        form.setFieldValue(startField, null);
                        form.setFieldValue(endField, null);
                      }
                    }}
                  />
                  {form.values[field.name] === 'custom' && (
                    <>
                      <Group align="flex-start" w={'100%'}>
                        <DatePickerInput
                          flex={1}
                          label={`${field.label} (Start Date)`}
                          placeholder="Pick start date"
                          value={
                            form.values[field.dateStartField || 'date_start']
                              ? parseLocalDate(
                                  form.values[
                                    field.dateStartField || 'date_start'
                                  ],
                                )
                              : null
                          }
                          onChange={(value) =>
                            form.setFieldValue(
                              field.dateStartField || 'date_start',
                              value ? formatLocalDate(value) : null,
                            )
                          }
                          clearable
                          mt="md"
                        />
                        <DatePickerInput
                          flex={1}
                          label={`${field.label} (End Date)`}
                          placeholder="Pick end date"
                          value={
                            form.values[field.dateEndField || 'date_end']
                              ? parseLocalDate(
                                  form.values[field.dateEndField || 'date_end'],
                                )
                              : null
                          }
                          onChange={(value) =>
                            form.setFieldValue(
                              field.dateEndField || 'date_end',
                              value ? formatLocalDate(value) : null,
                            )
                          }
                          clearable
                          mt="md"
                        />
                      </Group>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </Stack>

        <Group justify="flex-end" mt="xl">
          <Button variant="light" onClick={handleClear}>
            Clear
          </Button>
          <BlueButton type="submit">Apply</BlueButton>
        </Group>
      </form>
    </Modal>
  );
}
