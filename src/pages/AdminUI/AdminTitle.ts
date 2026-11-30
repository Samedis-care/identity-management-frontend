import React, { useContext, useEffect } from "react";

export interface AdminTitleContextType {
  /** replaces the heading of the admin page frame, null = menu title */
  setTitle: (title: string | null) => void;
  /** id of the heading of the admin page frame */
  headingId: string;
}

/** the heading of the admin page frame (AdminFrame) */
export const AdminTitleContext =
  React.createContext<AdminTitleContextType | null>(null);

/**
 * Replaces the heading of the admin page (the menu title) while mounted,
 * e.g. by the name of the record the page shows
 * @param title The heading, null or undefined for the menu title
 * @returns The id of the heading, to name an element of the page after it
 * (aria-labelledby), e.g. the record's tab bar
 */
export const useAdminTitle = (title: string | null | undefined): string => {
  const ctx = useContext(AdminTitleContext);
  if (!ctx) throw new Error("Missing admin page frame");
  const { setTitle, headingId } = ctx;
  useEffect(() => {
    setTitle(title ?? null);
    return () => setTitle(null);
  }, [setTitle, title]);
  return headingId;
};
