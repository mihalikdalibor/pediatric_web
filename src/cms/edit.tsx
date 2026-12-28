/* eslint-disable react-refresh/only-export-components */
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import { useCms } from "./store";
import { authState, isOk } from "./api";
import type { SiteContent } from "./types";

/**
 * Editovanie obsahu priamo na stránke.
 *
 * Prihlásený správca zapne režim úprav a klikne na ľubovoľný text — upraví ho
 * tam, kde ho vidí, bez hľadania v administrácii. Zmena ide do toho istého
 * konceptu ako úpravy v CMS, takže sa publikuje rovnakým tlačidlom.
 *
 * Zámerne sa upravuje LEN text. Rozloženie, farby ani grafika sa takto meniť
 * nedajú — práve to drží web pohromade.
 */

type EditApi = {
  /** Je prihlásený správca (a teda má zmysel ponúkať úpravy)? */
  canEdit: boolean;
  /** Je režim úprav práve zapnutý? */
  editing: boolean;
  setEditing: (v: boolean) => void;
  /** Prečíta text na ceste typu „hero.headingLead“. */
  read: (path: string) => string;
  /** Zapíše text na cestu a uloží do konceptu. */
  write: (path: string, value: string) => void;
};

const EditContext = createContext<EditApi | null>(null);

/** Prečíta hodnotu z vnoreného objektu podľa cesty „a.b.0.c“. */
function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc == null) return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

/** Vráti kópiu objektu so zmenenou hodnotou na ceste (pôvodný nemení). */
function setPath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const clone = Array.isArray(obj) ? [...(obj as unknown[])] : { ...(obj as object) };
  let cursor: Record<string, unknown> = clone as Record<string, unknown>;

  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const cur = cursor[k];
    cursor[k] = Array.isArray(cur) ? [...cur] : { ...(cur as object) };
    cursor = cursor[k] as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
  return clone as T;
}

export function EditProvider({ children }: { children: ReactNode }) {
  const { content, patch } = useCms();
  const [canEdit, setCanEdit] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let alive = true;
    authState().then((r) => {
      if (!alive || !isOk(r) || !r.user) return;
      setCanEdit(true);
      // Odkaz „Upraviť texty priamo na webe“ z administrácie zapne úpravy rovno.
      if (new URLSearchParams(window.location.search).has("upravit")) setEditing(true);
    });
    return () => { alive = false; };
  }, []);

  // Pri písaní chceme systémový kurzor — vlastná guľôčka by prekážala
  // v presnom umiestňovaní textového kurzora.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("cursor-native", canEdit && editing);
    html.classList.toggle("cms-editing", canEdit && editing);
    return () => {
      html.classList.remove("cursor-native", "cms-editing");
    };
  }, [canEdit, editing]);

  const read = useCallback(
    (path: string) => {
      const v = getPath(content, path);
      return typeof v === "string" ? v : "";
    },
    [content],
  );

  const write = useCallback(
    (path: string, value: string) => {
      const top = path.split(".")[0] as keyof SiteContent;
      const next = setPath(content, path, value);
      // Do konceptu ide celá zmenená sekcia — store zlučuje po najvyššej úrovni.
      patch({ [top]: next[top] } as Partial<SiteContent>);
    },
    [content, patch],
  );

  const api = useMemo<EditApi>(
    () => ({ canEdit, editing: canEdit && editing, setEditing, read, write }),
    [canEdit, editing, read, write],
  );

  return <EditContext.Provider value={api}>{children}</EditContext.Provider>;
}

export function useEdit(): EditApi {
  return (
    useContext(EditContext) ?? {
      canEdit: false,
      editing: false,
      setEditing: () => {},
      read: () => "",
      write: () => {},
    }
  );
}

/**
 * Editovateľný text.
 *
 * Mimo režimu úprav je to obyčajný text — žiadny contentEditable, žiadne
 * atribúty navyše, takže sa nemení ani vzhľad, ani prístupnosť pre návštevníka.
 */
export function Editable({
  path,
  as: Tag = "span",
  className,
  multiline = false,
  children,
}: {
  path: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  /** Povolí Enter ako nový riadok (odseky). */
  multiline?: boolean;
  /** Vlastné vykreslenie, ak text nie je len holý reťazec. */
  children?: ReactNode;
}) {
  const { editing, read, write } = useEdit();
  const ref = useRef<HTMLElement>(null);
  const value = read(path);

  // Text do DOM zapisujeme len mimo písania, inak by kurzor skákal na začiatok.
  useEffect(() => {
    if (!editing || !ref.current) return;
    if (document.activeElement !== ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [editing, value]);

  if (!editing) {
    return <Tag className={className}>{children ?? value}</Tag>;
  }

  /*
   * Prvok zámerne NEMÁ React deti. Keby ich mal, React by pri prekreslení
   * vložil text znova vedľa toho, čo používateľ práve napísal, a obsah by sa
   * zdvojil. Text preto do DOM zapisuje výhradne efekt vyššie.
   */
  const Cmp = Tag as unknown as React.ElementType;
  return (
    <Cmp
      ref={ref}
      className={`${className ?? ""} cms-editable`}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      data-cms-path={path}
      title="Kliknite a prepíšte"
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
        if (e.key === "Escape") {
          if (ref.current) ref.current.textContent = value;
          (e.target as HTMLElement).blur();
        }
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const next = (e.currentTarget.textContent ?? "").replace(/ /g, " ").trim();
        if (next !== value) write(path, next);
      }}
    />
  );
}
