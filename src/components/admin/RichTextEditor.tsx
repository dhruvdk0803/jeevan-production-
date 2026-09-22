"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  CodeBlock,
  Image as ImageIcon,
  LinkSimple,
  ListBullets,
  ListNumbers,
  Minus,
  Quotes,
  TextB,
  TextHTwo,
  TextHThree,
  TextItalic,
  TextStrikethrough,
  TextUnderline,
  UploadSimple,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { IMAGE_ACCEPT, altFromFilename, uploadImage } from "./upload";
import { cx, inputClass, labelClass } from "./ui";

type Panel = null | "link" | "image";

function ToolButton({
  label,
  shortcut,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={cx(
        "flex h-9 w-9 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta disabled:opacity-30",
        active ? "bg-charcoal text-bone-white" : "text-charcoal/70 hover:bg-charcoal/[0.07] hover:text-charcoal"
      )}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px bg-charcoal/15" />;

function Toolbar({
  editor,
  panel,
  setPanel,
}: {
  editor: Editor;
  panel: Panel;
  setPanel: (p: Panel) => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const mod = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform) ? "⌘" : "Ctrl";
  const chain = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-charcoal/10 bg-[#fbf9f5]/95 px-2 py-1.5 backdrop-blur"
    >
      <ToolButton label="Heading 2" active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <TextHTwo size={18} />
      </ToolButton>
      <ToolButton label="Heading 3" active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <TextHThree size={18} />
      </ToolButton>
      <Divider />
      <ToolButton label="Bold" shortcut={`${mod}+B`} active={s.bold} onClick={() => chain().toggleBold().run()}>
        <TextB size={18} weight="bold" />
      </ToolButton>
      <ToolButton label="Italic" shortcut={`${mod}+I`} active={s.italic} onClick={() => chain().toggleItalic().run()}>
        <TextItalic size={18} />
      </ToolButton>
      <ToolButton label="Underline" shortcut={`${mod}+U`} active={s.underline} onClick={() => chain().toggleUnderline().run()}>
        <TextUnderline size={18} />
      </ToolButton>
      <ToolButton label="Strikethrough" active={s.strike} onClick={() => chain().toggleStrike().run()}>
        <TextStrikethrough size={18} />
      </ToolButton>
      <ToolButton
        label="Link"
        shortcut={`${mod}+K`}
        active={s.link || panel === "link"}
        onClick={() => setPanel(panel === "link" ? null : "link")}
      >
        <LinkSimple size={18} />
      </ToolButton>
      <Divider />
      <ToolButton label="Bulleted list" active={s.bullet} onClick={() => chain().toggleBulletList().run()}>
        <ListBullets size={18} />
      </ToolButton>
      <ToolButton label="Numbered list" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}>
        <ListNumbers size={18} />
      </ToolButton>
      <ToolButton label="Quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()}>
        <Quotes size={18} />
      </ToolButton>
      <ToolButton label="Code block" active={s.code} onClick={() => chain().toggleCodeBlock().run()}>
        <CodeBlock size={18} />
      </ToolButton>
      <ToolButton label="Divider line" onClick={() => chain().setHorizontalRule().run()}>
        <Minus size={18} />
      </ToolButton>
      <ToolButton label="Image" active={panel === "image"} onClick={() => setPanel(panel === "image" ? null : "image")}>
        <ImageIcon size={18} />
      </ToolButton>
      <Divider />
      <ToolButton label="Undo" shortcut={`${mod}+Z`} disabled={!s.canUndo} onClick={() => chain().undo().run()}>
        <ArrowCounterClockwise size={18} />
      </ToolButton>
      <ToolButton label="Redo" shortcut={`${mod}+Shift+Z`} disabled={!s.canRedo} onClick={() => chain().redo().run()}>
        <ArrowClockwise size={18} />
      </ToolButton>
    </div>
  );
}

function LinkPanel({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [href, setHref] = useState<string>(() => editor.getAttributes("link").href ?? "");
  const hasLink = editor.isActive("link");

  function apply(e: React.FormEvent) {
    e.preventDefault();
    let url = href.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      onClose();
      return;
    }
    if (!/^(https?:|mailto:|tel:|\/|#)/i.test(url)) url = `https://${url}`;
    const { empty } = editor.state.selection;
    if (empty && !hasLink) {
      editor
        .chain()
        .focus()
        .insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href: url } }] })
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
    onClose();
  }

  return (
    <form onSubmit={apply} className="flex flex-wrap items-end gap-2 border-b border-charcoal/10 bg-white px-3 py-3">
      <div className="flex min-w-[14rem] flex-1 flex-col gap-1.5">
        <label htmlFor="rte-link" className={labelClass}>
          Link URL
        </label>
        <input
          id="rte-link"
          autoFocus
          value={href}
          onChange={(e) => setHref(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
          placeholder="https://… or /services"
          className={cx(inputClass, "py-2 text-[13.5px]")}
        />
      </div>
      <button type="submit" className="rounded-lg bg-charcoal px-4 py-2 text-[13px] font-medium text-bone-white hover:bg-black">
        Apply
      </button>
      {hasLink && (
        <button
          type="button"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
          className="rounded-lg px-3 py-2 text-[13px] font-medium text-red-800 hover:bg-red-50"
        >
          Remove link
        </button>
      )}
      <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-[13px] text-charcoal/60 hover:bg-charcoal/5">
        Cancel
      </button>
      <p className="basis-full text-[12px] text-charcoal/45">
        Links to other sites open in a new tab automatically. Use paths like /services for internal links.
      </p>
    </form>
  );
}

function ImagePanel({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [alt, setAlt] = useState("");
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function insert(src: string, altText: string) {
    editor.chain().focus().setImage({ src, alt: altText.trim() }).run();
    onClose();
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const src = await uploadImage(file, "posts");
      insert(src, alt || altFromFilename(file.name));
      toast.success("Image added. Check its alt text describes it well.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 border-b border-charcoal/10 bg-white px-3 py-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="rte-img-alt" className={labelClass}>
          Alt text <span className="normal-case tracking-normal text-charcoal/40">(describe the image)</span>
        </label>
        <input
          id="rte-img-alt"
          autoFocus
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
          placeholder="e.g. Guests dancing under string lights at the Del Mar gala"
          className={cx(inputClass, "py-2 text-[13.5px]")}
        />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-4 py-2 text-[13px] font-medium text-bone-white hover:bg-black disabled:opacity-50"
        >
          <UploadSimple size={15} />
          {uploading ? "Uploading…" : "Upload image"}
        </button>
        <span className="px-1 pb-2 text-[12px] text-charcoal/40">or</span>
        <form
          className="flex min-w-[14rem] flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (/^https?:\/\//i.test(url.trim())) insert(url.trim(), alt);
            else toast.error("Enter a full image URL (https://…).");
          }}
        >
          <label htmlFor="rte-img-url" className="sr-only">
            Image URL
          </label>
          <input
            id="rte-img-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste image URL"
            className={cx(inputClass, "py-2 text-[13.5px]")}
          />
          <button type="submit" className="shrink-0 rounded-lg border border-charcoal/15 px-3 py-2 text-[13px] font-medium hover:border-charcoal/30">
            Insert
          </button>
        </form>
        <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-[13px] text-charcoal/60 hover:bg-charcoal/5">
          Cancel
        </button>
      </div>
    </div>
  );
}

export function RichTextEditor({
  initialHtml,
  onChange,
  onReady,
  labelledBy,
}: {
  initialHtml: string;
  onChange: (html: string) => void;
  /** Called once with Tiptap's normalised HTML, so callers can baseline "dirty". */
  onReady?: (html: string) => void;
  labelledBy?: string;
}) {
  const [panel, setPanel] = useState<Panel>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { rel: null, target: null },
        },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: "Start writing… Use H2 subheadings to structure the story." }),
    ],
    content: initialHtml || "",
    editorProps: {
      attributes: {
        class: "focus:outline-none",
        role: "textbox",
        "aria-multiline": "true",
        ...(labelledBy ? { "aria-labelledby": labelledBy } : {}),
      },
      handleKeyDown: (_view, event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          setPanel("link");
          return true;
        }
        return false;
      },
    },
    onCreate: ({ editor: e }) => onReady?.(e.getHTML()),
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });

  return (
    <div className="admin-prose overflow-hidden rounded-2xl border border-charcoal/15 bg-white focus-within:border-terracotta/60 focus-within:ring-2 focus-within:ring-terracotta/15">
      {editor ? (
        <>
          <Toolbar editor={editor} panel={panel} setPanel={setPanel} />
          {panel === "link" && <LinkPanel editor={editor} onClose={() => setPanel(null)} />}
          {panel === "image" && <ImagePanel editor={editor} onClose={() => setPanel(null)} />}
        </>
      ) : (
        <div className="h-[49px] border-b border-charcoal/10 bg-[#fbf9f5]" />
      )}
      <EditorContent editor={editor} />
      {!editor && <div className="min-h-[420px]" aria-hidden />}
    </div>
  );
}
