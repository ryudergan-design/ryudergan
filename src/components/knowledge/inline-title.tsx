"use client";

import { useDebouncedCallback } from "use-debounce";
import { useEffect, useRef } from "react";

interface InlineTitleProps {
  value: string;
  onChange: (value: string) => void;
}

export function InlineTitle({ value, onChange }: InlineTitleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const debouncedChange = useDebouncedCallback((val: string) => {
    onChange(val);
  }, 1000);

  // Set initial value only on first render
  useEffect(() => {
    if (ref.current && isFirstRender.current) {
      ref.current.innerText = value;
      isFirstRender.current = false;
    }
  }, [value]);

  const handleInput = () => {
    if (ref.current) {
      const val = ref.current.innerText;
      debouncedChange(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Move focus to editor (optional enhancement)
      const editorElement = document.querySelector(".ProseMirror");
      if (editorElement instanceof HTMLElement) {
        editorElement.focus();
      }
    }
  };

  return (
    <div
      ref={ref}
      contentEditable
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      className="text-4xl font-bold font-sora outline-none empty:before:content-['Sem_titulo'] empty:before:text-muted-foreground/30 before:pointer-events-none mb-4"
      role="textbox"
      aria-label="Título do artigo"
    />
  );
}
