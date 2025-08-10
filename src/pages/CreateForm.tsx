import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store";
import { addField, deleteField, updateField } from "../store/slices/formBuilderSlice";
import { Button, Container, Typography } from "@mui/material";
import FieldEditor from "../components/FieldEditor";

export default function CreateForm() {
  const dispatch = useDispatch();
  const fields = useSelector((state: RootState) => state.formBuilder.fields);

  const handleSave = () => {
    const name = prompt("Enter form name");
    if (!name) return;
    const forms = JSON.parse(localStorage.getItem("forms") || "[]");
    forms.push({ name, createdAt: new Date().toISOString(), schema: fields });
    localStorage.setItem("forms", JSON.stringify(forms));
    alert("Form saved!");
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Create Form
      </Typography>
      <Button variant="contained" onClick={() => dispatch(addField({}))}>
        Add Field
      </Button>
      {fields.map(field => (
        <FieldEditor
          key={field.id}
          field={field}
          onUpdate={(f) => dispatch(updateField({ id: field.id, field: f }))}
          onDelete={() => dispatch(deleteField(field.id))}
        />
      ))}
      <Button variant="contained" color="success" onClick={handleSave}>
        Save Form
      </Button>
    </Container>
  );
}
