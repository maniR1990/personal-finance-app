"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  placeholder?: string;
  isLoading?: boolean;
  onConfirm: (name: string) => void;
  onCancel: () => void;
};

export function AddNewRow({ placeholder = "Name…", isLoading, onConfirm, onCancel }: Props) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(id);
  }, []);

  const handleSubmit = () => {
    const name = value.trim();
    if (name) onConfirm(name);
  };

  return (
    <div className="pf-tld__add-new-row">
      <input
        ref={inputRef}
        type="text"
        className="pf-tld__add-new-input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") onCancel();
        }}
      />
      <button
        type="button"
        className="pf-tld__add-new-confirm"
        onClick={handleSubmit}
        disabled={!value.trim() || isLoading}
      >
        ✓
      </button>
      <button type="button" className="pf-tld__add-new-cancel" onClick={onCancel}>
        ✕
      </button>
    </div>
  );
}
