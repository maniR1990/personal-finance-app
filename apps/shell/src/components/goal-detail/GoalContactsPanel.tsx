"use client";

import { useState } from "react";
import { Icon } from "@personalfinance/platform";
import type { GoalContact, GoalKeyInfo } from "./types";

interface Props {
  contacts: GoalContact[];
  keyInfo: GoalKeyInfo[];
  description: string | null;
  onSave: (contacts: GoalContact[], keyInfo: GoalKeyInfo[]) => void;
  onSaveDescription: (desc: string) => void;
}

const EMPTY_CONTACT = { name: "", role: "", phone: "" };
const EMPTY_KEYINFO = { label: "", value: "" };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function GoalContactsPanel({ contacts, keyInfo, description, onSave, onSaveDescription }: Props) {
  const [editingDesc, setEditingDesc] = useState(false);
  const [draftDesc, setDraftDesc] = useState(description ?? "");
  const [showContactForm, setShowContactForm] = useState(false);
  const [showInfoForm, setShowInfoForm] = useState(false);
  const [contactForm, setContactForm] = useState(EMPTY_CONTACT);
  const [infoForm, setInfoForm] = useState(EMPTY_KEYINFO);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [editContactForm, setEditContactForm] = useState(EMPTY_CONTACT);
  const [editingInfoId, setEditingInfoId] = useState<string | null>(null);
  const [editInfoForm, setEditInfoForm] = useState(EMPTY_KEYINFO);

  const removeContact = (id: string) => onSave(contacts.filter((c) => c.id !== id), keyInfo);
  const removeInfo = (id: string) => onSave(contacts, keyInfo.filter((k) => k.id !== id));

  const startEditContact = (c: GoalContact) => {
    setShowContactForm(false);
    setEditingContactId(c.id);
    setEditContactForm({ name: c.name, role: c.role ?? "", phone: c.phone ?? "" });
  };

  const cancelEditContact = () => setEditingContactId(null);

  const saveEditContact = () => {
    if (editingContactId === null || !editContactForm.name.trim()) return;
    onSave(
      contacts.map((c) =>
        c.id === editingContactId
          ? { ...c, name: editContactForm.name.trim(), role: editContactForm.role.trim() || null, phone: editContactForm.phone.trim() || null }
          : c,
      ),
      keyInfo,
    );
    setEditingContactId(null);
  };

  const startEditInfo = (k: GoalKeyInfo) => {
    setShowInfoForm(false);
    setEditingInfoId(k.id);
    setEditInfoForm({ label: k.label, value: k.value });
  };

  const cancelEditInfo = () => setEditingInfoId(null);

  const saveEditInfo = () => {
    if (editingInfoId === null || !editInfoForm.label.trim() || !editInfoForm.value.trim()) return;
    onSave(
      contacts,
      keyInfo.map((k) =>
        k.id === editingInfoId
          ? { ...k, label: editInfoForm.label.trim(), value: editInfoForm.value.trim() }
          : k,
      ),
    );
    setEditingInfoId(null);
  };

  const addContact = () => {
    if (!contactForm.name.trim()) return;
    onSave(
      [...contacts, { id: "", name: contactForm.name.trim(), role: contactForm.role.trim() || null, phone: contactForm.phone.trim() || null }],
      keyInfo,
    );
    setContactForm(EMPTY_CONTACT);
    setShowContactForm(false);
  };

  const addInfo = () => {
    if (!infoForm.label.trim() || !infoForm.value.trim()) return;
    onSave(contacts, [...keyInfo, { id: "", label: infoForm.label.trim(), value: infoForm.value.trim() }]);
    setInfoForm(EMPTY_KEYINFO);
    setShowInfoForm(false);
  };

  return (
    <div className="pf-goal-panel">
      <div className="pf-goal-panel__header">
        <span className="pf-goal-panel__title">Key Contacts &amp; Info</span>
      </div>
      <div className="pf-goal-panel__body">

        {/* Notes sub-section */}
        <div className="pf-goal-panel__sub-header">
          <span className="pf-goal-panel__sub-label">Notes</span>
          {!editingDesc && (
            <button
              type="button"
              className="pf-btn pf-btn--ghost pf-btn--xs"
              onClick={() => { setDraftDesc(description ?? ""); setEditingDesc(true); }}
            >
              {description ? "Edit" : "+ Add"}
            </button>
          )}
        </div>

        {editingDesc ? (
          <div className="pf-goal-add-form">
            <textarea
              className="pf-input pf-input--sm pf-goal-notes__textarea"
              rows={3}
              placeholder="Add notes about this goal…"
              value={draftDesc}
              // biome-ignore lint/a11y/noAutofocus: intentional UX — field just opened by user action
              autoFocus
              onChange={(e) => setDraftDesc(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setEditingDesc(false);
              }}
            />
            <div className="pf-goal-add-form__actions">
              <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => setEditingDesc(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="pf-btn pf-btn--primary pf-btn--sm"
                onClick={() => { onSaveDescription(draftDesc.trim()); setEditingDesc(false); }}
              >
                Save
              </button>
            </div>
          </div>
        ) : description ? (
          <p className="pf-goal-notes__text">{description}</p>
        ) : (
          <p className="pf-goal-panel__empty">No notes added</p>
        )}

        {/* Divider */}
        <div className="pf-goal-panel__divider" />

        {/* Contacts sub-section */}
        <div className="pf-goal-panel__sub-header">
          <span className="pf-goal-panel__sub-label">Contacts</span>
          {!showContactForm && !editingContactId && (
            <button type="button" className="pf-btn pf-btn--ghost pf-btn--xs" onClick={() => setShowContactForm(true)}>
              + Add
            </button>
          )}
        </div>

        {contacts.length === 0 && !showContactForm && (
          <p className="pf-goal-panel__empty">No contacts added</p>
        )}

        {contacts.map((c) => {
          if (editingContactId === c.id) {
            return (
              <div key={c.id} className="pf-goal-contact pf-goal-contact--editing">
                <div className="pf-goal-add-form__grid pf-goal-add-form__grid--contact" style={{ flex: 1 }}>
                  <input
                    className="pf-input pf-input--sm"
                    placeholder="Name *"
                    value={editContactForm.name}
                    onChange={(e) => setEditContactForm((f) => ({ ...f, name: e.target.value }))}
                    autoFocus
                  />
                  <input
                    className="pf-input pf-input--sm"
                    placeholder="Role (e.g. Agent, Advisor)"
                    value={editContactForm.role}
                    onChange={(e) => setEditContactForm((f) => ({ ...f, role: e.target.value }))}
                  />
                  <input
                    className="pf-input pf-input--sm"
                    placeholder="Phone"
                    value={editContactForm.phone}
                    onChange={(e) => setEditContactForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
                <div className="pf-goal-add-form__actions">
                  <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={cancelEditContact}>Cancel</button>
                  <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={saveEditContact}>Update</button>
                </div>
              </div>
            );
          }

          return (
            <div key={c.id} className="pf-goal-contact">
              <div className="pf-goal-contact__avatar" aria-hidden>{initials(c.name)}</div>
              <div className="pf-goal-contact__info">
                <span className="pf-goal-contact__name">{c.name}</span>
                {c.role && <span className="pf-goal-contact__role">{c.role}</span>}
                {c.phone && <span className="pf-goal-contact__phone">{c.phone}</span>}
              </div>
              <div className="pf-goal-contact__actions">
                <button
                  type="button"
                  className="pf-goal-contact__action-btn"
                  aria-label={`Edit ${c.name}`}
                  onClick={() => startEditContact(c)}
                >
                  <Icon name="pencilSimple" size="xs" />
                </button>
                <button
                  type="button"
                  className="pf-goal-contact__action-btn pf-goal-contact__action-btn--delete"
                  aria-label={`Remove ${c.name}`}
                  onClick={() => removeContact(c.id)}
                >
                  <Icon name="trash" size="xs" />
                </button>
              </div>
            </div>
          );
        })}

        {showContactForm && (
          <div className="pf-goal-add-form">
            <div className="pf-goal-add-form__grid pf-goal-add-form__grid--contact">
              <input
                className="pf-input pf-input--sm"
                placeholder="Name *"
                value={contactForm.name}
                onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
              />
              <input
                className="pf-input pf-input--sm"
                placeholder="Role (e.g. Agent, Advisor)"
                value={contactForm.role}
                onChange={(e) => setContactForm((f) => ({ ...f, role: e.target.value }))}
              />
              <input
                className="pf-input pf-input--sm"
                placeholder="Phone"
                value={contactForm.phone}
                onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <div className="pf-goal-add-form__actions">
              <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => { setShowContactForm(false); setContactForm(EMPTY_CONTACT); }}>
                Cancel
              </button>
              <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={addContact}>
                Add contact
              </button>
            </div>
          </div>
        )}

        {/* Divider */}
        <div className="pf-goal-panel__divider" />

        {/* Key Info sub-section */}
        <div className="pf-goal-panel__sub-header">
          <span className="pf-goal-panel__sub-label">Key Info</span>
          {!showInfoForm && !editingInfoId && (
            <button type="button" className="pf-btn pf-btn--ghost pf-btn--xs" onClick={() => setShowInfoForm(true)}>
              + Add
            </button>
          )}
        </div>

        {keyInfo.length === 0 && !showInfoForm && (
          <p className="pf-goal-panel__empty">No key info added</p>
        )}

        {keyInfo.length > 0 && (
          <dl className="pf-goal-keyinfo-grid">
            {keyInfo.map((k) => {
              if (editingInfoId === k.id) {
                return (
                  <div key={k.id} className="pf-goal-keyinfo-grid__row pf-goal-keyinfo-grid__row--editing">
                    <input
                      className="pf-input pf-input--sm"
                      placeholder="Label *"
                      value={editInfoForm.label}
                      onChange={(e) => setEditInfoForm((f) => ({ ...f, label: e.target.value }))}
                      autoFocus
                    />
                    <input
                      className="pf-input pf-input--sm"
                      placeholder="Value *"
                      value={editInfoForm.value}
                      onChange={(e) => setEditInfoForm((f) => ({ ...f, value: e.target.value }))}
                    />
                    <div className="pf-goal-add-form__actions" style={{ gridColumn: "1 / -1" }}>
                      <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={cancelEditInfo}>Cancel</button>
                      <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={saveEditInfo}>Update</button>
                    </div>
                  </div>
                );
              }

              return (
                <div key={k.id} className="pf-goal-keyinfo-grid__row">
                  <dt className="pf-goal-keyinfo__label">{k.label}</dt>
                  <dd className="pf-goal-keyinfo__value">{k.value}</dd>
                  <div className="pf-goal-keyinfo__actions">
                    <button
                      type="button"
                      className="pf-goal-keyinfo__action-btn"
                      aria-label={`Edit ${k.label}`}
                      onClick={() => startEditInfo(k)}
                    >
                      <Icon name="pencilSimple" size="xs" />
                    </button>
                    <button
                      type="button"
                      className="pf-goal-keyinfo__action-btn pf-goal-keyinfo__action-btn--delete"
                      aria-label={`Remove ${k.label}`}
                      onClick={() => removeInfo(k.id)}
                    >
                      <Icon name="trash" size="xs" />
                    </button>
                  </div>
                </div>
              );
            })}
          </dl>
        )}

        {showInfoForm && (
          <div className="pf-goal-add-form">
            <div className="pf-goal-add-form__grid pf-goal-add-form__grid--keyinfo">
              <input
                className="pf-input pf-input--sm"
                placeholder="Label * (e.g. Account No)"
                value={infoForm.label}
                onChange={(e) => setInfoForm((f) => ({ ...f, label: e.target.value }))}
              />
              <input
                className="pf-input pf-input--sm"
                placeholder="Value *"
                value={infoForm.value}
                onChange={(e) => setInfoForm((f) => ({ ...f, value: e.target.value }))}
              />
            </div>
            <div className="pf-goal-add-form__actions">
              <button type="button" className="pf-btn pf-btn--ghost pf-btn--sm" onClick={() => { setShowInfoForm(false); setInfoForm(EMPTY_KEYINFO); }}>
                Cancel
              </button>
              <button type="button" className="pf-btn pf-btn--primary pf-btn--sm" onClick={addInfo}>
                Add info
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
