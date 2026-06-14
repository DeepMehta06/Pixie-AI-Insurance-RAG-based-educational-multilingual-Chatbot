import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, FileText } from 'lucide-react';
import 'katex/dist/katex.min.css';
import { useChatStore } from './stores/chatStore';
import { useEvidenceStore } from './stores/evidenceStore';
import { usePdfModeStore } from './stores/pdfModeStore';
import { useLanguageStore, type LanguageCode } from './stores/languageStore';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import EvidencePanel from './components/EvidencePanel';
import QueryInput from './components/QueryInput';
import PdfModeView from './components/PdfModeView';
import LanguageSelector from './components/LanguageSelector';

function App() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    const {
        conversationId, conversations, messages,
        isStreaming, pipelineStatus, currentIntent,
        evidenceData, uploadStatus,
        newConversation, loadConversations, loadConversation,
        sendMessage, handleUpload,
    } = useChatStore();

    const {
        isOpen: evidenceOpen,
        open: openEvidence,
        toggle: toggleEvidence,
        highlightCitation,
    } = useEvidenceStore();

    const { isActive: pdfModeActive, enterPdfMode } = usePdfModeStore();
    const { language, setLanguage } = useLanguageStore();

    useEffect(() => { loadConversations(); }, []);

    useEffect(() => {
        if (evidenceData && evidenceData.rows.length > 0) openEvidence();
    }, [evidenceData]);

    const onCitationClick = (num: string) => {
        highlightCitation(num);
        openEvidence();
    };

    const handleSend = (query: string, recencyFilter?: string) => {
        sendMessage(query, recencyFilter);
    };

    // Show language selector on first visit (language === null)
    if (language === null) {
        return <LanguageSelector onSelect={(code: LanguageCode) => setLanguage(code)} />;
    }

    return (
        <div className="app-layout">
            <Sidebar
                collapsed={sidebarCollapsed}
                conversations={conversations}
                activeId={conversationId}
                onNewChat={newConversation}
                onSelect={loadConversation}
            />

            <div className="main-chat">
                {/* Topbar */}
                <div className="chat-topbar">
                    <div className="topbar-left">
                        <button
                            className="toggle-sidebar-btn"
                            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        >
                            {sidebarCollapsed
                                ? <PanelLeftOpen size={16} />
                                : <PanelLeftClose size={16} />
                            }
                        </button>

                        <div className="topbar-divider" />

                        <span className="topbar-brand">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/>
                                <path d="M9 12l2 2 4-4"/>
                            </svg>
                            Pixie
                        </span>

                        {currentIntent && (
                            <span className="intent-pill" data-intent={currentIntent}>{currentIntent.replace(/_/g, ' ')}</span>
                        )}

                        {uploadStatus && (
                            <span style={{
                                fontSize: 11,
                                color: uploadStatus.startsWith('Failed')
                                    ? 'var(--ns-danger)'
                                    : 'var(--ns-success)',
                                marginLeft: 4,
                                letterSpacing: '-0.01em',
                            }}>
                                {uploadStatus}
                            </span>
                        )}
                    </div>

                    <div className="topbar-right">
                        {!pdfModeActive && (
                            <button
                                className="pdf-mode-toggle-btn"
                                onClick={enterPdfMode}
                                title="Open PDF Mode — chat with a specific policy document"
                            >
                                <FileText size={13} />
                                <span>PDF Mode</span>
                            </button>
                        )}
                        <button
                            className="toggle-evidence-btn"
                            onClick={toggleEvidence}
                            title={evidenceOpen ? 'Hide sources panel' : 'Show sources panel'}
                        >
                            {evidenceOpen
                                ? <PanelRightClose size={16} />
                                : <PanelRightOpen size={16} />
                            }
                        </button>
                    </div>
                </div>

                {pdfModeActive ? (
                    <PdfModeView />
                ) : (
                    <>
                        <ChatArea
                            messages={messages}
                            pipelineStatus={pipelineStatus}
                            onSend={handleSend}
                            onCitationClick={onCitationClick}
                        />
                        <QueryInput
                            onSend={handleSend}
                            onUpload={handleUpload}
                            isStreaming={isStreaming}
                            currentIntent={currentIntent}
                        />
                    </>
                )}
            </div>

            <EvidencePanel evidenceData={evidenceData} />
        </div>
    );
}

createRoot(document.getElementById('root')!).render(<App />);
