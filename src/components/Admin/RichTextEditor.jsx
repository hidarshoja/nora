import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useRef } from "react";
import {
  HiBold,
  HiItalic,
  HiUnderline,
  HiListBullet,
  HiNumberedList,
  HiChatBubbleBottomCenterText,
} from "react-icons/hi2";

function ToolbarButton({ active, disabled, onClick, children, label }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex size-8 items-center justify-center rounded-lg transition ${
        active
          ? "bg-[#3E4095] text-white"
          : "text-slate-600 hover:bg-slate-100 hover:text-[#3E4095]"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

function normalizeHtml(html) {
  if (!html || html === "<p></p>") return "";
  return html;
}

export default function RichTextEditor({
  value = "",
  onChange,
  placeholder = "توضیحات محصول را بنویسید...",
}) {
  const lastEmitted = useRef(normalizeHtml(value));

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        code: false,
      }),
      Heading.configure({
        levels: [1, 2, 3, 4, 5, 6],
      }),
      Underline,
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "tiptap max-w-none min-h-[160px] px-4 py-3 text-sm leading-7 text-slate-700 outline-none focus:outline-none",
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = normalizeHtml(current.getHTML());
      lastEmitted.current = html;
      onChange?.(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const next = normalizeHtml(value);
    if (next === lastEmitted.current) return;
    if (next === normalizeHtml(editor.getHTML())) {
      lastEmitted.current = next;
      return;
    }
    lastEmitted.current = next;
    editor.commands.setContent(next || "", { emitUpdate: false });
  }, [value, editor]);

  if (!editor) return null;

  const applyHeading = (level) => {
    editor.chain().focus().toggleHeading({ level }).run();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 transition focus-within:border-[#3E4095] focus-within:ring-2 focus-within:ring-[#3E4095]/20">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50 px-2 py-1.5">
        {[1, 2, 3, 4, 5, 6].map((level) => (
          <ToolbarButton
            key={level}
            label={`عنوان H${level}`}
            active={editor.isActive("heading", { level })}
            onClick={() => applyHeading(level)}
          >
            <span className="text-[11px] font-bold leading-none">H{level}</span>
          </ToolbarButton>
        ))}
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarButton
          label="ضخیم"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <HiBold className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="ایتالیک"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <HiItalic className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="زیرخط"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <HiUnderline className="size-4" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarButton
          label="لیست نقطه‌ای"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <HiListBullet className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="لیست شماره‌دار"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <HiNumberedList className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="نقل‌قول"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <HiChatBubbleBottomCenterText className="size-4" />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
      <style>{`
        .tiptap p.is-editor-empty:first-child::before,
        .tiptap p.is-empty:first-child::before {
          color: #94a3b8;
          content: attr(data-placeholder);
          float: right;
          height: 0;
          pointer-events: none;
        }
        .tiptap h1 {
          font-size: 1.75rem;
          font-weight: 800;
          line-height: 1.4;
          margin: 0.75rem 0 0.5rem;
          color: #1e293b;
        }
        .tiptap h2 {
          font-size: 1.5rem;
          font-weight: 800;
          line-height: 1.4;
          margin: 0.7rem 0 0.45rem;
          color: #1e293b;
        }
        .tiptap h3 {
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.45;
          margin: 0.65rem 0 0.4rem;
          color: #1e293b;
        }
        .tiptap h4 {
          font-size: 1.1rem;
          font-weight: 700;
          line-height: 1.5;
          margin: 0.55rem 0 0.35rem;
          color: #1e293b;
        }
        .tiptap h5 {
          font-size: 1rem;
          font-weight: 600;
          line-height: 1.5;
          margin: 0.45rem 0 0.3rem;
          color: #334155;
        }
        .tiptap h6 {
          font-size: 0.875rem;
          font-weight: 600;
          line-height: 1.5;
          margin: 0.4rem 0 0.25rem;
          color: #475569;
        }
        .tiptap p {
          margin: 0.5rem 0;
        }
        .tiptap ul {
          list-style: disc;
          padding-right: 1.25rem;
          margin: 0.5rem 0;
        }
        .tiptap ol {
          list-style: decimal;
          padding-right: 1.25rem;
          margin: 0.5rem 0;
        }
        .tiptap blockquote {
          border-right: 4px solid rgba(62, 64, 149, 0.3);
          padding-right: 0.75rem;
          color: #64748b;
          margin: 0.5rem 0;
        }
      `}</style>
    </div>
  );
}
