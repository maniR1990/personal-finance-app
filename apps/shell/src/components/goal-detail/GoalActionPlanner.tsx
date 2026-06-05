"use client";

import { useState } from "react";
import { Icon } from "@personalfinance/platform";
import type { GoalTask } from "./types";

interface Props {
  tasks: GoalTask[];
  onSave: (tasks: GoalTask[]) => void;
}

const EMPTY_FORM = { task: "", dueDate: "" };

export function GoalActionPlanner({ tasks, onSave }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const doneCount = tasks.filter((t) => t.done).length;

  const toggle = (id: string) => {
    onSave(
      tasks.map((t) => {
        if (t.id !== id) return t;
        const nowDone = !t.done;
        return { ...t, done: nowDone, doneAt: nowDone ? new Date().toISOString().slice(0, 10) : null };
      }),
    );
  };

  const remove = (id: string) => onSave(tasks.filter((t) => t.id !== id));

  const startEdit = (task: GoalTask) => {
    setShowForm(false);
    setEditingId(task.id);
    setEditForm({ task: task.task, dueDate: task.dueDate ?? "" });
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = () => {
    if (editingId === null || !editForm.task.trim()) return;
    onSave(
      tasks.map((t) =>
        t.id === editingId
          ? { ...t, task: editForm.task.trim(), dueDate: editForm.dueDate || null }
          : t,
      ),
    );
    setEditingId(null);
  };

  const add = () => {
    if (!form.task.trim()) return;
    onSave([
      ...tasks,
      { id: "", task: form.task.trim(), dueDate: form.dueDate || null, done: false, doneAt: null },
    ]);
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  return (
    <div className="pf-goal-panel">
      <div className="pf-goal-panel__header">
        <span className="pf-goal-panel__title">Action Planner</span>
        {!showForm && !editingId && (
          <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => setShowForm(true)}>
            + Add step
          </button>
        )}
      </div>
      <div className="pf-goal-panel__body">
        {tasks.length > 0 && (
          <div className="pf-goal-task__progress">
            <span>{doneCount} of {tasks.length} done</span>
            <div className="pf-goal-task__bar-track">
              <div
                className="pf-goal-task__bar-fill"
                style={{ width: `${tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0}%` }}
              />
            </div>
          </div>
        )}

        {tasks.length === 0 && !showForm && (
          <p className="pf-goal-panel__empty">No steps planned yet</p>
        )}

        {tasks.map((task) => {
          if (editingId === task.id) {
            return (
              <div key={task.id} className="pf-goal-task-row pf-goal-task-row--editing">
                <div className="pf-goal-add-form__grid pf-goal-add-form__grid--task" style={{ flex: 1 }}>
                  <input
                    className="pf-input pf-input--sm"
                    placeholder="Step description *"
                    value={editForm.task}
                    onChange={(e) => setEditForm((f) => ({ ...f, task: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                    autoFocus
                  />
                  <input
                    className="pf-input pf-input--sm"
                    type="date"
                    value={editForm.dueDate}
                    onChange={(e) => setEditForm((f) => ({ ...f, dueDate: e.target.value }))}
                  />
                </div>
                <div className="pf-goal-add-form__actions">
                  <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={cancelEdit}>
                    Cancel
                  </button>
                  <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={saveEdit}>
                    Update
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div key={task.id} className={`pf-goal-task-row${task.done ? " pf-goal-task-row--done" : ""}`}>
              <input
                type="checkbox"
                className="pf-goal-task__checkbox"
                checked={task.done}
                onChange={() => toggle(task.id)}
                aria-label={task.task}
              />
              <div className="pf-goal-task__content">
                <span className="pf-goal-task__label">{task.task}</span>
                <span className="pf-goal-task__meta">
                  {task.done && task.doneAt
                    ? `Done · ${task.doneAt}`
                    : task.dueDate
                      ? `Due ${task.dueDate}`
                      : null}
                </span>
              </div>
              <div className="pf-goal-task__row-actions">
                <button
                  type="button"
                  className="pf-goal-task__action-btn"
                  aria-label={`Edit ${task.task}`}
                  onClick={() => startEdit(task)}
                >
                  <Icon name="pencilSimple" size="xs" />
                </button>
                <button
                  type="button"
                  className="pf-goal-task__action-btn pf-goal-task__action-btn--delete"
                  aria-label={`Remove ${task.task}`}
                  onClick={() => remove(task.id)}
                >
                  <Icon name="trash" size="xs" />
                </button>
              </div>
            </div>
          );
        })}

        {showForm && (
          <div className="pf-goal-add-form">
            <div className="pf-goal-add-form__grid pf-goal-add-form__grid--task">
              <input
                className="pf-input pf-input--sm"
                placeholder="Step description *"
                value={form.task}
                onChange={(e) => setForm((f) => ({ ...f, task: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && add()}
              />
              <input
                className="pf-input pf-input--sm"
                type="date"
                placeholder="Due date (optional)"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
              />
            </div>
            <div className="pf-goal-add-form__actions">
              <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}>
                Cancel
              </button>
              <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={add}>
                Add step
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
