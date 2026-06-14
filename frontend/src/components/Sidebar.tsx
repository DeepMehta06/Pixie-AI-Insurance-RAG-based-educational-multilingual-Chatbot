import React from 'react';
import { Plus, Globe } from 'lucide-react';
import type { Conversation } from '../types';
import { useLanguageStore } from '../stores/languageStore';
import { getTranslations } from '../lib/translations';

interface Props {
    collapsed: boolean;
    conversations: Conversation[];
    activeId: string;
    onNewChat: () => void;
    onSelect: (id: string) => void;
}

export default function Sidebar({ collapsed, conversations, activeId, onNewChat, onSelect }: Props) {
    const { language, resetLanguage } = useLanguageStore();
    const t = getTranslations(language);

    const GROUP_KEYS = ['Today', 'Yesterday', 'Last 7 days', 'Earlier'] as const;
    const GROUP_LABELS: Record<typeof GROUP_KEYS[number], string> = {
        'Today':      t.groupToday,
        'Yesterday':  t.groupYesterday,
        'Last 7 days': t.groupLast7,
        'Earlier':    t.groupEarlier,
    };

    const grouped = groupByRecency(conversations);

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/>
                            <path d="M9 12l2 2 4-4"/>
                        </svg>
                    </div>
                    <span className="sidebar-brand-name">Pixie</span>
                    <span className="sidebar-brand-badge">Beta</span>
                </div>

                <button className="new-chat-btn" onClick={onNewChat}>
                    <Plus size={14} />
                    {t.newQuestion}
                </button>
            </div>

            <div className="sidebar-conversations">
                {GROUP_KEYS.map(key => {
                    const convs = grouped[key];
                    if (!convs || convs.length === 0) return null;
                    return (
                        <div key={key}>
                            <div className="conv-group-label">{GROUP_LABELS[key]}</div>
                            {convs.map(c => (
                                <div
                                    key={c.conversation_id}
                                    className={`conv-item ${c.conversation_id === activeId ? 'active' : ''}`}
                                    onClick={() => onSelect(c.conversation_id)}
                                    title={c.title || 'New conversation'}
                                >
                                    {c.title || 'New conversation'}
                                </div>
                            ))}
                        </div>
                    );
                })}
                {conversations.length === 0 && (
                    <div className="sidebar-empty">{t.noConversations}</div>
                )}
            </div>

            <div className="sidebar-footer">
                <span>{t.sidebarFooter}</span>
                <button
                    className="lang-change-btn"
                    onClick={resetLanguage}
                    title={t.changeLang}
                >
                    <Globe size={12} />
                    {t.changeLang}
                </button>
            </div>
        </aside>
    );
}

function groupByRecency(convs: Conversation[]) {
    const now = Date.now();
    const groups: Record<string, Conversation[]> = {
        Today: [], Yesterday: [], 'Last 7 days': [], Earlier: [],
    };

    convs.forEach(c => {
        const diff = Math.floor((now - new Date(c.updated_at || c.created_at).getTime()) / 86_400_000);
        if (diff === 0)      groups['Today'].push(c);
        else if (diff === 1) groups['Yesterday'].push(c);
        else if (diff <= 7)  groups['Last 7 days'].push(c);
        else                 groups['Earlier'].push(c);
    });

    return groups;
}
