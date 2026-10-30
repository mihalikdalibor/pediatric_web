import { createContext, useContext, useEffect, useId } from "react";

type Report = (id: string, dirty: boolean) => void;
const UnsavedContext = createContext<Report>(() => {});
export const UnsavedProvider = UnsavedContext.Provider;

/** Nahlási administrácii, či má táto časť neuložené zmeny. */
export function useReportUnsaved(dirty: boolean) {
  const report = useContext(UnsavedContext);
  const id = useId();
  useEffect(() => { report(id, dirty); }, [report, id, dirty]);
  useEffect(() => () => report(id, false), [report, id]);
}

export const LEAVE_MSG = "Máte neuložené zmeny. Ak odídete, stratia sa.\n\nZahodiť ich a pokračovať?";
