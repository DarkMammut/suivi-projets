"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { Icon } from "./icons";

type Props = {
  /** Titre du panneau, et libellé du bouton s'il n'y en a pas d'autre. */
  title: string;
  closeLabel: string;
  label?: string;
  variant?: "primary" | "secondary" | "icon";
  children: React.ReactNode;
};

const variants = { primary: "button", secondary: "button-secondary", icon: "button-icon" };

export function Drawer({ title, closeLabel, label = title, variant = "primary", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Next conserve les pages quittées masquées : une modale restée ouverte bloquerait la suivante.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        className={variants[variant]}
        aria-haspopup="dialog"
        aria-label={variant === "icon" ? title : undefined}
        title={variant === "icon" ? title : undefined}
        onClick={() => ref.current?.showModal()}
      >
        <Icon name={variant === "primary" ? "plus" : "edit"} className="size-4" />
        {variant !== "icon" && label}
      </button>
      <DrawerDialog ref={ref} titleId={titleId} title={title} closeLabel={closeLabel}>
        {children}
      </DrawerDialog>
    </>
  );
}

type PanelProps = { title: string; closeLabel: string; onClose: () => void; children: React.ReactNode };

/** Drawer sans bouton : ouvert tant qu'il est affiché. */
export function DrawerPanel({ title, closeLabel, onClose, children }: PanelProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <DrawerDialog ref={ref} titleId={titleId} title={title} closeLabel={closeLabel} onClose={onClose}>
      {children}
    </DrawerDialog>
  );
}

type DialogProps = {
  ref: React.RefObject<HTMLDialogElement | null>;
  titleId: string;
  title: string;
  closeLabel: string;
  onClose?: () => void;
  children: React.ReactNode;
};

function DrawerDialog({ ref, titleId, title, closeLabel, onClose, children }: DialogProps) {
  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby={titleId}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      // L'événement est différé : on l'ignore si le dialogue a été rouvert entre-temps.
      onClose={(event) => !event.currentTarget.open && onClose?.()}
    >
      <div className="flex min-h-full flex-col">
        <header className="sticky top-0 flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-4">
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <button type="button" className="button-icon" aria-label={closeLabel} onClick={() => ref.current?.close()}>
            <Icon name="close" />
          </button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </dialog>
  );
}
