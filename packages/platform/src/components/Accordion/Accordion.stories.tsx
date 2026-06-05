import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { atomParameters } from "../../storybook/parameters";
import { Separator } from "../Separator";
import { Typography } from "../Typography";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./index";

const meta: Meta<typeof Accordion> = {
  title: "Platform/Components/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof Accordion>;

export const Single: Story = {
  render: () => (
    <Accordion type="single" defaultValue="food" collapsible>
      <AccordionItem value="food">
        <AccordionTrigger>Food &amp; dining</AccordionTrigger>
        <AccordionContent>
          <Typography variant="body2">Groceries, restaurants, coffee.</Typography>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="home">
        <AccordionTrigger>Home</AccordionTrigger>
        <AccordionContent>
          <Typography variant="body2">Rent, utilities, insurance.</Typography>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Nested: Story = {
  render: function NestedAccordionStory() {
    const [open, setOpen] = useState<string | null>("expenses");
    return (
      <Accordion type="single" value={open} onValueChange={setOpen} collapsible>
        <AccordionItem value="expenses">
          <AccordionTrigger>Expenses</AccordionTrigger>
          <AccordionContent>
            <Typography variant="caption" color="muted">
              Categories (nested accordion)
            </Typography>
            <Separator />
            <Accordion type="single" defaultValue="meat" collapsible>
              <AccordionItem value="meat">
                <AccordionTrigger>Meat</AccordionTrigger>
                <AccordionContent>
                  <Accordion type="multiple" defaultValues={["chicken"]}>
                    <AccordionItem value="chicken">
                      <AccordionTrigger>Chicken</AccordionTrigger>
                      <AccordionContent>
                        <Typography variant="body2">₹320 this month.</Typography>
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="fish">
                      <AccordionTrigger>Fish</AccordionTrigger>
                      <AccordionContent>
                        <Typography variant="body2">₹180 this month.</Typography>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="veg">
                <AccordionTrigger>Vegetables</AccordionTrigger>
                <AccordionContent>
                  <Typography variant="body2">Leafy greens, frozen.</Typography>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="income">
          <AccordionTrigger>Income</AccordionTrigger>
          <AccordionContent>
            <Typography variant="body2">Salary, interest, refunds.</Typography>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  },
};

export const Multiple: Story = {
  render: () => (
    <Accordion type="multiple" defaultValues={["a", "c"]}>
      <AccordionItem value="a">
        <AccordionTrigger>Filter A</AccordionTrigger>
        <AccordionContent>Details A</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Filter B</AccordionTrigger>
        <AccordionContent>Details B</AccordionContent>
      </AccordionItem>
      <AccordionItem value="c">
        <AccordionTrigger>Filter C</AccordionTrigger>
        <AccordionContent>Details C</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
