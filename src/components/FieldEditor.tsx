import type { FormField } from "../types/formTypes";
import {
  TextField,
  IconButton,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox as MUICheckbox,
  Button
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

type Props = {
  field: FormField;
  onUpdate: (f: Partial<FormField>) => void;
  onDelete: () => void;
};

export default function FieldEditor({ field, onUpdate, onDelete }: Props) {
  const allFields: FormField[] = useSelector((s: RootState) => s.formBuilder.fields);
  // Handle option change for select/radio/checkbox
  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...(field.options || [])];
    newOptions[index] = value;
    onUpdate({ options: newOptions });
  };

  const addOption = () => {
    onUpdate({ options: [...(field.options || []), ""] });
  };

  const removeOption = (index: number) => {
    const newOptions = [...(field.options || [])];
    newOptions.splice(index, 1);
    onUpdate({ options: newOptions });
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        margin: "0.5rem 0",
        padding: "0.5rem",
        border: "1px solid #ccc",
        borderRadius: "4px"
      }}
    >
      {/* Label */}
      <TextField
        label="Label"
        value={field.label}
        onChange={(e) => onUpdate({ label: e.target.value })}
      />

      {/* Type */}
      <Select
        value={field.type}
        onChange={(e) => onUpdate({ type: e.target.value as FormField["type"] })}
      >
        <MenuItem value="text">Text</MenuItem>
        <MenuItem value="number">Number</MenuItem>
        <MenuItem value="textarea">Textarea</MenuItem>
        <MenuItem value="email">Email</MenuItem>
        <MenuItem value="password">Password</MenuItem>
        <MenuItem value="select">Select</MenuItem>
        <MenuItem value="radio">Radio</MenuItem>
        <MenuItem value="checkbox">Checkbox</MenuItem>
        <MenuItem value="date">Date</MenuItem>
        <MenuItem value="derived">Derived</MenuItem>
      </Select>

      {/* Required toggle */}
      <FormControlLabel
        control={
          <MUICheckbox
            checked={field.validation?.required || false}
            onChange={(e) =>
              onUpdate({
                validation: { ...field.validation, required: e.target.checked }
              })
            }
          />
        }
        label="Required"
      />

      {/* Min/Max Length for text-like fields */}
      {(field.type === "text" || field.type === "textarea" || field.type === "email" || field.type === "password" || field.type === "derived") && (
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <TextField
            label="Min Length"
            type="number"
            size="small"
            value={field.validation?.minLength ?? ""}
            onChange={(e) =>
              onUpdate({
                validation: {
                  ...field.validation,
                  minLength: e.target.value === "" ? undefined : Number(e.target.value)
                }
              })
            }
          />
          <TextField
            label="Max Length"
            type="number"
            size="small"
            value={field.validation?.maxLength ?? ""}
            onChange={(e) =>
              onUpdate({
                validation: {
                  ...field.validation,
                  maxLength: e.target.value === "" ? undefined : Number(e.target.value)
                }
              })
            }
          />
        </div>
      )}

      {/* Password complexity rule */}
      {field.type === "password" && (
        <FormControlLabel
          control={
            <MUICheckbox
              checked={field.validation?.passwordRule || false}
              onChange={(e) =>
                onUpdate({
                  validation: { ...field.validation, passwordRule: e.target.checked }
                })
              }
            />
          }
          label="Enforce strong password"
        />
      )}

      {/* Default value */}
      {field.type !== "derived" && (
        <TextField
          label="Default Value"
          value={field.defaultValue || ""}
          onChange={(e) => onUpdate({ defaultValue: e.target.value })}
        />
      )}

      {/* Derived field configuration */}
      {field.type === "derived" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div>
            <strong>Parent Fields</strong>
            <Select
              multiple
              fullWidth
              value={field.derivedConfig?.parentFields || []}
              onChange={(e) =>
                onUpdate({
                  derivedConfig: {
                    parentFields: (e.target.value as string[]) || [],
                    formula: field.derivedConfig?.formula || "",
                  },
                })
              }
            >
              {allFields
                .filter((f) => f.id !== field.id)
                .map((f) => (
                  <MenuItem key={f.id} value={f.id}>
                    {f.label} ({f.type})
                  </MenuItem>
                ))}
            </Select>
            {(field.derivedConfig?.parentFields || []).length > 0 && (
              <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                Use in formula via values["&lt;fieldId&gt;"]:
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {(field.derivedConfig?.parentFields || []).map((pid) => {
                    const pf = allFields.find((af) => af.id === pid);
                    return (
                      <li key={pid}>
                        {pf?.label} — id: <code>{pid}</code>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          <TextField
            label="Formula"
            placeholder="Example: concat(values['idFirst'], ' ', values['idLast']) or ageFromDOB(values['idDob'])"
            multiline
            minRows={2}
            value={field.derivedConfig?.formula || ""}
            onChange={(e) =>
              onUpdate({
                derivedConfig: {
                  parentFields: field.derivedConfig?.parentFields || [],
                  formula: e.target.value,
                },
              })
            }
          />
        </div>
      )}

      {/* Options editor for select, radio, checkbox */}
      {(field.type === "select" ||
        field.type === "radio" ||
        field.type === "checkbox") && (
        <div>
          <strong>Options:</strong>
          {(field.options || []).map((opt, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
              <TextField
                size="small"
                value={opt}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
              />
              <IconButton
                size="small"
                onClick={() => removeOption(idx)}
                color="error"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </div>
          ))}
          <Button
            variant="outlined"
            size="small"
            style={{ marginTop: "0.5rem" }}
            onClick={addOption}
          >
            + Add Option
          </Button>
        </div>
      )}

      {/* Delete field button */}
      <IconButton onClick={onDelete} color="error" style={{ alignSelf: "flex-start" }}>
        <DeleteIcon />
      </IconButton>
    </div>
  );
}
