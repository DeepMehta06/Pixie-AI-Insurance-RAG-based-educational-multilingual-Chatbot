import React, { useState } from 'react';
import { LANGUAGES, type LanguageCode } from '../stores/languageStore';

interface Props {
    onSelect: (code: LanguageCode) => void;
}

export default function LanguageSelector({ onSelect }: Props) {
    const [selected, setSelected] = useState<LanguageCode | null>(null);

    return (
        <div className="lang-overlay">
            <div className="lang-card">
                {/* Logo */}
                <div className="lang-logo">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.5"
                        strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/>
                        <path d="M9 12l2 2 4-4"/>
                    </svg>
                </div>

                <h1 className="lang-brand">Pixie</h1>
                <p className="lang-tagline">Insurance Education Guide · भारत</p>

                <div className="lang-divider" />

                <h2 className="lang-title">
                    Choose your preferred language
                    <span className="lang-title-native"> · अपनी भाषा चुनें</span>
                </h2>
                <p className="lang-subtitle">
                    Pixie will explain insurance in the language you understand best
                </p>

                <div className="lang-grid">
                    {LANGUAGES.map(lang => (
                        <button
                            key={lang.code}
                            className={`lang-option ${selected === lang.code ? 'selected' : ''}`}
                            onClick={() => setSelected(lang.code)}
                            dir={lang.code === 'ur' ? 'rtl' : 'ltr'}
                        >
                            <span className="lang-native">{lang.nativeName}</span>
                            <span className="lang-english">{lang.englishName}</span>
                            {selected === lang.code && (
                                <span className="lang-check" aria-hidden>✓</span>
                            )}
                        </button>
                    ))}
                </div>

                <button
                    className="lang-continue-btn"
                    disabled={!selected}
                    onClick={() => selected && onSelect(selected)}
                >
                    {selected
                        ? `Continue in ${LANGUAGES.find(l => l.code === selected)?.nativeName}`
                        : 'Select a language to continue'}
                </button>

                <p className="lang-note">
                    You can change this anytime from the sidebar.
                </p>
            </div>
        </div>
    );
}
