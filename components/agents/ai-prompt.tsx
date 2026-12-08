"use client";

import { ArrowUp, ChevronDown, FileText, Paperclip, Square, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ClipResizeFrame } from "@/components/agents/clip-resize-frame";
import { Button } from "@/components/motion/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/motion/dropdown-menu";
import { MENU_ITEM_CLASS, MenuItemHighlight } from "@/components/motion/menu/menu-item-highlight";
import { Tooltip } from "@/components/motion/tooltip";
import { EASE_OUT, SPRING_LAYOUT, SPRING_SWAP } from "@/lib/ease";
import { useRowCursor } from "@/lib/hooks/use-row-cursor";
import { useMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** English defaults for the AI Prompt. */
export const aiPromptMessages = {
  placeholder: "Ask anything. Type / for commands",
  label: "Prompt",
  replying: "Replying… Esc to stop, or keep typing",
  send: "Send prompt",
  stop: "Stop generating",
  attach: "Attach files",
  removeAttachment: "Remove {name}",
  clearCommand: "Remove command {value}",
  commands: "Commands",
  chooseModel: "Choose model",
  reasoning: "Reasoning",
  bytes: "{size} B",
  kilobytes: "{size} KB",
  megabytes: "{size} MB",
};

export type AiPromptMessages = typeof aiPromptMessages;

/** A model offered by the model menu. */
export interface AiPromptModel {
  /** Unique key, passed to `onModelChange` and `onSubmit`. */
  value: string;
  /** Name on the trigger and in the model menu. */
  label: ReactNode;
  /** Icon before the label. */
  icon?: ReactNode;
  /** Reasoning levels this model offers, lowest first. The reasoning picker hides when empty. */
  efforts?: string[];
  /** Level picked for the model when nothing else is chosen. Default: the first effort */
  defaultEffort?: string;
  /** Stops the model from being picked. */
  disabled?: boolean;
}

/** A slash command, shown as a pill on the prompt once picked. */
export interface AiPromptCommand {
  /** What follows the slash: typing `/value` finds it. */
  value: string;
  /** Name in the list and on the pill. Matched while typing too. */
  label: string;
  /** Muted line beside the label in the list. */
  description?: string;
  /** Icon before the label in the list and on the pill. */
  icon?: ReactNode;
}

/** A line of copy shown above the prompt. */
export interface AiPromptPromo {
  /** Line shown above the prompt. */
  text: string;
  /** Label of the button at the end of the line. Default: no button */
  action?: string;
  /** Called when the promo button is pressed. */
  onAction?: () => void;
  /** Icon before the line. */
  icon?: ReactNode;
}

/** What the prompt sent, beyond the text itself. */
export interface AiPromptSubmission {
  /** Value of the model the prompt went to, when models were given. */
  model?: string;
  /** Reasoning level chosen for that model. */
  effort?: string;
  /** Files attached at send time, in the order they were picked. */
  files: File[];
  /** Slash command shown as a pill, when one was picked. */
  command?: AiPromptCommand;
}

export interface AiPromptProps
  extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    "value" | "defaultValue" | "onChange" | "onSubmit" | "onPaste" | "onDrop" | "children"
  > {
  /** The prompt text, for controlled use. */
  value?: string;
  /** The initial prompt text when uncontrolled. Default: "" */
  defaultValue?: string;
  /** Called with the new text on every edit. */
  onValueChange?: (value: string) => void;
  /** Models listed in the model menu. The menu hides when empty. Default: [] */
  models?: AiPromptModel[];
  /** The picked model, for controlled use. */
  model?: string;
  /** The model picked first when uncontrolled. Default: the first model */
  defaultModel?: string;
  /** Called when a model is picked. */
  onModelChange?: (model: string) => void;
  /** Reasoning levels to offer instead of the picked model's own. Default: the model's `efforts` */
  efforts?: string[];
  /** The reasoning level, for controlled use. */
  effort?: string;
  /** The reasoning level picked first when uncontrolled. Default: the model's `defaultEffort`, else its first effort */
  defaultEffort?: string;
  /** Called when a reasoning level is picked. */
  onEffortChange?: (effort: string) => void;
  /** Slash commands offered while typing. Default: [] */
  commands?: AiPromptCommand[];
  /** Files shown as chips, for controlled use. */
  files?: File[];
  /** Files attached first when uncontrolled. Default: [] */
  defaultFiles?: File[];
  /** Called with the whole list whenever files are added or removed. */
  onFilesChange?: (files: File[]) => void;
  /** File types the picker accepts, in input `accept` syntax. Default: every type */
  accept?: string;
  /** Called on send with the trimmed text and what was attached. */
  onSubmit?: (prompt: string, submission: AiPromptSubmission) => void;
  /** Shows the stop button and blocks sending. Default: false */
  loading?: boolean;
  /** Called when stop is pressed, or Esc is pressed while loading. */
  onStop?: () => void;
  /** Prompt height in text lines before it scrolls, one line per 24px. Default: 2 */
  minRows?: number;
  /** Lines the prompt grows to before it scrolls. Default: 8 */
  maxRows?: number;
  /** Line shown above the prompt, with an optional button. Default: no line */
  promo?: AiPromptPromo;
  /** Overrides the English strings, per key. */
  labels?: Partial<AiPromptMessages>;
  /** The localized placeholder. Default: "Ask anything. Type / for commands" */
  placeholder?: string;
  /** The accessible name of the prompt. Default: "Prompt" */
  ariaLabel?: string;
  /** Extra classes for the root card. */
  className?: string;
}

const LIST_IN = { duration: 0.18, ease: EASE_OUT };
const LIST_OUT = { duration: 0.12, ease: EASE_OUT };
const ROW_OUT = { duration: 0.1, ease: EASE_OUT };
const ROW_MOVE = { layout: SPRING_LAYOUT, opacity: { duration: 0.16, ease: EASE_OUT } };
const TRIGGER_CLASS =
  "inline-flex h-8 min-w-0 max-w-52 items-center gap-1.5 rounded-full px-3 text-xs text-muted-foreground outline-none transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none data-[state=open]:bg-foreground/[0.06] data-[state=open]:text-foreground";

/** A new `File` list with the files already there left alone. */
function mergeFiles(current: File[], incoming: FileList | File[] | null | undefined) {
  const seen = new Set(current.map(fileKey));
  const added: File[] = [];
  for (const file of Array.from(incoming ?? [])) {
    const key = fileKey(file);
    if (seen.has(key)) continue;
    seen.add(key);
    added.push(file);
  }
  return added.length ? [...current, ...added] : current;
}

/** `name:size:lastModified`, so picking the same file twice does not add a second chip. */
function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

/** A preview URL for an image file, revoked when the chip goes away. */
function useFileUrl(file: File) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (!file.type.startsWith("image/") || typeof URL.createObjectURL !== "function") return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(undefined);
    };
  }, [file]);

  return url;
}

