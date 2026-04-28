import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('i18nextLng', lng);
  };

  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <button
        onClick={() => changeLanguage('en')}
        style={{
          background: i18n.language === 'en' ? 'white' : 'rgba(255,255,255,0.2)',
          color: i18n.language === 'en' ? '#007bff' : 'white',
          border: 'none',
          padding: '4px 8px',
          borderRadius: 4,
          cursor: 'pointer',
          fontWeight: i18n.language === 'en' ? 'bold' : 'normal',
        }}
      >
        EN
      </button>
      <button
        onClick={() => changeLanguage('uk')}
        style={{
          background: i18n.language === 'uk' ? 'white' : 'rgba(255,255,255,0.2)',
          color: i18n.language === 'uk' ? '#007bff' : 'white',
          border: 'none',
          padding: '4px 8px',
          borderRadius: 4,
          cursor: 'pointer',
          fontWeight: i18n.language === 'uk' ? 'bold' : 'normal',
        }}
      >
        UA
      </button>
    </div>
  );
};

export default LanguageSwitcher;
