import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type LanguageCode =
    | 'en' | 'hi' | 'bn' | 'te' | 'mr' | 'ta' | 'gu' | 'kn' | 'ml' | 'or' | 'pa' | 'as' | 'ur';

export interface Language {
    code: LanguageCode;
    nativeName: string;
    englishName: string;
}

export const LANGUAGES: Language[] = [
    { code: 'en', nativeName: 'English',    englishName: 'English'   },
    { code: 'hi', nativeName: 'हिन्दी',      englishName: 'Hindi'     },
    { code: 'bn', nativeName: 'বাংলা',       englishName: 'Bengali'   },
    { code: 'te', nativeName: 'తెలుగు',      englishName: 'Telugu'    },
    { code: 'mr', nativeName: 'मराठी',       englishName: 'Marathi'   },
    { code: 'ta', nativeName: 'தமிழ்',       englishName: 'Tamil'     },
    { code: 'gu', nativeName: 'ગુજરાતી',     englishName: 'Gujarati'  },
    { code: 'kn', nativeName: 'ಕನ್ನಡ',       englishName: 'Kannada'   },
    { code: 'ml', nativeName: 'മലയാളം',      englishName: 'Malayalam' },
    { code: 'or', nativeName: 'ଓଡ଼ିଆ',       englishName: 'Odia'      },
    { code: 'pa', nativeName: 'ਪੰਜਾਬੀ',      englishName: 'Punjabi'   },
    { code: 'as', nativeName: 'অসমীয়া',     englishName: 'Assamese'  },
    { code: 'ur', nativeName: 'اردو',        englishName: 'Urdu'      },
];

interface LanguageState {
    language: LanguageCode | null;
    setLanguage: (code: LanguageCode) => void;
    resetLanguage: () => void;
}

export const useLanguageStore = create<LanguageState>()(
    persist(
        (set) => ({
            language: null,
            setLanguage: (code) => set({ language: code }),
            resetLanguage: () => set({ language: null }),
        }),
        { name: 'pixie-language' }
    )
);
