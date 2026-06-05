"use client";

import { useState } from "react";
import { Icon } from "@personalfinance/platform";
import type { GoalExperience } from "./types";

interface Props {
  experience: GoalExperience[];
  onSave: (experience: GoalExperience[]) => void;
}

const EMPTY_FORM = { date: "", entry: "" };

function formatDateHeader(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
}

export function GoalExperiencePanel({ experience, onSave }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const sorted = [...experience].sort((a, b) => b.date.localeCompare(a.date));

  const remove = (id: string) => onSave(experience.filter((e) => e.id !== id));

  const startEdit = (entry: GoalExperience) => {
    setShowForm(false);
    setEditingId(entry.id);
    setEditForm({ date: entry.date, entry: entry.entry });
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = () => {
    if (editingId === null || !editForm.date || !editForm.entry.trim()) return;
    onSave(
      experience.map((e) =>
        e.id === editingId
          ? { ...e, date: editForm.date, entry: editForm.entry.trim() }
          : e,
      ),
    );
    setEditingId(null);
  };

  const add = () => {
    if (!form.date || !form.entry.trim()) return;
    onSave([
      ...experience,
      { id: "", date: form.date, entry: form.entry.trim() },
    ]);
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  return (
    <div className="pf-goal-panel">
      <div className="pf-goal-panel__header">
        <span className="pf-goal-panel__title">Experience</span>
        {!showForm && editingId === null && (
          <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => setShowForm(true)}>
            + Add entry
          </button>
        )}
      </div>
      <div className="pf-goal-panel__body">
        {sorted.length === 0 && !showForm && (
          <p className="pf-goal-panel__empty">No journal entries yet</p>
        )}

        {sorted.map((entry) => {
          if (editingId === entry.id) {
            return (
              <div key={entry.id} className="pf-goal-exp__item pf-goal-exp__item--editing">
                <label className="pf-goal-exp__edit-label">DATE</label>
                <input
                  className="pf-input pf-input--sm"
                  type="date"
                  value={editForm.date}
                  onChange={(e) => setEditForm((f) => ({ ...f, date: e.target.value }))}
                  autoFocus
                />
                <label className="pf-goal-exp__edit-label" style={{ marginTop: "var(--sp-2)" }}>WHAT HAPPENED?</label>
                <textarea
                  className="pf-input pf-input--sm pf-goal-exp__textarea"
                  rows={3}
                  value={editForm.entry}
                  onChange={(e) => setEditForm((f) => ({ ...f, entry: e.target.value }))}
                />
                <div className="pf-goal-add-form__actions">
                  <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={cancelEdit}>Cancel</button>
                  <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={saveEdit}>Update</button>
                </div>
              </div>
            );
          }

          return (
            <div key={entry.id} className="pf-goal-exp__item">
              <div className="pf-goal-exp__date-row">
                <span className="pf-goal-exp__date">{formatDateHeader(entry.date)}</span>
                <div className="pf-goal-exp__actions">
                  <button
                    type="button"
                    className="pf-goal-exp__action-btn"
                    aria-label="Edit entry"
                    onClick={() => startEdit(entry)}
                  >
                    <Icon name="pencilSimple" size="xs" />
                  </button>
                  <button
                    type="button"
                    className="pf-goal-exp__action-btn pf-goal-exp__action-btn--delete"
                    aria-label="Remove entry"
                    onClick={() => remove(entry.id)}
                  >
                    <Icon name="trash" size="xs" />
                  </button>
                </div>
              </div>
              <p className="pf-goal-exp__entry">{entry.entry}</p>
            </div>
          );
        })}

        {showForm && (
          <div className="pf-goal-add-form">
            <div className="pf-goal-add-form__grid pf-goal-add-form__grid--exp">
              <input
                className="pf-input pf-input--sm"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
              <textarea
                className="pf-input pf-input--sm pf-goal-exp__textarea"
                placeholder="Write your experience, notes, or observations…"
                rows={3}
                value={form.entry}
                onChange={(e) => setForm((f) => ({ ...f, entry: e.target.value }))}
              />
            </div>
            <div className="pf-goal-add-form__actions">
              <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}>
                Cancel
              </button>
              <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={add}>
                Add entry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
