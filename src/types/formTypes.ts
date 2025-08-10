export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "email"
  | "password"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "derived";

export type FieldValidation = {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  email?: boolean;
  passwordRule?: boolean;
};

export type DerivedConfig = {
  parentFields: string[];
  formula: string;
};

export type FormField = {
  id: string;
  label: string;
  type: FieldType;
  defaultValue?: any;
  options?: string[];
  validation?: FieldValidation;
  derivedConfig?: DerivedConfig;
};
