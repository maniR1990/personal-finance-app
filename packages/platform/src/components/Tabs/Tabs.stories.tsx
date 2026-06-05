import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { atomParameters } from "../../storybook/parameters";
import { Icon } from "../Icon";
import { Typography } from "../Typography";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./index";

const meta: Meta<typeof Tabs> = {
  title: "Platform/Components/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof Tabs>;

export const WithIcons: Story = {
  render: function TabsIconsStory() {
    const [tab, setTab] = useState("ledger");
    return (
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="ledger">
            <Icon name="pencilSimple" size="sm" aria-hidden />
            <span>Ledger</span>
          </TabsTrigger>
          <TabsTrigger value="reports">
            <Icon name="check" size="sm" aria-hidden />
            <span>Reports</span>
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Icon name="info" size="sm" aria-hidden />
            <span>About</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="ledger">
          <Typography variant="body2">Transactions and categories.</Typography>
        </TabsContent>
        <TabsContent value="reports">
          <Typography variant="body2">Charts export here.</Typography>
        </TabsContent>
        <TabsContent value="settings">
          <Typography variant="body2">Workspace preferences.</Typography>
        </TabsContent>
      </Tabs>
    );
  },
};

export const VerticalList: Story = {
  render: () => (
    <Tabs defaultValue="a">
      <TabsList orientation="vertical">
        <TabsTrigger value="a">Cash flow</TabsTrigger>
        <TabsTrigger value="b">Budgets</TabsTrigger>
      </TabsList>
      <TabsContent value="a">Inflow vs outflow.</TabsContent>
      <TabsContent value="b">Envelope balances.</TabsContent>
    </Tabs>
  ),
};
