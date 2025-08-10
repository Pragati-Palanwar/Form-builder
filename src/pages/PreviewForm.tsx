import { useSelector } from "react-redux";
import type { RootState } from "../store";
import { Container, Typography } from "@mui/material";
import FormRenderer from "../components/FormRenderer";

export default function PreviewForm() {
  const fields = useSelector((state: RootState) => state.formBuilder.fields);

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Preview Form
      </Typography>
      <FormRenderer fields={fields} />
    </Container>
  );
}
