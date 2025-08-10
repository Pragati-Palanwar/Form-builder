import type { FormField } from "../types/formTypes";
import {
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Button,
  FormGroup,
  FormHelperText,
} from "@mui/material";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import { useEffect, useMemo, useState } from "react";

export default function FormRenderer({ fields }: { fields: FormField[] }) {
  const [values, setValues] = useState<any>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  // initialize defaults when fields change (id + defaultValue only)
  useMemo(() => {
    const next: Record<string, any> = {};
    for (const f of fields) {
      if (values[f.id] === undefined) {
        if (f.type === "checkbox") {
          if (Array.isArray(f.options) && f.options.length > 0) {
            next[f.id] = Array.isArray(f.defaultValue) ? f.defaultValue : [];
          } else {
            next[f.id] = Boolean(f.defaultValue);
          }
        } else {
          next[f.id] = f.defaultValue ?? "";
        }
      } else {
        next[f.id] = values[f.id];
      }
    }
    if (Object.keys(next).length) setValues(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields]);

  // helpers available inside derived formulas
  const helpers = {
    concat: (...args: any[]) => args.map((v) => (v == null ? "" : String(v))).join(""),
    upper: (s: any) => String(s ?? "").toUpperCase(),
    lower: (s: any) => String(s ?? "").toLowerCase(),
    sum: (...ns: any[]) => ns.reduce((a, b) => a + Number(b || 0), 0),
    join: (arr: any[], sep = ", ") => (Array.isArray(arr) ? arr.join(sep) : ""),
    today: () => new Date().toISOString().slice(0, 10), // YYYY-MM-DD
    now: () => new Date().toISOString(),
    ageFromDOB: (dob: string) => {
      if (!dob) return "";
      const d = new Date(dob);
      if (isNaN(d.getTime())) return "";
      const today = new Date();
      let age = today.getFullYear() - d.getFullYear();
      const m = today.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
      return age;
    },
  } as const;

  // evaluate formula safely with only helpers and values in scope
  const evaluateFormula = (formula: string, ctxValues: Record<string, any>) => {
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function("helpers", "values", `return (${formula});`);
      return fn(helpers, ctxValues);
    } catch (e) {
      return ""; // on error, fallback empty
    }
  };

  // recompute derived values when inputs or fields change
  useEffect(() => {
    const derivedFields = fields.filter((f) => f.type === "derived" && f.derivedConfig?.formula);
    if (derivedFields.length === 0) return;

    const ctxValues = values; // current values state
    const updates: Record<string, any> = {};
    for (const f of derivedFields) {
      const nextVal = evaluateFormula(f.derivedConfig!.formula, ctxValues);
      if (values[f.id] !== nextVal) {
        updates[f.id] = nextVal ?? "";
      }
    }
    if (Object.keys(updates).length > 0) {
      setValues((prev: any) => ({ ...prev, ...updates }));
    }
    // Only re-run when source values or field definitions change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, fields]);

  const handleChange = (id: string, value: any) => {
    setValues((prev: any) => ({ ...prev, [id]: value }));
  };

  const isEmpty = (v: any) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

  const validateField = (field: FormField, value: any): string | null => {
    // Required check
    if (field.validation?.required) {
      if (field.type === "checkbox") {
        if (Array.isArray(field.options) && field.options.length > 0) {
          if (!Array.isArray(value) || value.length === 0) return `${field.label} is required.`;
        } else {
          if (!value) return `${field.label} is required.`;
        }
      } else if (isEmpty(value)) {
        return `${field.label} is required.`;
      }
    }

    // Length checks (for string-like values)
    if (typeof value === "string" && !isEmpty(value)) {
      if (typeof field.validation?.minLength === "number" && value.length < field.validation.minLength) {
        return `${field.label} must be at least ${field.validation.minLength} characters.`;
      }
      if (typeof field.validation?.maxLength === "number" && value.length > field.validation.maxLength) {
        return `${field.label} must be at most ${field.validation.maxLength} characters.`;
      }
    }

    // Type-specific checks
    if (!isEmpty(value)) {
      switch (field.type) {
        case "email": {
          const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRe.test(String(value))) return "Enter a valid email (e.g., test@example.com).";
          break;
        }
        case "number": {
          if (Number.isNaN(Number(value))) return "Enter a valid number.";
          break;
        }
        case "date": {
          const isoDate = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD
          if (!isoDate.test(String(value))) return "Enter date as YYYY-MM-DD.";
          const t = Date.parse(String(value));
          if (Number.isNaN(t)) return "Enter a valid date.";
          break;
        }
        case "password": {
          if (field.validation?.passwordRule) {
            // At least 8 chars, 1 upper, 1 lower, 1 digit, 1 special
            const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
            if (!strong.test(String(value))) {
              return "Password must be 8+ chars with upper, lower, number, and special character.";
            }
          }
          break;
        }
        case "derived": {
          // If provided, also allow length rules to apply (handled above). No extra type rule here.
          break;
        }
        default:
          break;
      }
    }

    return null;
  };

  const validateAll = (): boolean => {
    const nextErrors: Record<string, string | null> = {};
    for (const f of fields) {
      nextErrors[f.id] = validateField(f, values[f.id]);
    }
    setErrors(nextErrors);
    return Object.values(nextErrors).every((e) => !e);
  };

  const handleBlur = (field: FormField) => {
    const err = validateField(field, values[field.id]);
    setErrors((prev) => ({ ...prev, [field.id]: err }));
  };

  const toggleCheckboxOption = (field: FormField, option: string) => {
    const current: string[] = Array.isArray(values[field.id]) ? values[field.id] : [];
    const exists = current.includes(option);
    const next = exists ? current.filter((o) => o !== option) : [...current, option];
    handleChange(field.id, next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = validateAll();
    if (!ok) {
      alert("Please fix validation errors.");
      return;
    }
    console.log("Submitted Values:", values);
    alert("Form submitted! Check console for values.");
  };

  return (
    <form
      style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      onSubmit={handleSubmit}
    >
      {fields.map((field) => {
        switch (field.type) {
          case "text":
          case "number":
          case "date":
          case "email":
          case "password":
            return (
              <TextField
                key={field.id}
                label={field.label}
                type={field.type}
                value={values[field.id] || ""}
                onChange={(e) => handleChange(field.id, e.target.value)}
                required={field.validation?.required || false}
                error={Boolean(errors[field.id])}
                helperText={errors[field.id] || ""}
                onBlur={() => handleBlur(field)}
              />
            );
          case "derived":
            return (
              <TextField
                key={field.id}
                label={field.label}
                value={values[field.id] || ""}
                InputProps={{ readOnly: true }}
                required={field.validation?.required || false}
                error={Boolean(errors[field.id])}
                helperText={errors[field.id] || ""}
                onBlur={() => handleBlur(field)}
              />
            );
          case "textarea":
            return (
              <TextField
                key={field.id}
                label={field.label}
                multiline
                rows={3}
                value={values[field.id] || ""}
                onChange={(e) => handleChange(field.id, e.target.value)}
                required={field.validation?.required || false}
                error={Boolean(errors[field.id])}
                helperText={errors[field.id] || ""}
                onBlur={() => handleBlur(field)}
              />
            );
          case "select":
            return (
              <TextField
                key={field.id}
                select
                label={field.label}
                value={values[field.id] || ""}
                onChange={(e) => handleChange(field.id, e.target.value)}
                required={field.validation?.required || false}
                error={Boolean(errors[field.id])}
                helperText={errors[field.id] || ""}
                onBlur={() => handleBlur(field)}
              >
                {field.options?.map((opt, idx) => (
                  <MenuItem key={idx} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>
            );
          case "radio":
            return (
              <FormControl key={field.id} error={Boolean(errors[field.id])}>
                <FormLabel>{field.label}</FormLabel>
                <RadioGroup
                  value={values[field.id] || ""}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  onBlur={() => handleBlur(field)}
                >
                  {field.options?.map((opt, idx) => (
                    <FormControlLabel key={idx} value={opt} control={<Radio />} label={opt} />
                  ))}
                </RadioGroup>
                {errors[field.id] && <FormHelperText>{errors[field.id]}</FormHelperText>}
              </FormControl>
            );
          case "checkbox":
            return (
              <div key={field.id}>
                {Array.isArray(field.options) && field.options.length > 0 ? (
                  <div>
                    <div style={{ fontWeight: 500 }}>{field.label}</div>
                    <FormGroup>
                      {field.options.map((opt, idx) => (
                        <FormControlLabel
                          key={idx}
                          control={
                            <Checkbox
                              checked={(values[field.id] || []).includes(opt)}
                              onChange={() => toggleCheckboxOption(field, opt)}
                              onBlur={() => handleBlur(field)}
                            />
                          }
                          label={opt}
                        />
                      ))}
                    </FormGroup>
                    {errors[field.id] && (
                      <FormHelperText error>{errors[field.id]}</FormHelperText>
                    )}
                  </div>
                ) : (
                  <>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={values[field.id] || false}
                          onChange={(e) => handleChange(field.id, e.target.checked)}
                          onBlur={() => handleBlur(field)}
                        />
                      }
                      label={field.label}
                    />
                    {errors[field.id] && (
                      <FormHelperText error>{errors[field.id]}</FormHelperText>
                    )}
                  </>
                )}
              </div>
            );
          default:
            return null;
        }
      })}

      <Button type="submit" variant="contained" color="primary">
        Submit
      </Button>
    </form>
  );
}
