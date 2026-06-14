/* Zustand store for PDF Mode state */

import { create } from 'zustand';
import { uploadPdfMode, streamPdfChat, closePdfSession } from '../lib/api';
import type { PdfCitation } from '../types';

function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export interface PdfMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    citations?: PdfCitation[];
    isStreaming?: boolean;
    isError?: boolean;
}

export interface PdfSessionInfo {
    session_id: string;
    title: string;
    filename: string;
    total_pages: number;
    chunk_count: number;
}

interface PdfModeState {
    isActive: boolean;
    session: PdfSessionInfo | null;
    messages: PdfMessage[];
    isUploading: boolean;
    uploadError: string | null;
    isStreaming: boolean;
    statusMessage: string | null;
    // PDF viewer state
    viewerPage: number;
    viewerOpen: boolean;

    enterPdfMode: () => void;
    exitPdfMode: () => void;
    uploadPdf: (file: File) => Promise<void>;
    sendQuery: (query: string) => Promise<void>;
    clearChat: () => void;
    setViewerPage: (page: number) => void;
    toggleViewer: () => void;
}

export const usePdfModeStore = create<PdfModeState>((set, get) => ({
    isActive: false,
    session: null,
    messages: [],
    isUploading: false,
    uploadError: null,
    isStreaming: false,
    statusMessage: null,
    viewerPage: 1,
    viewerOpen: false,

    enterPdfMode: () => set({ isActive: true }),

    exitPdfMode: () => {
        const { session } = get();
        if (session) closePdfSession(session.session_id).catch(() => {});
        set({
            isActive: false,
            session: null,
            messages: [],
            isUploading: false,
            uploadError: null,
            isStreaming: false,
            statusMessage: null,
            viewerPage: 1,
            viewerOpen: false,
        });
    },

    uploadPdf: async (file: File) => {
        set({ isUploading: true, uploadError: null, statusMessage: 'Parsing PDF...' });
        try {
            const info = await uploadPdfMode(file);
            set({
                session: info,
                messages: [],
                isUploading: false,
                statusMessage: null,
                viewerPage: 1,
            });
        } catch (err) {
            set({
                isUploading: false,
                uploadError: (err as Error).message,
                statusMessage: null,
            });
        }
    },

    sendQuery: async (query: string) => {
        const { isStreaming, session } = get();
        if (isStreaming || !query.trim() || !session) return;

        const userMsg: PdfMessage = { id: uid(), role: 'user', content: query.trim() };
        const assistantMsg: PdfMessage = { id: uid(), role: 'assistant', content: '', isStreaming: true };

        set(s => ({
            messages: [...s.messages, userMsg, assistantMsg],
            isStreaming: true,
            statusMessage: 'Searching document...',
        }));

        let pendingCitations: PdfCitation[] | undefined;

        try {
            for await (const { event, data } of streamPdfChat(session.session_id, query.trim())) {
                if (event === 'pdf_status') {
                    set({ statusMessage: data.message as string });

                } else if (event === 'pdf_citations') {
                    pendingCitations = data.citations as PdfCitation[];

                } else if (event === 'pdf_token') {
                    set(s => {
                        const msgs = [...s.messages];
                        const last = msgs[msgs.length - 1];
                        if (last?.role === 'assistant') {
                            msgs[msgs.length - 1] = {
                                ...last,
                                content: last.content + (data.token as string),
                                citations: pendingCitations,
                            };
                        }
                        return { messages: msgs, statusMessage: null };
                    });

                } else if (event === 'pdf_done') {
                    const finalCitations = (data.citations as PdfCitation[] | undefined) ?? pendingCitations;
                    set(s => {
                        const msgs = [...s.messages];
                        const last = msgs[msgs.length - 1];
                        if (last?.role === 'assistant') {
                            msgs[msgs.length - 1] = {
                                ...last,
                                content: (data.full_text as string) || last.content,
                                citations: finalCitations,
                                isStreaming: false,
                            };
                        }
                        return { messages: msgs };
                    });

                } else if (event === 'error') {
                    set(s => {
                        const msgs = [...s.messages];
                        const last = msgs[msgs.length - 1];
                        if (last?.role === 'assistant') {
                            msgs[msgs.length - 1] = {
                                ...last,
                                content: `**Error:** ${data.message}`,
                                isStreaming: false,
                                isError: true,
                            };
                        }
                        return { messages: msgs };
                    });
                }
            }
        } catch (err) {
            set(s => {
                const msgs = [...s.messages];
                const last = msgs[msgs.length - 1];
                if (last?.role === 'assistant') {
                    msgs[msgs.length - 1] = {
                        ...last,
                        content: `**Connection error:** ${(err as Error).message}`,
                        isStreaming: false,
                        isError: true,
                    };
                }
                return { messages: msgs };
            });
        } finally {
            set({ isStreaming: false, statusMessage: null });
        }
    },

    clearChat: () => set({ messages: [] }),

    setViewerPage: (page: number) => set({ viewerPage: page }),

    toggleViewer: () => set(s => ({ viewerOpen: !s.viewerOpen })),
}));
