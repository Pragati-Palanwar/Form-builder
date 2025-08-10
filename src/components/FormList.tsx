import { List, ListItemButton, ListItemText } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { reorderFields } from "../store/slices/formBuilderSlice";

export default function FormList() {
  const forms = JSON.parse(localStorage.getItem("forms") || "[]");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const openForm = (schema: any) => {
    dispatch(reorderFields(schema));
    navigate("/preview");
  };

  return (
    <List>
      {forms.map((form: any, idx: number) => (
        <ListItemButton key={idx} onClick={() => openForm(form.schema)}>
          <ListItemText primary={form.name} secondary={new Date(form.createdAt).toLocaleString()} />
        </ListItemButton>
      ))}
    </List>
  );
}
