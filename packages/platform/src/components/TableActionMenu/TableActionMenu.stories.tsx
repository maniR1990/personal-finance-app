import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters } from "../../storybook/parameters";
import {
  Table,
  TableBody,
  TableCell,
  TableElement,
  TableHeader,
  TableRow,
  TableScroll,
} from "../Table";
import { TableActionMenu } from "./index";

const meta: Meta<typeof TableActionMenu> = {
  title: "Platform/Components/TableActionMenu",
  component: TableActionMenu,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof TableActionMenu>;

export const InTable: Story = {
  render: () => (
    <Table striped stickyHeader>
      <TableScroll>
        <TableElement>
          <TableHeader>
            <TableRow>
              <TableCell header>Name</TableCell>
              <TableCell header align="right">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {["Checking", "Savings"].map((name) => (
              <TableRow key={name}>
                <TableCell>{name}</TableCell>
                <TableCell align="right">
                  <TableActionMenu
                    items={[
                      { value: "edit", label: "Edit" },
                      { value: "archive", label: "Archive" },
                      { value: "delete", label: "Delete", destructive: true },
                    ]}
                    onSelect={() => {}}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableElement>
      </TableScroll>
    </Table>
  ),
};
