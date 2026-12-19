import React, { useRef, useEffect, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Link2,
  Unlink,
  Quote,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  RemoveFormatting,
  Undo2,
  Redo2,
  Code2,
  Eye,
  Pilcrow,
} from 'lucide-react';
import { sanitizeHtml } from '../lib/sanitizeHtml';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  compact?: boolean;
  label?: string;
}

const COLOR_SWATCHES = [
  { label: 'Forest Ink', value: '#1b2621' },
  { label: 'Botanical Sage', value: '#2f6652' },
  { label: 'Terracotta', value: '#d47a53' },
  { label: 'Warm Stone', value: '#59645e' },
];

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write formatted content here...',
  minHeight = 110,
  compact = false,
  label,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isFocusedRef = useRef(false);
  const [sourceMode, setSourceMode] = useState(false);

  // Sync external value changes when editor is not actively focused
  useEffect(() => {
    if (sourceMode) return;
    const el = editorRef.current;
    if (!el || isFocusedRef.current) return;
    const nextHtml = sanitizeHtml(value);
    if (el.innerHTML !== nextHtml) {
      el.innerHTML = nextHtml;
    }
  }, [value, sourceMode]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML);
  };

  const exec = (command: string, commandValue?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    try {
      document.execCommand(command, false, commandValue);
    } catch {
      // gracefully ignore unsupported browser execCommand
    }
    emitChange();
  };

  const handleLink = () => {
    if (sourceMode) return;
    const url = window.prompt('Enter link URL (https://...):', 'https://');
    if (!url || !url.trim()) return;
    const trimmed = url.trim();
    const safeUrl = /^(https?:|mailto:|tel:|\/)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
    exec('createLink', safeUrl);
  };

  const toggleSourceMode = () => {
    if (sourceMode) {
      setSourceMode(false);
      // After switching back to visual, sync DOM on next paint
      requestAnimationFrame(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = sanitizeHtml(value);
        }
      });
    } else {
      setSourceMode(true);
    }
  };

  const toolBtn =
    'w-[26px] h-[26px] rounded-lg flex items-center justify-center text-forest/75 hover:bg-sage-mist hover:text-sage-deep transition-colors disabled:opacity-35 shrink-0';

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-forest">{label}</label>
      )}
      <div className="rounded-[1.35rem] border border-sage/16 bg-[#fbfaf7] overflow-hidden shadow-[inset_0_1px_3px_rgba(27,38,33,0.04)] focus-within:border-sage focus-within:ring-4 focus-within:ring-sage/12 transition-all">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 bg-white/90 border-b border-sage/12">
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('bold')}
            title="Bold"
            className={toolBtn}
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('italic')}
            title="Italic"
            className={toolBtn}
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('underline')}
            title="Underline"
            className={toolBtn}
          >
            <Underline className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('strikeThrough')}
            title="Strikethrough"
            className={toolBtn}
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-sage/15 mx-1" />

          {!compact && (
            <>
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('formatBlock', 'P')}
                title="Paragraph"
                className={toolBtn}
              >
                <Pilcrow className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('formatBlock', 'H2')}
                title="Heading 2"
                className={toolBtn}
              >
                <Heading2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('formatBlock', 'H3')}
                title="Heading 3"
                className={toolBtn}
              >
                <Heading3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('formatBlock', 'BLOCKQUOTE')}
                title="Blockquote"
                className={toolBtn}
              >
                <Quote className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-sage/15 mx-1" />
            </>
          )}

          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('insertUnorderedList')}
            title="Bullet List"
            className={toolBtn}
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('insertOrderedList')}
            title="Numbered List"
            className={toolBtn}
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>

          {!compact && (
            <>
              <span className="w-px h-4 bg-sage/15 mx-1" />
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('justifyLeft')}
                title="Align Left"
                className={toolBtn}
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('justifyCenter')}
                title="Align Center"
                className={toolBtn}
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={sourceMode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => exec('justifyRight')}
                title="Align Right"
                className={toolBtn}
              >
                <AlignRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <span className="w-px h-4 bg-sage/15 mx-1" />

          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleLink}
            title="Insert Link"
            className={toolBtn}
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('unlink')}
            title="Remove Link"
            className={toolBtn}
          >
            <Unlink className="w-3.5 h-3.5" />
          </button>

          {/* Brand Color Swatches */}
          {!compact && (
            <>
              <span className="w-px h-4 bg-sage/15 mx-1" />
              <div className="flex items-center gap-1 px-0.5">
                {COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    disabled={sourceMode}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => exec('foreColor', sw.value)}
                    title={`Text Color: ${sw.label}`}
                    style={{ backgroundColor: sw.value }}
                    className="w-4 h-4 rounded-full border border-black/10 hover:scale-110 transition-transform disabled:opacity-35"
                  />
                ))}
              </div>
            </>
          )}

          <span className="w-px h-4 bg-sage/15 mx-1" />

          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('undo')}
            title="Undo"
            className={toolBtn}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('redo')}
            title="Redo"
            className={toolBtn}
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={sourceMode}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec('removeFormat')}
            title="Clear Formatting"
            className={toolBtn}
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleSourceMode}
            title={sourceMode ? 'Switch to Visual WYSIWYG' : 'Edit Raw HTML'}
            className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
              sourceMode
                ? 'bg-sage text-white'
                : 'bg-oat text-stone hover:bg-sage-mist hover:text-sage-deep'
            }`}
          >
            {sourceMode ? <Eye className="w-3 h-3" /> : <Code2 className="w-3 h-3" />}
            <span>{sourceMode ? 'Visual' : 'HTML'}</span>
          </button>
        </div>

        {/* Editable Body */}
        {sourceMode ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            style={{ minHeight }}
            placeholder={placeholder}
            className="w-full px-4 py-3 text-xs font-mono bg-forest text-cream/90 focus:outline-none resize-y leading-relaxed"
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-placeholder={placeholder}
            style={{ minHeight }}
            onFocus={() => {
              isFocusedRef.current = true;
            }}
            onBlur={() => {
              isFocusedRef.current = false;
              emitChange();
            }}
            onInput={emitChange}
            className="rich-editor-surface rich-content px-4 py-3 text-sm text-forest leading-relaxed focus:outline-none bg-white/60 overflow-y-auto"
          />
        )}
      </div>
    </div>
  );
}
