import React from 'react';
import { Shield, AlertCircle, HelpCircle, Scale, FileText, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLanguageStore } from '../stores/languageStore';
import { getTranslations, type StarterCard } from '../lib/translations';

const ICON_MAP: Record<StarterCard['iconName'], LucideIcon> = {
    Shield, AlertCircle, HelpCircle, Scale, FileText, Search,
};

interface Props {
    onSend: (query: string) => void;
}

export default function WelcomeScreen({ onSend }: Props) {
    const { language } = useLanguageStore();
    const t = getTranslations(language);

    return (
        <div className="welcome-state">
            <div className="welcome-logo-wrap">
                <div className="welcome-logo">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.5"
                        strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/>
                        <path d="M9 12l2 2 4-4"/>
                    </svg>
                </div>
            </div>

            <h1 className="welcome-title">Pixie</h1>
            <p className="welcome-subtitle">{t.welcomeSubtitle}</p>

            <div className="pixie-disclaimer-banner">
                <span className="pixie-disclaimer-icon">⚠</span>
                <span>{t.welcomeDisclaimer}</span>
            </div>

            <div className="starter-grid">
                {t.starters.map((s, i) => {
                    const Icon = ICON_MAP[s.iconName];
                    return (
                        <button key={i} className="starter-card" onClick={() => onSend(s.text)}>
                            <div className="starter-card-label">
                                <Icon size={9} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                                {s.label}
                            </div>
                            <div className="starter-card-text">{s.text}</div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
