import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { atomParameters } from "../../storybook/parameters";
import { PfToaster, PF_TOAST_DURATION_MS, toast } from "./index";

const meta: Meta<typeof PfToaster> = {
  title: "Platform/Components/Toaster",
  component: PfToaster,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof PfToaster>;

export const HostOnly: Story = {
  render: () => <PfToaster />,
};

export const SaveFeedback: Story = {
  render: () => (
    <>
      <PfToaster />
      <div className="pf-stack" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <Button
          variant="contained"
          onClick={() =>
            toast.success("₹500 added to Meat", {
              description: `Auto-dismiss after ${PF_TOAST_DURATION_MS / 1000}s — avoids double entry.`,
            })
          }
        >
          Log grocery (success)
        </Button>
        <Button
          variant="outlined"
          onClick={() => toast.message("Draft saved", { description: "Autosave" })}
        >
          Autosave (neutral)
        </Button>
        <Button variant="text" color="error" onClick={() => toast.error("Could not sync")}>
          Error sample
        </Button>
      </div>
    </>
  ),
};
