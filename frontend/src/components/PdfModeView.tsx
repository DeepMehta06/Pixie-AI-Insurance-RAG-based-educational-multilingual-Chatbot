import React, { useState, useRef, useCallback, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
    FileText, Upload, Send, X, Trash2,
    ChevronLeft, ChevronRight, BookOpen, Eye, EyeOff,
} from 'lucide-react';
import { usePdfModeStore } from '../stores/pdfModeStore';
import type { PdfMessage } from '../stores/pdfModeStore';
import type { PdfCitation } from '../types';
import { useAutoScroll } from '../hooks/useStreaming';

// ── Upload Zone ───────────────────────────────────────────────────────────────

function UploadZone() {
    const { uploadPdf, isUploading, uploadError } = usePdfModeStore();
    const [isDragging, setIsDragging] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback((file: File) => {
        if (file.type !== 'application/pdf') return;
        uploadPdf(file);
    }, [uploadPdf]);

    const onFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) handleFile(f);
        e.target.value = '';
    }, [handleFile]);

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) handleFile(f);
    }, [handleFile]);

    return (
        <div className="pdf-upload-zone-wrap">
            <div className="pdf-upload-header">
                <div className="pdf-upload-icon-ring">
                    <FileText size={28} />
                </div>
                <h2 className="pdf-upload-title">PDF Mode</h2>
                <p className="pdf-upload-subtitle">
                    Upload a PDF and ask questions about it. Answers are grounded exclusively
                    in your document with page-level citations.
                </p>
            </div>

            <div
                className={`pdf-drop-zone ${isDragging ? 'dragging' : ''} ${isUploading ? 'uploading' : ''}`}
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                onClick={() => !isUploading && fileRef.current?.click()}
            >
                <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf"
                    onChange={onFile}
                    style={{ display: 'none' }}
                />
                {isUploading ? (
                    <div className="pdf-upload-progress">
                        <div className="pdf-upload-spinner" />
                        <span>Parsing PDF…</span>
                    </div>
                ) : (
                    <>
                        <Upload size={22} className="pdf-drop-icon" />
                        <span className="pdf-drop-label">
                            {isDragging ? 'Release to upload' : 'Click or drag a PDF here'}
                        </span>
                        <span className="pdf-drop-hint">Max 50 MB · Any PDF document</span>
                    </>
                )}
            </div>

            {uploadError && (
                <div className="pdf-upload-error">
                    <strong>Upload failed:</strong> {uploadError}
                </div>
            )}

            <div className="pdf-upload-tips">
                <p className="pdf-tip-heading">Requirements</p>
                <ul className="pdf-tip-list">
                    <li>Ollama must be running: <code>ollama serve</code></li>
                    <li>phi3:latest must be pulled: <code>ollama pull phi3:latest</code></li>
                    <li>PDF must contain selectable text (not scanned images)</li>
                </ul>
            </div>
        </div>
    );
}

// ── Citation Bar ──────────────────────────────────────────────────────────────

interface CitationBarProps {
    citations: PdfCitation[];
    onCitationClick: (page: number) => void;
}

