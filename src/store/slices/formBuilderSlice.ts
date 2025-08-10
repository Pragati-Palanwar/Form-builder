import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { v4 as uuid } from "uuid";
import type { FormField } from "../../types/formTypes";

type FormBuilderState = {
  fields: FormField[];
};

const initialState: FormBuilderState = {
  fields: [],
};

const formBuilderSlice = createSlice({
  name: "formBuilder",
  initialState,
  reducers: {
    addField(state, action: PayloadAction<Partial<FormField>>) {
      state.fields.push({
        id: uuid(),
        label: "Untitled Field",
        type: "text",
        ...action.payload,
      } as FormField);
    },
    updateField(state, action: PayloadAction<{ id: string; field: Partial<FormField> }>) {
      const field = state.fields.find(f => f.id === action.payload.id);
      if (field) Object.assign(field, action.payload.field);
    },
    deleteField(state, action: PayloadAction<string>) {
      state.fields = state.fields.filter(f => f.id !== action.payload);
    },
    reorderFields(state, action: PayloadAction<FormField[]>) {
      state.fields = action.payload;
    },
    resetForm(state) {
      state.fields = [];
    },
  },
});

export const { addField, updateField, deleteField, reorderFields, resetForm } = formBuilderSlice.actions;
export default formBuilderSlice.reducer;
