import { useState, useEffect } from 'react';
import { SiteSettings } from '../admin/types';
import { STORAGE_KEYS, INITIAL_SETTINGS, loadFromStorage, saveToStorage } from '../admin/mockData';
import { apiClient } from '../admin/services/apiClient';

/**
 * Shared hook that keeps public pages & admin settings synced with both
 * localStorage (`STORAGE_KEYS.SETTINGS`) and the backend `/api/settings` endpoint.
 */
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(() => ({
    ...INITIAL_SETTINGS,
    ...loadFromStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS),
  }));

  useEffect(() => {
    const syncLocal = () => {
      setSettings(prev => ({
        ...INITIAL_SETTINGS,
        ...prev,
        ...loadFromStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS),
      }));
    };

    apiClient
      .getSettings()
      .then((remote: any) => {
        if (!remote || typeof remote !== 'object') return;
        setSettings(prev => {
          const merged: SiteSettings = {
            ...INITIAL_SETTINGS,
            ...prev,
            ...(remote.primaryPhone && { contactPhone: remote.primaryPhone }),
            ...(remote.primaryEmail && { generalEmail: remote.primaryEmail }),
            ...(remote.physicalAddress && { physicalAddress: remote.physicalAddress }),
            ...(remote.officeHours && { officeHours: remote.officeHours }),
            ...(remote.linkedinUrl && { socialLinkedIn: remote.linkedinUrl }),
            ...(remote.twitterUrl && { socialTwitter: remote.twitterUrl }),
            ...(remote.alertBannerText !== undefined && { bannerText: remote.alertBannerText }),
            ...(remote.alertBannerActive !== undefined && { bannerEnabled: remote.alertBannerActive }),
            ...(remote.contactConfirmationTitle && { contactConfirmationTitle: remote.contactConfirmationTitle }),
            ...(remote.contactConfirmationMessage && { contactConfirmationMessage: remote.contactConfirmationMessage }),
            ...(remote.msmeConfirmationTitle && { msmeConfirmationTitle: remote.msmeConfirmationTitle }),
            ...(remote.msmeConfirmationMessage && { msmeConfirmationMessage: remote.msmeConfirmationMessage }),
            ...(remote.careersConfirmationMessage && { careersConfirmationMessage: remote.careersConfirmationMessage }),
            ...(remote.tendersConfirmationMessage && { tendersConfirmationMessage: remote.tendersConfirmationMessage }),
            ...(remote.newsConfirmationMessage && { newsConfirmationMessage: remote.newsConfirmationMessage }),
            ...(remote.emailConfirmationSubject && { emailConfirmationSubject: remote.emailConfirmationSubject }),
            ...(remote.emailConfirmationBody && { emailConfirmationBody: remote.emailConfirmationBody }),
          };
          saveToStorage(STORAGE_KEYS.SETTINGS, merged);
          return merged;
        });
      })
      .catch(() => {});

    window.addEventListener('storage', syncLocal);
    window.addEventListener('nkomazi_storage_update', syncLocal);
    window.addEventListener('focus', syncLocal);
    return () => {
      window.removeEventListener('storage', syncLocal);
      window.removeEventListener('nkomazi_storage_update', syncLocal);
      window.removeEventListener('focus', syncLocal);
    };
  }, []);

  return settings;
}
