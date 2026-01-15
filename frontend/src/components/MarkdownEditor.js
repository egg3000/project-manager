import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './MarkdownEditor.css';

function MarkdownEditor({ value, onChange }) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="markdown-editor">
      <div className="editor-toolbar">
        <button
          type="button"
          className={`toolbar-btn ${!showPreview ? 'active' : ''}`}
          onClick={() => setShowPreview(false)}
        >
          Write
        </button>
        <button
          type="button"
          className={`toolbar-btn ${showPreview ? 'active' : ''}`}
          onClick={() => setShowPreview(true)}
        >
          Preview
        </button>
      </div>
      
      {showPreview ? (
        <div className="editor-preview">
          <ReactMarkdown>{value || ''}</ReactMarkdown>
        </div>
      ) : (
        <textarea
          className="editor-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write in Markdown..."
        />
      )}
      
      <div className="editor-help">
        <small>
          Supports Markdown: **bold**, *italic*, [link](url), # Heading, - List
        </small>
      </div>
    </div>
  );
}

export default MarkdownEditor;
