import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { atomParameters, playgroundParameters } from "../../storybook/parameters";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./index";

const meta: Meta<typeof Dialog> = {
  title: "Platform/Components/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof Dialog>;

export const Playground: Story = {
  parameters: {
    ...playgroundParameters,
    docs: {
      description: {
        story:
          "Bottom sheet on narrow viewports; centered modal from 640px up. Renders in a portal above dropdowns.",
      },
    },
  },
  render: function DialogStory() {
    const [open, setOpen] = useState(false);

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="contained">Add account</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <div className="pf-dialog__headline">
              <DialogTitle>New account</DialogTitle>
              <DialogDescription variant="hint" hintLabel="Why add an account">
                Create an account to track balances and transactions.
              </DialogDescription>
            </div>
          </DialogHeader>
          <DialogBody>
            <Input label="Name" placeholder="Everyday checking" fullWidth />
          </DialogBody>
          <DialogFooter>
            <Button variant="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="contained" onClick={() => setOpen(false)}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
};
