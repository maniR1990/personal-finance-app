type DuplicateCategory = { id: string; name: string };

type Props = {
  duplicates: DuplicateCategory[];
  primaryTitle: string;
  merging: boolean;
  saving: boolean;
  onMerge: () => void;
};

export function MergeBanner({ duplicates, primaryTitle, merging, saving, onMerge }: Props) {
  if (duplicates.length === 0) return null;
  return (
    <div className="pf-rc-merge-banner">
      <div className="pf-rc-merge-banner__body">
        <span className="pf-rc-merge-banner__icon">⚠</span>
        <div>
          <p className="pf-rc-merge-banner__title">Duplicate categories detected</p>
          <p className="pf-rc-merge-banner__desc">
            {duplicates.map((c) => c.name).join(", ")} will be merged into{" "}
            <strong>{primaryTitle}</strong> and removed. All items and amounts are preserved.
          </p>
        </div>
      </div>
      <button
        type="button"
        className="pf-rc-merge-banner__btn"
        disabled={merging || saving}
        onClick={onMerge}
      >
        {merging ? "Merging…" : "Merge & Remove →"}
      </button>
    </div>
  );
}