function CitationBar({ citations, onCitationClick }: CitationBarProps) {
    const [expanded, setExpanded] = useState<number | null>(null);

    if (!citations.length) return null;

    return (
        <div className="pdf-citation-bar">
            <div className="pdf-citation-bar-header">
                <BookOpen size={11} />
                <span>Sources used ({citations.length} excerpts)</span>
            </div>
            <div className="pdf-citation-chips">
                {citations.map(c => (
                    <div key={c.excerpt_index} className="pdf-citation-chip-wrap">
                        <button
                            className={`pdf-citation-chip ${expanded === c.excerpt_index ? 'active' : ''}`}
                            onClick={() => {
                                onCitationClick(c.page);
                                setExpanded(prev => prev === c.excerpt_index ? null : c.excerpt_index);
                            }}
                            title={`Go to page ${c.page}`}
                        >
                            <span className="pdf-citation-num">[{c.excerpt_index}]</span>
                            <span className="pdf-citation-label">
                                {c.section ? c.section.slice(0, 28) : `Page ${c.page}`}
                            </span>
                            {c.page > 0 && (
                                <span className="pdf-citation-page">p.{c.page}</span>
                            )}
                        </button>
                        {expanded === c.excerpt_index && (
                            <div className="pdf-citation-snippet">
                                <p>{c.snippet}{c.snippet.length >= 200 ? '…' : ''}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Message Bubble (PDF mode) ─────────────────────────────────────────────────

interface PdfMessageBubbleProps {
    msg: PdfMessage;
    onCitationClick: (page: number) => void;
}

function PdfMessageBubble({ msg, onCitationClick }: PdfMessageBubbleProps) {
    if (msg.role === 'user') {
        return (
            <div className="pdf-msg pdf-msg-user">
                <div className="pdf-msg-bubble pdf-msg-bubble-user">
                    {msg.content}
                </div>
            </div>
        );
    }

    return (
        <div className="pdf-msg pdf-msg-assistant">
            <div className="pdf-msg-assistant-wrap">
                <div className={`pdf-msg-bubble pdf-msg-bubble-assistant ${msg.isError ? 'pdf-msg-error' : ''}`}>
                    {msg.content ? (
                        <ReactMarkdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                        >
                            {msg.content}
                        </ReactMarkdown>
                    ) : msg.isStreaming ? (
                        <span className="pdf-thinking-dot" />
                    ) : null}
                    {msg.isStreaming && msg.content && (
                        <span className="pdf-cursor" />
                    )}
                </div>
                {!msg.isStreaming && msg.citations && msg.citations.length > 0 && (
                    <CitationBar
                        citations={msg.citations}
                        onCitationClick={onCitationClick}
                    />
                )}
            </div>
        </div>
    );
}

// ── PDF Page Viewer ───────────────────────────────────────────────────────────

interface PdfViewerPanelProps {
    sessionId: string;
    totalPages: number;
    currentPage: number;
    onPageChange: (page: number) => void;
    onClose: () => void;
}

function PdfViewerPanel({ sessionId, totalPages, currentPage, onPageChange, onClose }: PdfViewerPanelProps) {
    const [imgLoading, setImgLoading] = useState(true);
    const [imgError, setImgError] = useState(false);
    const [inputVal, setInputVal] = useState(String(currentPage));

    useEffect(() => {
        setInputVal(String(currentPage));
        setImgLoading(true);
        setImgError(false);
    }, [currentPage]);

    const imgSrc = `/api/pdf-mode/session/${sessionId}/page/${currentPage}`;

    const goTo = useCallback((p: number) => {
        const clamped = Math.max(1, Math.min(totalPages || 9999, p));
        onPageChange(clamped);
    }, [totalPages, onPageChange]);

    const commitInput = useCallback(() => {
        const n = parseInt(inputVal, 10);
        if (!isNaN(n)) goTo(n);
        else setInputVal(String(currentPage));
    }, [inputVal, currentPage, goTo]);

    return (
        <div className="pdf-viewer-panel">
            {/* Viewer topbar */}
            <div className="pdf-viewer-topbar">
                <div className="pdf-viewer-nav">
                    <button
                        className="pdf-viewer-nav-btn"
                        onClick={() => goTo(currentPage - 1)}
                        disabled={currentPage <= 1}
                        title="Previous page"
                    >
                        <ChevronLeft size={14} />
                    </button>
                    <div className="pdf-viewer-page-input-wrap">
                        <input
                            className="pdf-viewer-page-input"
                            value={inputVal}
                            onChange={e => setInputVal(e.target.value)}
                            onBlur={commitInput}
                            onKeyDown={e => { if (e.key === 'Enter') commitInput(); }}
                            type="number"
                            min={1}
                            max={totalPages || undefined}
                        />
                        {totalPages > 0 && (
                            <span className="pdf-viewer-page-total"> / {totalPages}</span>
                        )}
                    </div>
                    <button
                        className="pdf-viewer-nav-btn"
                        onClick={() => goTo(currentPage + 1)}
                        disabled={totalPages > 0 && currentPage >= totalPages}
                        title="Next page"
                    >
                        <ChevronRight size={14} />
                    </button>
                </div>
                <button className="pdf-viewer-close-btn" onClick={onClose} title="Close viewer">
                    <X size={13} />
                </button>
            </div>

            {/* Page image */}
            <div className="pdf-viewer-canvas">
                {imgLoading && !imgError && (
                    <div className="pdf-viewer-loading">
                        <div className="pdf-upload-spinner" />
                        <span>Rendering page {currentPage}…</span>
                    </div>
                )}
                {imgError && (
                    <div className="pdf-viewer-error">
                        <FileText size={24} />
                        <span>Could not render page {currentPage}</span>
                    </div>
                )}
                <img
                    key={imgSrc}
                    src={imgSrc}
                    alt={`PDF page ${currentPage}`}
                    className="pdf-viewer-img"
                    style={{ opacity: imgLoading || imgError ? 0 : 1 }}
                    onLoad={() => { setImgLoading(false); setImgError(false); }}
                    onError={() => { setImgLoading(false); setImgError(true); }}
                />
            </div>
        </div>
    );
}

// ── Chat Input ────────────────────────────────────────────────────────────────

function PdfChatInput() {
    const { isStreaming, sendQuery, session } = usePdfModeStore();
    const [query, setQuery] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    }, [query]);

    const send = useCallback(() => {
        if (query.trim() && !isStreaming && session) {
            sendQuery(query.trim());
            setQuery('');
        }
    }, [query, isStreaming, sendQuery, session]);

    const onKey = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    }, [send]);

    return (
        <div className="pdf-chat-input-area">
            <div className="pdf-chat-input-container">
                <div className="pdf-chat-input-wrapper">
                    <textarea
                        ref={textareaRef}
                        className="pdf-chat-textarea"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onKeyDown={onKey}
                        placeholder="Ask anything about this document…"
                        rows={1}
                        disabled={isStreaming || !session}
                    />
                    <button
                        className="pdf-send-btn"
                        onClick={send}
                        disabled={!query.trim() || isStreaming || !session}
                        title="Send (Enter)"
                    >
                        <Send size={15} />
                    </button>
                </div>
                <div className="pdf-chat-input-meta">
                    <span style={{ color: isStreaming ? 'var(--ns-accent)' : undefined }}>
                        {isStreaming ? 'Generating answer…' : 'Enter to send · Shift+Enter for newline'}
                    </span>
                    <span className="pdf-model-badge">phi3:latest · Ollama</span>
                </div>
            </div>
        </div>
    );
}

// ── Main PDF Mode View ────────────────────────────────────────────────────────

export default function PdfModeView() {
    const {
        session, messages, isStreaming, statusMessage,
        clearChat, exitPdfMode, uploadPdf,
        viewerPage, viewerOpen, setViewerPage, toggleViewer,
    } = usePdfModeStore();
    const scrollRef = useAutoScroll();
    const fileRef = useRef<HTMLInputElement>(null);

    const onSwapFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f?.type === 'application/pdf') uploadPdf(f);
        e.target.value = '';
    }, [uploadPdf]);

    const handleCitationClick = useCallback((page: number) => {
        if (page > 0) {
            setViewerPage(page);
            if (!viewerOpen) toggleViewer();
        }
    }, [setViewerPage, viewerOpen, toggleViewer]);

    if (!session) {
        return <UploadZone />;
    }

    return (
        <div className="pdf-mode-layout">
            {/* Top bar */}
            <div className="pdf-mode-topbar">
                <div className="pdf-topbar-left">
                    <FileText size={14} style={{ color: 'var(--ns-accent)', flexShrink: 0 }} />
                    <div className="pdf-topbar-info">
                        <span className="pdf-topbar-title">{session.title}</span>
                        <span className="pdf-topbar-meta">
                            {session.total_pages > 0 ? `${session.total_pages} pages · ` : ''}
                            {session.chunk_count} sections indexed
                        </span>
                    </div>
                </div>
                <div className="pdf-topbar-actions">
                    <button
                        className={`pdf-topbar-btn ${viewerOpen ? 'pdf-topbar-btn-active' : ''}`}
                        onClick={toggleViewer}
                        title={viewerOpen ? 'Hide PDF viewer' : 'Show PDF viewer'}
                    >
                        {viewerOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                        <span>{viewerOpen ? 'Hide PDF' : 'View PDF'}</span>
                    </button>
                    <button
                        className="pdf-topbar-btn"
                        onClick={() => fileRef.current?.click()}
                        title="Upload a different PDF"
                    >
                        <Upload size={13} />
                        <span>Swap PDF</span>
                    </button>
                    <input ref={fileRef} type="file" accept=".pdf" onChange={onSwapFile} style={{ display: 'none' }} />
                    {messages.length > 0 && (
                        <button
                            className="pdf-topbar-btn"
                            onClick={clearChat}
                            title="Clear chat"
                            disabled={isStreaming}
                        >
                            <Trash2 size={13} />
                            <span>Clear</span>
                        </button>
                    )}
                    <button
                        className="pdf-topbar-btn pdf-topbar-btn-exit"
                        onClick={exitPdfMode}
                        title="Exit PDF Mode"
                    >
                        <X size={13} />
                        <span>Exit PDF Mode</span>
                    </button>
                </div>
            </div>

            {/* Content area — chat + optional viewer */}
            <div className="pdf-content-area">
                {/* Chat column */}
                <div className="pdf-chat-column">
                    <div className="pdf-messages-area">
                        {messages.length === 0 ? (
                            <PdfWelcome title={session.title} />
                        ) : (
                            <div className="pdf-messages-list">
                                {messages.map(msg => (
                                    <PdfMessageBubble
                                        key={msg.id}
                                        msg={msg}
                                        onCitationClick={handleCitationClick}
                                    />
                                ))}
                                {statusMessage && (
                                    <div className="pdf-status-row">
                                        <div className="status-dot" />
                                        {statusMessage}
                                    </div>
                                )}
                                <div ref={scrollRef} />
                            </div>
                        )}
                    </div>
                    <PdfChatInput />
                </div>

                {/* PDF Viewer column */}
                {viewerOpen && (
                    <PdfViewerPanel
                        sessionId={session.session_id}
                        totalPages={session.total_pages}
                        currentPage={viewerPage}
                        onPageChange={setViewerPage}
                        onClose={toggleViewer}
                    />
                )}
            </div>
        </div>
    );
}

// ── Welcome state for loaded PDF ──────────────────────────────────────────────

function PdfWelcome({ title }: { title: string }) {
    const { sendQuery } = usePdfModeStore();
    const starters = [
        'Summarize the key findings of this document',
        'What is the main methodology described?',
        'What are the conclusions and recommendations?',
        'List the most important data, statistics, or results',
        'What problem does this document address?',
        'Are there any limitations mentioned by the authors?',
    ];

    return (
        <div className="pdf-welcome">
            <div className="pdf-welcome-icon">
                <FileText size={26} />
            </div>
            <h2 className="pdf-welcome-title">{title}</h2>
            <p className="pdf-welcome-subtitle">
                PDF loaded and indexed. Ask any question — answers will include page citations you can click to view.
            </p>
            <div className="pdf-starter-grid">
                {starters.map((s, i) => (
                    <button key={i} className="pdf-starter-btn" onClick={() => sendQuery(s)}>
                        {s}
                    </button>
                ))}
            </div>
        </div>
    );
}
