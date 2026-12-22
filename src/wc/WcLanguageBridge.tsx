import { useEffect, useRef } from 'react';
import { useTranslation } from '../contexts/LanguageContext';
import { getWcCore } from './core';

type Language = 'en' | 'de';

/**
 * Keeps the admin's language and the shared library's language store in sync,
 * so switching DE/EN in the library Topbar also translates the admin pages, and the other way round.
 */
const WcLanguageBridge: React.FC = () => {
  const { language, setLanguage } = useTranslation();
  const store = getWcCore()?.useTranslation as
    | {
        getState: () => { language: Language; setLanguage: (lang: Language) => void };
        subscribe: (listener: (state: { language: Language }) => void) => () => void;
      }
    | undefined;

  const languageRef = useRef(language);
  languageRef.current = language;
  const setLanguageRef = useRef(setLanguage);
  setLanguageRef.current = setLanguage;

  // Library -> admin
  useEffect(() => {
    if (!store?.subscribe) return;
    return store.subscribe((state) => {
      if (state.language !== languageRef.current) setLanguageRef.current(state.language);
    });
  }, [store]);

  // Admin -> library (also aligns the library with the admin's saved language at startup)
  useEffect(() => {
    if (store?.getState && store.getState().language !== language) {
      store.getState().setLanguage(language);
    }
  }, [store, language]);

  return null;
};

export default WcLanguageBridge;
