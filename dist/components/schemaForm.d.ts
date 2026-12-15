import type { FormValidationResult, FormValidatorOptions } from './formValidator';

export interface SchemaFormField {
  type?: string;
  name?: string;
  title?: string;
  label?: string;
  help?: string;
  span?: number;
  value?: unknown;
  defaultValue?: unknown;
  required?: boolean;
  disabled?: boolean;
  multiple?: boolean;
  /** Mount an already imported Select, NumberInput or DateTimePicker when available. */
  enhance?: boolean;
  placeholder?: string;
  switchText?: string;
  minLength?: number;
  maxLength?: number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  pattern?: string;
  options?: (string | number | { value: string | number; label?: string })[];
}

export interface SchemaFormOptions {
  schema?: SchemaFormField[];
  values?: Record<string, unknown>;
  validator?: FormValidatorOptions | null;
  submitText?: string;
  classes?: Record<string, string>;
}

export interface SchemaFormState {
  id: string;
  values: Record<string, unknown>;
  schemaSize: number;
}

export interface SchemaFormHandle {
  readonly id: string;
  setValue(name: string, value: unknown): SchemaFormState;
  setValues(values: Record<string, unknown>): SchemaFormState;
  getValue(name: string): unknown;
  values(): Record<string, unknown>;
  validate(): Promise<FormValidationResult | { valid: true; values: Record<string, unknown> }>;
  reset(values?: Record<string, unknown>): SchemaFormState;
  patchSchema(schema: SchemaFormField[]): SchemaFormState;
  state(): SchemaFormState;
  destroy(): boolean;
}

export interface SchemaFormApi {
  mount(target: string | Element, options?: SchemaFormOptions): SchemaFormHandle | null;
  destroy(target: string | Element): boolean;
}