/** Five rising bars, filled up to `level`. */
function EffortBars({ level }: { level: number }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-end gap-0.5">
      {[0, 1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          className={cn("w-0.5 rounded-full", bar <= level ? "bg-foreground" : "bg-foreground/20")}
          style={{ height: `${4 + bar * 2.5}px` }}
        />
      ))}
    </span>
  );
}

interface AttachmentChipProps {
  /** The file the chip stands for. */
  file: File;
  /** The file size, already formatted for the locale. */
  sizeLabel: string;
  /** The accessible name of the remove button. */
  removeLabel: string;
  /** Removes the file from the prompt. */
  onRemove: () => void;
  /** Drops movement, keeping the fade. */
  reduce: boolean;
}

function AttachmentChip({ file, sizeLabel, removeLabel, onRemove, reduce }: AttachmentChipProps) {
  const url = useFileUrl(file);

  return (
    <motion.div
      layout={reduce ? false : "position"}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: reduce ? { duration: 0 } : ROW_OUT }}
      transition={reduce ? { duration: 0 } : SPRING_SWAP}
      className="flex h-11 max-w-56 items-center gap-2 rounded-xl border border-border bg-card pr-1.5 pl-1.5"
    >
      <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-md bg-foreground/[0.04]">
        {url ? (
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs text-foreground">{file.name}</span>
        <span className="block text-[10px] text-muted-foreground">{sizeLabel}</span>
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        className="grid size-5 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

/**
 * A prompt box for agent apps: a model picker, reasoning levels, slash commands, and
 * files attached by picking, dropping or pasting. Controlled or uncontrolled.
 */
export function AIPrompt({
  value,
  defaultValue = "",
  onValueChange,
  models = [],
  model,
  defaultModel,
  onModelChange,
  efforts: effortsProp,
  effort,
  defaultEffort,
  onEffortChange,
  commands = [],
  files,
  defaultFiles,
  onFilesChange,
  accept,
  onSubmit,
  loading = false,
  onStop,
  minRows = 2,
  maxRows = 8,
  promo,
  labels,
  placeholder,
  ariaLabel,
  className,
  ...textareaProps
}: AiPromptProps) {
  const t = useMessages("aiPrompt", aiPromptMessages, labels);
  const reduce = useReducedMotion() ?? false;
  const baseId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastSentRef = useRef("");
  const disabled = textareaProps.disabled ?? false;

  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;

  const [internalFiles, setInternalFiles] = useState<File[]>(defaultFiles ?? []);
  const currentFiles = files ?? internalFiles;

  const [internalModel, setInternalModel] = useState(defaultModel ?? models[0]?.value);
  const currentModelValue = model ?? internalModel;
  const currentModel = models.find((option) => option.value === currentModelValue);

  const efforts = effortsProp ?? currentModel?.efforts ?? [];
  const [internalEffort, setInternalEffort] = useState(defaultEffort);
  const currentEffort = effort ?? internalEffort ?? currentModel?.defaultEffort ?? efforts[0];
  const effortIndex = currentEffort ? efforts.indexOf(currentEffort) : -1;

  const [command, setCommand] = useState<AiPromptCommand>();
  const [caret, setCaret] = useState(currentValue.length);
  // Escape closes the list for the slash it was opened by, until another one.
  const [dismissedAt, setDismissedAt] = useState(-1);
  const [modelsOpen, setModelsOpen] = useState(false);
  const [effortOpen, setEffortOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Pointer moves glide the highlight; arrow keys jump it, a spring would only
  // trail behind fast arrowing.
  const [glide, setGlide] = useState(false);

  const slash = commands.length ? /(?:^|\s)\/([\w-]*)$/.exec(currentValue.slice(0, caret)) : null;
  const query = slash ? slash[1].toLowerCase() : "";
  const slashAt = slash ? caret - slash[1].length - 1 : -1;
  const matches = slash
    ? commands.filter(
        (entry) =>
          entry.value.toLowerCase().includes(query) || entry.label.toLowerCase().includes(query)
      )
    : [];
  const slashOpen = matches.length > 0 && slashAt !== dismissedAt && !disabled;
  const commandRows = matches.map((entry) => ({ id: entry.value }));
  const { activeIndex, moveTo, moveActive } = useRowCursor(commandRows, query);
  const activeCommand = slashOpen ? matches[activeIndex] : undefined;
  const listId = `${baseId}-commands`;
  const optionId = (commandValue: string) => `${baseId}-command-${commandValue}`;

  const setValue = (next: string) => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  const setFiles = (next: File[]) => {
    if (files === undefined) setInternalFiles(next);
    onFilesChange?.(next);
  };

  const addFiles = (incoming: FileList | File[] | null | undefined) => {
    const merged = mergeFiles(currentFiles, incoming);
    if (merged !== currentFiles) setFiles(merged);
  };

  const resizeTextarea = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const lineHeight = 24;
    textarea.style.height = "auto";
    const nextHeight = Math.min(
      Math.max(textarea.scrollHeight, minRows * lineHeight),
      maxRows * lineHeight
    );
    textarea.style.height = `${nextHeight}px`;
  }, [maxRows, minRows]);

  // Runs after every commit: the height depends on the text, the lines and the
  // width, and a render is exactly when one of them can change.
  useLayoutEffect(() => {
    resizeTextarea();
  });

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea || typeof ResizeObserver === "undefined") return;
    // Observe the card, not the textarea: setting the height would otherwise
    // feed the observer its own change.
    const observer = new ResizeObserver(resizeTextarea);
    observer.observe(textarea.parentElement ?? textarea);
    return () => observer.disconnect();
  }, [resizeTextarea]);

  const pickCommand = (entry: AiPromptCommand) => {
    const before = currentValue.slice(0, slashAt);
    const after = currentValue.slice(caret);
    const nextCaret = before.length;
    setValue(`${before}${after}`);
    setCaret(nextCaret);
    setCommand(entry);
    requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
      textareaRef.current?.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const pickModel = (next: string) => {
    if (model === undefined) setInternalModel(next);
    if (effort === undefined) setInternalEffort(undefined);
    onModelChange?.(next);
  };

  const pickEffort = (next: string) => {
    if (effort === undefined) setInternalEffort(next);
    onEffortChange?.(next);
  };

  const canSubmit = Boolean(currentValue.trim()) && !disabled && !loading;
  const sendDisabled = disabled || (!canSubmit && !loading);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const prompt = currentValue.trim();
    if (!prompt || disabled || loading) return;

    lastSentRef.current = prompt;
    onSubmit?.(prompt, {
      model: currentModelValue,
      effort: currentEffort,
      files: currentFiles,
      command,
    });
    if (value === undefined) {
      setInternalValue("");
      onValueChange?.("");
    }
    if (files === undefined) setInternalFiles([]);
    setCommand(undefined);
    textareaRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    textareaProps.onKeyDown?.(event);
    if (slashOpen && !event.defaultPrevented && !event.nativeEvent.isComposing) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setGlide(false);
        moveActive(event.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") {
        event.preventDefault();
        if (activeCommand) pickCommand(activeCommand);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setDismissedAt(slashAt);
        return;
      }
    }
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;

    if (event.key === "Backspace" && command && !currentValue) {
      event.preventDefault();
      setCommand(undefined);
      return;
    }
    if (event.key === "ArrowUp" && !currentValue && !slashOpen && lastSentRef.current) {
      event.preventDefault();
      setValue(lastSentRef.current);
      return;
    }
    if (event.key === "Escape" && loading) {
      event.preventDefault();
      onStop?.();
      return;
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    submit();
  };

  const handlePaste = (event: ClipboardEvent<HTMLFormElement>) => {
    if (!event.clipboardData.files.length) return;
    event.preventDefault();
    addFiles(event.clipboardData.files);
  };

  const handleDrop = (event: DragEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const handleDragLeave = (event: DragEvent<HTMLFormElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setDragging(false);
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return t("bytes", { size: bytes });
    if (bytes < 1024 * 1024) return t("kilobytes", { size: Math.round(bytes / 1024) });
    return t("megabytes", { size: Math.round((bytes / (1024 * 1024)) * 10) / 10 });
  };

  return (
    <form
      onSubmit={submit}
      onPaste={handlePaste}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative w-full rounded-3xl border border-border/80 bg-background p-2 transition-colors focus-within:border-foreground/25",
        disabled && "opacity-60",
        dragging && "border-foreground/30 bg-foreground/[0.02]",
        className
      )}
    >
      {/* The list rises above the input as it fades in and drops back faster.
          Focus stays in the input, which drives it with the arrow keys. */}
      <AnimatePresence>
        {slashOpen ? (
          <motion.div
            key="commands"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduce
                ? { opacity: 0, pointerEvents: "none", transition: LIST_OUT }
                : { opacity: 0, y: 4, pointerEvents: "none", transition: LIST_OUT }
            }
            transition={LIST_IN}
            style={{ transformOrigin: "bottom left" }}
            className="absolute inset-x-0 bottom-full z-20 mb-2"
          >
            <ClipResizeFrame edge="top" contentClassName="p-2">
              <div
                id={listId}
                role="listbox"
                aria-label={t("commands")}
                className="relative max-h-60 overflow-y-auto overscroll-contain"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {matches.map((entry, index) => {
                    const active = index === activeIndex;
                    return (
                      <motion.button
                        layout={reduce ? false : "position"}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: ROW_OUT }}
                        transition={ROW_MOVE}
                        key={entry.value}
                        id={optionId(entry.value)}
                        type="button"
                        role="option"
                        aria-selected={active}
                        tabIndex={-1}
                        onPointerMove={() => {
                          if (active) return;
                          setGlide(true);
                          moveTo(entry.value);
                        }}
                        onPointerDown={(event) => event.preventDefault()}
                        onClick={() => pickCommand(entry)}
                        className={cn(MENU_ITEM_CLASS, "cursor-default gap-2.5 text-foreground")}
                      >
                        {active ? (
                          <MenuItemHighlight
                            layoutId={`${baseId}-command-highlight`}
                            reduce={reduce}
                            instant={!glide}
                          />
                        ) : null}
                        {entry.icon ? (
                          <span
                            aria-hidden="true"
                            className="flex shrink-0 text-muted-foreground [&_svg]:size-4"
                          >
                            {entry.icon}
                          </span>
                        ) : null}
                        <span className="shrink-0">{entry.label}</span>
                        {entry.description ? (
                          <span className="min-w-0 truncate text-xs text-muted-foreground">
                            {entry.description}
                          </span>
                        ) : null}
                        <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground/70">
                          /{entry.value}
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </ClipResizeFrame>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {promo ? (
        <div className="flex items-center gap-1.5 px-2 pt-0.5 pb-1.5 text-xs">
          {promo.icon ? (
            <span
              aria-hidden="true"
              className="flex shrink-0 items-center text-muted-foreground [&_svg]:size-3.5"
            >
              {promo.icon}
            </span>
          ) : null}
          <p className="min-w-0 flex-1 truncate text-muted-foreground">{promo.text}</p>
          {promo.action ? (
            <button
              type="button"
              onClick={promo.onAction}
              className="-mr-1 shrink-0 rounded-full px-2 py-0.5 font-medium text-foreground outline-none transition-colors hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-ring"
            >
              {promo.action}
            </button>
          ) : null}
        </div>
      ) : null}

      {command || currentFiles.length ? (
        <div className="flex flex-wrap items-center gap-1.5 px-1 pt-0.5 pb-1.5">
          {command ? (
            <span className="inline-flex h-7 items-center gap-1 rounded-full bg-primary/10 pr-1 pl-2 text-xs text-foreground">
              {command.icon ? (
                <span aria-hidden="true" className="flex items-center [&_svg]:size-3">
                  {command.icon}
                </span>
              ) : null}
              <span className="truncate">/{command.value}</span>
              <button
                type="button"
                onClick={() => {
                  setCommand(undefined);
                  textareaRef.current?.focus({ preventScroll: true });
                }}
                aria-label={t("clearCommand", { value: command.value })}
                className="grid size-4 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-2.5" aria-hidden="true" />
              </button>
            </span>
          ) : null}
          <AnimatePresence initial={false}>
            {currentFiles.map((file) => (
              <AttachmentChip
                key={fileKey(file)}
                file={file}
                sizeLabel={formatSize(file.size)}
                removeLabel={t("removeAttachment", { name: file.name })}
                onRemove={() => setFiles(currentFiles.filter((entry) => entry !== file))}
                reduce={reduce}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : null}

      <textarea
        ref={textareaRef}
        value={currentValue}
        rows={minRows}
        placeholder={placeholder ?? t("placeholder")}
        aria-label={ariaLabel ?? t("label")}
        {...textareaProps}
        aria-autocomplete={commands.length ? "list" : undefined}
        aria-controls={slashOpen ? listId : undefined}
        aria-activedescendant={activeCommand ? optionId(activeCommand.value) : undefined}
        aria-busy={loading || undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setCaret(event.target.selectionStart);
        }}
        onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
        onKeyDown={handleKeyDown}
        className="scrollbar-hide block w-full resize-none overflow-y-auto bg-transparent px-2 pt-1.5 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground/55"
      />

      <div className="mt-1 flex min-h-8 items-center gap-1">
        <label
          className={cn(
            "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-within:ring-2 focus-within:ring-ring",
            (disabled || loading) && "pointer-events-none opacity-50"
          )}
        >
          <input
            type="file"
            multiple
            accept={accept}
            disabled={disabled || loading}
            onChange={handleFileInput}
            className="sr-only"
          />
          <Paperclip className="size-4" aria-hidden="true" />
          <span className="sr-only">{t("attach")}</span>
        </label>

        {models.length ? (
          <DropdownMenu open={modelsOpen} onOpenChange={setModelsOpen}>
            <DropdownMenuTrigger disabled={disabled || loading}>
              <button
                type="button"
                disabled={disabled || loading}
                className={TRIGGER_CLASS}
              >
                {currentModel?.icon ? (
                  <span
                    aria-hidden="true"
                    className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5"
                  >
                    {currentModel.icon}
                  </span>
                ) : null}
                <span className="truncate">{currentModel?.label ?? t("chooseModel")}</span>
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: modelsOpen ? 180 : 0 }}
                  transition={reduce ? { duration: 0 } : SPRING_SWAP}
                  className="flex shrink-0"
                >
                  <ChevronDown className="size-3.5" />
                </motion.span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-56">
              <DropdownMenuRadioGroup value={currentModelValue ?? ""} onValueChange={pickModel}>
                {models.map((option) => (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    closeOnSelect
                    textValue={typeof option.label === "string" ? option.label : undefined}
                  >
                    {option.icon ? (
                      <span aria-hidden="true" className="flex shrink-0">
                        {option.icon}
                      </span>
                    ) : null}
                    <span className="min-w-0 truncate">{option.label}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        {efforts.length && currentEffort ? (
          <DropdownMenu open={effortOpen} onOpenChange={setEffortOpen}>
            <DropdownMenuTrigger disabled={disabled || loading}>
              <button type="button" disabled={disabled || loading} className={TRIGGER_CLASS}>
                <EffortBars level={effortIndex} />
                <span className="truncate">{currentEffort}</span>
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: effortOpen ? 180 : 0 }}
                  transition={reduce ? { duration: 0 } : SPRING_SWAP}
                  className="flex shrink-0"
                >
                  <ChevronDown className="size-3.5" />
                </motion.span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-52">
              <DropdownMenuLabel>{t("reasoning")}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={currentEffort} onValueChange={pickEffort}>
                {efforts.map((level) => (
                  <DropdownMenuRadioItem key={level} value={level} closeOnSelect textValue={level}>
                    <EffortBars level={efforts.indexOf(level)} />
                    <span className="truncate">{level}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        <span className="relative ml-auto flex">
          <Tooltip content={loading ? t("stop") : t("send")} side="top">
            <Button
              type={loading ? "button" : "submit"}
              size="icon"
              disabled={sendDisabled}
              aria-label={loading ? t("stop") : t("send")}
              onClick={loading ? onStop : undefined}
              className={cn(
                "size-8 rounded-full",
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
          </Tooltip>
        </span>
      </div>
    </form>
  );
}
