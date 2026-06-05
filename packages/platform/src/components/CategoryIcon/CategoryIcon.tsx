import { joinClasses } from "../../utils/joinClasses";
import {
  defaultCategoryIcons,
  mergeCategoryIcons,
  normalizeCategoryIconKey,
} from "./defaultCategoryIcons";
import type { CategoryIconProps } from "./CategoryIcon.types";

/**
 * Small emoji / symbol anchor beside a category — faster visual scan than plain text rows.
 */
export function CategoryIcon({
  categoryKey,
  categoryLabel,
  icons,
  fallback = "📁",
  symbol,
  showLabel,
  className,
  style,
  ...rest
}: CategoryIconProps) {
  const key = normalizeCategoryIconKey(categoryKey);
  const map = icons ? mergeCategoryIcons(defaultCategoryIcons, icons) : defaultCategoryIcons;

  const glyph = (
    <span className="pf-category-icon__glyph" aria-hidden>
      {symbol != null ? symbol : map[key] ?? fallback}
    </span>
  );

  const fallbackText = categoryLabel ?? categoryKey.replace(/_/g, " ").trim();

  return (
    <span
      {...rest}
      style={style}
      className={joinClasses(
        "pf-category-icon",
        showLabel === true && "pf-category-icon--inline",
        className,
      )}
      aria-label={fallbackText}
      title={categoryLabel ?? fallbackText}
    >
      <span className="pf-category-icon__media">{glyph}</span>
      {showLabel === true ? (
        <span className="pf-category-icon__text">
          {categoryLabel ?? fallbackText}
        </span>
      ) : null}
    </span>
  );
}
