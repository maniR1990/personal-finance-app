type Category =
  | "Appearance"
  | "Content"
  | "State"
  | "Accessibility"
  | "Icons"
  | "Form";

export type StoryArgType = {
  control?: boolean | string | { type: string };
  options?: readonly string[];
  description?: string;
  table?: { category?: string; disable?: boolean };
  action?: string;
  mapping?: Record<string, unknown>;
};

function withCategory(arg: StoryArgType, category: Category): StoryArgType {
  return {
    ...arg,
    table: { ...arg.table, category },
  };
}

export function selectArg<T extends string>(
  options: readonly T[],
  description?: string,
  category: Category = "Appearance",
): StoryArgType {
  return withCategory(
    {
      control: "select",
      options: [...options],
      description,
    },
    category,
  );
}

export function radioArg<T extends string>(
  options: readonly T[],
  description?: string,
  category: Category = "Appearance",
): StoryArgType {
  return withCategory(
    {
      control: "radio",
      options: [...options],
      description,
    },
    category,
  );
}

export function booleanArg(
  description?: string,
  category: Category = "State",
): StoryArgType {
  return withCategory({ control: "boolean", description }, category);
}

export function textArg(
  description?: string,
  category: Category = "Content",
): StoryArgType {
  return withCategory({ control: "text", description }, category);
}

export const hiddenControl: StoryArgType = { control: false };

export const formFieldArgTypes = {
  label: textArg("Visible label linked with htmlFor", "Content"),
  helperText: textArg("Hint below the field when not in error", "Content"),
  error: booleanArg("Error styling and aria-invalid", "State"),
  errorMessage: textArg("Shown when error is true", "State"),
  disabled: booleanArg(undefined, "State"),
  fullWidth: booleanArg("Stretch to container width", "Appearance"),
  id: withCategory(hiddenControl, "Accessibility"),
  name: textArg("Form field name", "Accessibility"),
};
