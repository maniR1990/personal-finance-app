import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters } from "../storybook/parameters";

function DesignSystemShowcase() {
  return (
    <div className="pf-page" style={{ maxWidth: "32rem" }}>
      <h1 className="pf-heading-1">Design system</h1>
      <p className="pf-lead">
        Warm greige / soft slate tokens · Geist + Geist Mono · 12px root.
      </p>

      <section className="pf-card">
        <h2 className="pf-card__title">Typography</h2>
        <p className="pf-text-muted">Lead / muted body copy for secondary text.</p>
        <p className="pf-caption">Caption — smallest supporting text.</p>
        <p className="pf-label">Label — buttons and form chrome.</p>
        <p className="pf-amount">$12,345.67</p>
        <p>
          Inline <code>code</code> uses Geist Mono.
        </p>
      </section>

      <section className="pf-card">
        <h2 className="pf-card__title">Form controls</h2>
        <form className="pf-form" onSubmit={(e) => e.preventDefault()}>
          <input className="pf-input" placeholder="Account name" aria-label="Demo" />
          <button type="submit" className="pf-button">
            Add
          </button>
        </form>
        <p className="pf-text-success">Success state</p>
        <p className="pf-text-error">Error state</p>
      </section>
    </div>
  );
}

const meta: Meta<typeof DesignSystemShowcase> = {
  title: "Platform/Design system",
  component: DesignSystemShowcase,
  parameters: { ...atomParameters, layout: "fullscreen" },
};

export default meta;

type Story = StoryObj<typeof DesignSystemShowcase>;

export const TokensAndUtilities: Story = {};
