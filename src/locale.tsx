import { createContext, useContext, useMemo, type JSX, type ReactNode } from "react";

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
}

export type Locale = "en" | "fa";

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
  },
};

const LabelsContext = createContext<Labels>(LABELS.en);

export interface LiquentProviderProps {
  /** The language of the words the components say on their own. Defaults to `"en"`. */
  locale?: Locale;
  /** Your own words for any of them, over the locale's. */
  labels?: Partial<Labels>;
  children?: ReactNode;
}

/**
 * Sets the language of the names and texts Liquent's components carry on
 * their own (an icon button's accessible name, a placeholder, an empty list's
 * text). Wrap the app once: `<LiquentProvider locale="fa">`. Text you pass in
 * props always wins.
 */
export function LiquentProvider({ locale = "en", labels, children }: LiquentProviderProps): JSX.Element {
  const value = useMemo(() => ({ ...LABELS[locale], ...labels }), [locale, labels]);
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
}

/** The labels in effect here. */
export const useLabels = (): Labels => useContext(LabelsContext);
