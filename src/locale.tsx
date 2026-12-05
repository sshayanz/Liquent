import { createContext, useContext, useMemo, type CSSProperties, type JSX, type ReactNode } from "react";

/** The words Liquent's components say on their own: names for icon-only buttons and default texts. */
export interface Labels {
  /** The button that empties an `Input`. */
  clear: string;
  /** The ✕ of a `Modal` or `Sheet`. */
  close: string;
  /** A `Spinner`, and a `Button` while it's loading. */
  loading: string;
  /** A `Stepper`'s minus button. */
  decrease: string;
  /** A `Stepper`'s plus button. */
  increase: string;
  /** A `Combobox`'s button that opens its list. */
  showOptions: string;
  /** `SidebarTrigger`. */
  toggleSidebar: string;
  /** A `Sheet`'s grabber. */
  resize: string;
  /** `SearchField`'s placeholder. */
  search: string;
  /** What a `Combobox` shows when nothing matches. */
  noResults: string;
  /** A `PageControl`'s dot: `{page}` and `{count}` stand for its number and how many there are. */
  page: string;
}

export type Locale = "en" | "fa" | "de" | "ru";

const LABELS: Record<Locale, Labels> = {
  en: {
    clear: "Clear",
    close: "Close",
    loading: "Loading",
    decrease: "Decrease",
    increase: "Increase",
    showOptions: "Show options",
    toggleSidebar: "Toggle Sidebar",
    resize: "Resize",
    search: "Search",
    noResults: "No results",
    page: "Page {page} of {count}",
  },
  fa: {
    clear: "پاک کردن",
    close: "بستن",
    loading: "در حال بارگذاری",
    decrease: "کم کردن",
    increase: "زیاد کردن",
    showOptions: "نمایش گزینه‌ها",
    toggleSidebar: "باز و بسته کردن نوار کناری",
    resize: "تغییر اندازه",
    search: "جستجو",
    noResults: "نتیجه‌ای پیدا نشد",
    page: "صفحه‌ی {page} از {count}",
  },
  // As macOS and iOS word them in German.
  de: {
    clear: "Löschen",
    close: "Schließen",
    loading: "Wird geladen",
    decrease: "Verringern",
    increase: "Erhöhen",
    showOptions: "Optionen einblenden",
    toggleSidebar: "Seitenleiste ein-/ausblenden",
    resize: "Größe ändern",
    search: "Suchen",
    noResults: "Keine Ergebnisse",
    page: "Seite {page} von {count}",
  },
  // As macOS and iOS word them in Russian.
  ru: {
    clear: "Очистить",
    close: "Закрыть",
    loading: "Загрузка",
    decrease: "Уменьшить",
    increase: "Увеличить",
    showOptions: "Показать варианты",
    toggleSidebar: "Показать или скрыть боковое меню",
    resize: "Изменить размер",
    search: "Поиск",
    noResults: "Нет результатов",
    page: "Страница {page} из {count}",
  },
};

const LabelsContext = createContext<Labels>(LABELS.en);

export interface LiquentProviderProps {
  /** The language of the words the components say on their own. Defaults to `"en"`. */
  locale?: Locale;
  /** Your own words for any of them, over the locale's. */
  labels?: Partial<Labels>;
  /**
   * How see-through the glass inside is, as iOS's Liquid Glass setting:
   * `"clear"`, `"tinted"`, or a number from 0 (clear) to 1 (tinted). Left
   * out, it's iOS's default, halfway, or whatever `--lq-glass-tint` the page
   * sets.
   */
  glass?: GlassTint;
  children?: ReactNode;
}

/** How see-through glass is: clear, iOS's default, tinted, or a number from 0 (clear) to 1 (tinted). */
export type GlassTint = "clear" | "default" | "tinted" | number;

const TINTS = { clear: 0, default: 0.5, tinted: 1 } as const;

/**
 * Sets the language of the names and texts Liquent's components carry on
 * their own (an icon button's accessible name, a placeholder, an empty list's
 * text). Wrap the app once: `<LiquentProvider locale="fa">`. Text you pass in
 * props always wins.
 */
export function LiquentProvider({ locale = "en", labels, glass, children }: LiquentProviderProps): JSX.Element {
  const value = useMemo(() => ({ ...LABELS[locale], ...labels }), [locale, labels]);
  const tint = typeof glass === "number" ? Math.min(1, Math.max(0, glass)) : glass === undefined ? null : TINTS[glass];
  return (
    <LabelsContext.Provider value={value}>
      {tint === null ? (
        children
      ) : (
        // A box that lays nothing out, only passing the setting down.
        <div data-liquent-glass="" style={{ display: "contents", "--lq-glass-tint": tint } as CSSProperties}>
          {children}
        </div>
      )}
    </LabelsContext.Provider>
  );
}

/** The labels in effect here. */
export const useLabels = (): Labels => useContext(LabelsContext);
