"use client";

import { useState } from "react";
import { ChevronIcon } from "./Icons";

export interface AccordionItem {
  q: string;
  a: string;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="stack" style={{ gap: 10 }}>
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div className="acc-item" key={item.q}>
            <button
              type="button"
              className="acc-q"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : index)}
            >
              <span>{item.q}</span>
              <span
                style={{
                  transform: isOpen ? "rotate(180deg)" : "none",
                  transition: "transform .15s ease",
                  display: "inline-flex",
                }}
              >
                <ChevronIcon />
              </span>
            </button>
            {isOpen ? <div className="acc-a">{item.a}</div> : null}
          </div>
        );
      })}
    </div>
  );
}
