import { Container, Typography } from "@mui/material";
import FormList from "../components/FormList";

export default function MyForms() {
  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        My Forms
      </Typography>
      <FormList />
    </Container>
  );
}
