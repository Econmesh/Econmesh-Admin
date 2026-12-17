"use client";

import { Button } from "@econmesh-admin/ui/components/button";
import type { BubbleMenuPluginProps } from "@tiptap/extension-bubble-menu";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle } from "@tiptap/extension-text-style";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Heading4,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";

type BlogEditorProps = {
  value: Record<string, unknown>;
  onChange: (value: Record<string, unknown>) => void;
  disabled?: boolean;
  error?: boolean;
};

const TEXT_COLORS = ["#111827", "#b45309", "#166534", "#1d4ed8"] as const;
const HIGHLIGHT_COLORS = ["#fde047", "#bbf7d0", "#fed7aa"] as const;

export function BlogEditor({
  value,
  onChange,
  disabled,
  error,
}: BlogEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer" },
      }),
      Image.configure({ allowBase64: false }),
      Placeholder.configure({
        placeholder: "Escreva o conteúdo do artigo…",
      }),
    ],
    content: value,
    editable: !disabled,
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => {
      onChange(current.getJSON() as Record<string, unknown>);
    },
    editorProps: {
      attributes: {
        class:
          "blog-editor max-w-none min-h-[240px] px-3 py-2 focus:outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = JSON.stringify(editor.getJSON());
    const next = JSON.stringify(value);
    if (current !== next) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  const shouldShow = useCallback<
    NonNullable<BubbleMenuPluginProps["shouldShow"]>
  >(({ editor: current, view, element }) => {
    if (!current.isEditable) return false;
    const menuHasFocus = element.contains(document.activeElement);
    return view.hasFocus() || current.isFocused || menuHasFocus;
  }, []);

  const menuOptions = useMemo(
    () => ({
      placement: "top-start" as const,
      offset: 8,
      strategy: "fixed" as const,
    }),
    [],
  );

  const appendTo = useCallback(() => document.body, []);

  if (!editor) return null;

  return (
    <div
      className={`rounded-lg border bg-background ${
        error ? "border-destructive" : "border-input"
      }`}
    >
      <BubbleMenu
        editor={editor}
        appendTo={appendTo}
        shouldShow={shouldShow}
        options={menuOptions}
        updateDelay={16}
        className="z-50 flex max-w-[min(100vw-1rem,40rem)] flex-wrap items-center gap-1 rounded-lg border border-border bg-background p-1 shadow-lg"
      >
        <ToolbarButton
          label="Negrito"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Itálico"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Título 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Título 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <Heading3 className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Título 4"
          active={editor.isActive("heading", { level: 4 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 4 }).run()
          }
        >
          <Heading4 className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Lista"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Lista numerada"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Citação"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Link"
          active={editor.isActive("link")}
          onClick={() => setLink(editor)}
        >
          <Link2 className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Desfazer"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton
          label="Refazer"
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="size-3.5" />
        </ToolbarButton>
        <span className="mx-0.5 h-5 w-px bg-border" />
        {TEXT_COLORS.map((color) => (
          <ColorSwatch
            key={color}
            color={color}
            label={`Cor do texto ${color}`}
            active={editor.isActive("textStyle", { color })}
            onSelect={() => editor.chain().focus().setColor(color).run()}
          />
        ))}
        <ColorPicker
          label="Outra cor de texto"
          defaultColor="#111827"
          onSelect={(color) => editor.chain().focus().setColor(color).run()}
        />
        <ToolbarButton
          label="Limpar cor do texto"
          onClick={() => editor.chain().focus().unsetColor().run()}
        >
          <span className="font-bold text-[10px] leading-none">A</span>
        </ToolbarButton>
        <span className="mx-0.5 h-5 w-px bg-border" />
        {HIGHLIGHT_COLORS.map((color) => (
          <ColorSwatch
            key={color}
            color={color}
            label={`Marca-texto ${color}`}
            active={editor.isActive("highlight", { color })}
            onSelect={() =>
              editor.chain().focus().toggleHighlight({ color }).run()
            }
          />
        ))}
        <ColorPicker
          label="Outra cor de marca-texto"
          defaultColor="#fde047"
          icon={<Highlighter className="size-3.5" />}
          onSelect={(color) =>
            editor.chain().focus().setHighlight({ color }).run()
          }
        />
        <ToolbarButton
          label="Limpar marca-texto"
          active={editor.isActive("highlight")}
          onClick={() => editor.chain().focus().unsetHighlight().run()}
        >
          <Highlighter className="size-3.5" />
        </ToolbarButton>
      </BubbleMenu>
      <EditorContent editor={editor} />
    </div>
  );
}

function setLink(editor: Editor) {
  const previous = editor.getAttributes("link").href as string | undefined;
  const url = window.prompt("URL do link", previous ?? "https://");
  if (url === null) return;
  if (url.trim() === "") {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }
  editor
    .chain()
    .focus()
    .extendMarkRange("link")
    .setLink({ href: url.trim() })
    .run();
}

function ToolbarButton({
  children,
  label,
  onClick,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant={active ? "secondary" : "ghost"}
      aria-label={label}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function ColorSwatch({
  color,
  label,
  active,
  onSelect,
}: {
  color: string;
  label: string;
  active?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`size-5 rounded-full border ${
        active ? "border-foreground" : "border-border"
      }`}
      style={{ backgroundColor: color }}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
    />
  );
}

function ColorPicker({
  label,
  defaultColor,
  onSelect,
  icon,
}: {
  label: string;
  defaultColor: string;
  onSelect: (color: string) => void;
  icon?: React.ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label={label}
        title={label}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => inputRef.current?.click()}
      >
        {icon ?? (
          <span
            className="size-3.5 rounded-full border border-border"
            style={{ backgroundColor: defaultColor }}
          />
        )}
      </Button>
      <input
        ref={inputRef}
        type="color"
        defaultValue={defaultColor}
        aria-label={label}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => onSelect(event.target.value)}
      />
    </>
  );
}
