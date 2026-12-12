"use client";

import { ArrowUp, ChevronDown, Square } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FormEvent, InputHTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { useState } from "react";
import { Button } from "@/components/motion/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/motion/dropdown-menu";
import { SPRING_SWAP } from "@/lib/ease";
import { useMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** English copy for the AI Prompt Search. Override any string through `labels`. */
export const aiPromptSearchMessages = {
  placeholder: "Search the web or ask anything",
  label: "Prompt",
  send: "Send prompt",
  stop: "Stop generating",
  agent: "Agent",
  chooseAgent: "Choose agent",
  search: "Search",
  searchHint: "Search the web for this prompt",
};

export type AiPromptSearchMessages = typeof aiPromptSearchMessages;

/** One agent or mode offered in the footer menu. */
export type AiPromptSearchAgent = {
  /** Stable value reported to `onSubmit` and `onAgentChange`. */
  value: string;
  /** Visible name of the agent. */
  label: string;
  /** Optional glyph rendered before the name. */
  icon?: ReactNode;
  /** Optional one-line note, shown under the name in the menu. */
  description?: string;
  /** Disables the row. Default: false */
  disabled?: boolean;
};

/** What the prompt was sent to. */
export type AiPromptSearchSubmission = {
  /** Value of the selected agent, when the prompt has a menu of them. */
  agent?: string;
  /** Whether the search toggle was on. */
  search: boolean;
};

export type AiPromptSearchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "onSubmit" | "children" | "onDrop"
> & {
  /** Current prompt text. Leave out for uncontrolled use. */
  value?: string;
  /** Initial prompt text. Default: "" */
  defaultValue?: string;
  /** Called with the next prompt text on every keystroke. */
  onValueChange?: (value: string) => void;
  /** Agents offered in the footer menu, which also carries the search toggle. Both are hidden when empty. Default: [] */
  agents?: AiPromptSearchAgent[];
  /** Current agent value. Leave out for uncontrolled use. Default: the first agent */
  agent?: string;
  /** Initial agent value. */
  defaultAgent?: string;
  /** Called with the next agent value when a row is picked. */
  onAgentChange?: (agent: string) => void;
  /** Current state of the search toggle. Leave out for uncontrolled use. */
  search?: boolean;
  /** Initial state of the search toggle. Default: false */
  defaultSearch?: boolean;
  /** Called with the next state of the search toggle. */
  onSearchChange?: (search: boolean) => void;
  /** Called with the trimmed prompt and the agent and search state it was sent with. */
  onSubmit?: (prompt: string, submission: AiPromptSearchSubmission) => void;
  /** Shows the stop control in place of send while a reply is streaming. Default: false */
  loading?: boolean;
  /** Called when the stop control is activated, or on Escape while loading. */
  onStop?: () => void;
  /** Overrides for the English copy. */
  labels?: Partial<AiPromptSearchMessages>;
  /** Accessible name of the field. Default: "Prompt" */
  ariaLabel?: string;
  /** Extra classes for the root bar. */
  className?: string;
};

/** Headerless search bar for an agent app: one line, an agent menu, a web search toggle and a send control that becomes Stop. */
export function AIPromptSearch({
  value,
  defaultValue = "",
  onValueChange,
  agents = [],
  agent,
  defaultAgent,
  onAgentChange,
  search: searchProp,
  defaultSearch = false,
  onSearchChange,
  onSubmit,
  loading = false,
  onStop,
  labels,
  placeholder,
  ariaLabel,
  className,
  disabled = false,
  ...inputProps
}: AiPromptSearchProps) {
  const t = useMessages("aiPromptSearch", aiPromptSearchMessages, labels);
  const reduce = useReducedMotion() ?? false;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalAgent, setInternalAgent] = useState(defaultAgent ?? agents[0]?.value);
  const [internalSearch, setInternalSearch] = useState(defaultSearch);
  const [open, setOpen] = useState(false);

  const currentValue = value ?? internalValue;
  const currentAgent = agents.find((entry) => entry.value === (agent ?? internalAgent));
  const currentSearch = searchProp ?? internalSearch;
  const canSubmit = Boolean(currentValue.trim()) && !disabled && !loading;

  const setValue = (next: string) => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  const setSearch = (next: boolean) => {
    if (searchProp === undefined) setInternalSearch(next);
    onSearchChange?.(next);
  };

  const pickAgent = (next: string) => {
    if (agent === undefined) setInternalAgent(next);
    onAgentChange?.(next);
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const prompt = currentValue.trim();
    if (!prompt || disabled || loading) return;
    onSubmit?.(prompt, {
      agent: currentAgent?.value,
      search: currentSearch,
    });
    if (value === undefined) setInternalValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    inputProps.onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
      return;
    }
    if (event.key === "Escape" && loading) {
      event.preventDefault();
      onStop?.();
    }
  };

  return (
    <form
      onSubmit={submit}
      className={cn(
        "relative flex w-full items-center gap-1 rounded-2xl border border-border/80 bg-background p-1.5 transition-colors focus-within:border-foreground/25",
        disabled && "opacity-60",
        className
      )}
    >
      <input
        type="search"
        value={currentValue}
        placeholder={placeholder ?? t("placeholder")}
        aria-label={ariaLabel ?? t("label")}
        aria-busy={loading || undefined}
        {...inputProps}
        disabled={disabled}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        className="h-9 min-w-0 flex-1 [appearance:none] bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/55 [&::-webkit-search-cancel-button]:hidden"
      />

      {agents.length ? (
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger disabled={disabled || loading}>
            <button
              type="button"
              disabled={disabled || loading}
              className="inline-flex h-9 max-w-44 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs text-muted-foreground outline-none transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none data-[state=open]:bg-foreground/[0.06] data-[state=open]:text-foreground"
            >
              {currentAgent?.icon ? (
                <span
                  aria-hidden="true"
                  className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5"
                >
                  {currentAgent.icon}
                </span>
              ) : null}
              <span className="truncate">{currentAgent?.label ?? t("chooseAgent")}</span>
              <motion.span
                aria-hidden="true"
                animate={{ rotate: open ? 180 : 0 }}
                transition={reduce ? { duration: 0 } : SPRING_SWAP}
                className="flex shrink-0"
              >
                <ChevronDown className="size-3.5" />
              </motion.span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-64">
            <DropdownMenuLabel>{t("agent")}</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={currentAgent?.value ?? ""}
              onValueChange={pickAgent}
            >
              {agents.map((option) => (
                <DropdownMenuRadioItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  closeOnSelect
                  textValue={option.label}
                >
                  {option.icon ? (
                    <span aria-hidden="true" className="flex shrink-0">
                      {option.icon}
                    </span>
                  ) : null}
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{option.label}</span>
                    {option.description ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={currentSearch}
              onCheckedChange={setSearch}
              textValue={t("search")}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{t("search")}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {t("searchHint")}
                </span>
              </span>
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      <span className="relative flex shrink-0">
        <Button
          type={loading ? "button" : "submit"}
          size="icon"
          disabled={loading ? false : !canSubmit}
          aria-label={loading ? t("stop") : t("send")}
          onClick={loading ? onStop : undefined}
          className={cn(
            "size-9 rounded-xl",
            !loading && !canSubmit && "bg-foreground/[0.06] text-muted-foreground disabled:opacity-100"
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {loading ? (
              <motion.span
                key="stop"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={reduce ? { duration: 0 } : SPRING_SWAP}
                className="flex"
              >
                <Square className="size-3 fill-current" aria-hidden="true" />
              </motion.span>
            ) : (
              <motion.span
                key="send"
                initial={{ opacity: 0, scale: 0.5, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={reduce ? { duration: 0 } : SPRING_SWAP}
                className="flex"
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </span>
    </form>
  );
}
