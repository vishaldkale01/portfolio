import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { api } from '../utils/api';
import { State } from './ui/State';
import { AdminSettings } from './AdminSettings';

interface PageSettings {
  _id?: string;
  homePage: {
    title: string;
    subtitle: string;
    description: string;
    showChatBot: boolean;
  };
  contactPage: {
    title: string;
    subtitle: string;
    description: string;
    email: string;
    phone: string;
  };
  visibility: {
    showSkills: boolean;
    showProjects: boolean;
    showExperiences: boolean;
    showLearning: boolean;
    showAdmin: boolean;
  };
  socialLinks: {
    github: string;
    linkedin: string;
    twitter: string;
  };
}

export function Settings() {
  const [settings, setSettings] = useState<PageSettings>({
    homePage: {
      title: 'Welcome to My Portfolio',
      subtitle: 'Full Stack Developer',
      description: 'I build modern web applications with cutting-edge technologies',
      showChatBot: true,
    },
    contactPage: {
      title: "Let's Connect",
      subtitle: 'Get in Touch',
      description: 'I am open to discussing new projects and opportunities',
      email: '',
      phone: '',
    },
    visibility: {
      showSkills: true,
      showProjects: true,
      showExperiences: true,
      showLearning: true,
      showAdmin: true,
    },
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
    },
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await api.get<PageSettings>('/settings');
      if ('error' in response) throw new Error(response.error);
      if ('data' in response && response.data) {
        const settingsData = response.data;
        if ('homePage' in settingsData) {
          setSettings({
            ...settingsData,
            visibility: {
              ...settingsData.visibility,
              showAdmin: settingsData.visibility?.showAdmin ?? true,
            },
          });
        }
      }
    } catch (err) {
      setLoadError('Failed to load settings. No changes have been made.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await api.put<PageSettings>('/settings', settings);
      if ('error' in response) throw new Error(response.error);
      if ('data' in response && response.data) {
        const settingsData = response.data;
        if ('homePage' in settingsData) {
          setSettings({
            ...settingsData,
            visibility: {
              ...settingsData.visibility,
              showAdmin: settingsData.visibility?.showAdmin ?? true,
            },
          });
          setSuccess('Settings saved successfully!');
          
          // Emit a custom event that the Home component can listen to
          window.dispatchEvent(new CustomEvent('settings:updated', { 
            detail: settingsData 
          }));
        }
      }
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <State kind="loading" title="Loading settings" />;
  }

  if (loadError) return <State kind="error" title={loadError} onRetry={fetchSettings} />;

  return (
    <div className="space-y-8">
      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          role="alert" className="bg-surface border border-status-danger text-status-danger p-4 rounded-lg"
        >
          {error}
        </motion.div>
      )}

      {success && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          role="status" className="bg-surface border border-status-success text-status-success p-4 rounded-lg"
        >
          {success}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
      >
        <h2 className="text-lg font-semibold text-ink mb-4">Home Page Settings</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="settings-field-1" className={`block text-sm font-medium text-ink mb-1`}>
              Title
            </label>
            <input id="settings-field-1"
              type="text"
              value={settings.homePage.title}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  homePage: { ...settings.homePage, title: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-2" className={`block text-sm font-medium text-ink mb-1`}>
              Subtitle
            </label>
            <input id="settings-field-2"
              type="text"
              value={settings.homePage.subtitle}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  homePage: { ...settings.homePage, subtitle: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-3" className={`block text-sm font-medium text-ink mb-1`}>
              Description
            </label>
            <textarea id="settings-field-3"
              value={settings.homePage.description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  homePage: { ...settings.homePage, description: e.target.value },
                })
              }
              rows={3}
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div className="flex items-center space-x-2">
            <input id="settings-check-12"
              type="checkbox"
              checked={settings.homePage.showChatBot}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  homePage: { ...settings.homePage, showChatBot: e.target.checked },
                })
              }
              className="h-5 w-5 accent-action border-line rounded"
            />
            <label htmlFor="settings-check-12" className={`text-sm font-medium text-ink`}>
              Show Chat Bot
            </label>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
      >
        <h2 className="text-lg font-semibold text-ink mb-4">Contact Page Settings</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="settings-field-4" className={`block text-sm font-medium text-ink mb-1`}>
              Title
            </label>
            <input id="settings-field-4"
              type="text"
              value={settings.contactPage.title}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactPage: { ...settings.contactPage, title: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-5" className={`block text-sm font-medium text-ink mb-1`}>
              Subtitle
            </label>
            <input id="settings-field-5"
              type="text"
              value={settings.contactPage.subtitle}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactPage: { ...settings.contactPage, subtitle: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-6" className={`block text-sm font-medium text-ink mb-1`}>
              Description
            </label>
            <textarea id="settings-field-6"
              value={settings.contactPage.description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactPage: { ...settings.contactPage, description: e.target.value },
                })
              }
              rows={3}
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-7" className={`block text-sm font-medium text-ink mb-1`}>
              Email
            </label>
            <input id="settings-field-7"
              type="email"
              value={settings.contactPage.email}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactPage: { ...settings.contactPage, email: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-8" className={`block text-sm font-medium text-ink mb-1`}>
              Phone
            </label>
            <input id="settings-field-8"
              type="tel"
              value={settings.contactPage.phone}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contactPage: { ...settings.contactPage, phone: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
      >
        <h2 className="text-lg font-semibold text-ink mb-4">Section Visibility</h2>
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <input id="settings-check-13"
              type="checkbox"
              checked={settings.visibility.showSkills}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  visibility: { ...settings.visibility, showSkills: e.target.checked },
                })
              }
              className="h-5 w-5 accent-action border-line rounded"
            />
            <label htmlFor="settings-check-13" className={`text-sm font-medium text-ink`}>
              Show Skills Section
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input id="settings-check-14"
              type="checkbox"
              checked={settings.visibility.showProjects}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  visibility: { ...settings.visibility, showProjects: e.target.checked },
                })
              }
              className="h-5 w-5 accent-action border-line rounded"
            />
            <label htmlFor="settings-check-14" className={`text-sm font-medium text-ink`}>
              Show Projects Section
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input id="settings-check-15"
              type="checkbox"
              checked={settings.visibility.showExperiences}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  visibility: { ...settings.visibility, showExperiences: e.target.checked },
                })
              }
              className="h-5 w-5 accent-action border-line rounded"
            />
            <label htmlFor="settings-check-15" className={`text-sm font-medium text-ink`}>
              Show Experiences Section
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input id="settings-check-16"
              type="checkbox"
              checked={settings.visibility.showLearning}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  visibility: { ...settings.visibility, showLearning: e.target.checked },
                })
              }
              className="h-5 w-5 accent-action border-line rounded"
            />
            <label htmlFor="settings-check-16" className={`text-sm font-medium text-ink`}>
              Show Learning Module
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <input id="settings-check-17"
              type="checkbox"
              checked={settings.visibility.showAdmin}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  visibility: { ...settings.visibility, showAdmin: e.target.checked },
                })
              }
              className="h-5 w-5 accent-action border-line rounded"
            />
            <label htmlFor="settings-check-17" className={`text-sm font-medium text-ink`}>
              Show Admin Link
            </label>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
      >
        <h2 className="text-lg font-semibold text-ink mb-4">Social Links</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="settings-field-9" className={`block text-sm font-medium text-ink mb-1`}>
              GitHub Profile
            </label>
            <input id="settings-field-9"
              type="url"
              value={settings.socialLinks.github}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, github: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-10" className={`block text-sm font-medium text-ink mb-1`}>
              LinkedIn Profile
            </label>
            <input id="settings-field-10"
              type="url"
              value={settings.socialLinks.linkedin}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
          <div>
            <label htmlFor="settings-field-11" className={`block text-sm font-medium text-ink mb-1`}>
              Twitter Profile
            </label>
            <input id="settings-field-11"
              type="url"
              value={settings.socialLinks.twitter}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: { ...settings.socialLinks, twitter: e.target.value },
                })
              }
              className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
            />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-surface p-4 sm:p-6 rounded-xl border border-line`}
      >
        <h2 className="text-lg font-semibold text-ink mb-4">Admin Settings</h2>
        <AdminSettings />
      </motion.div>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          isLoading={saving}
          loadingText="Saving..."
        >
          Save Settings
        </Button>
      </div>
    </div>
  );
}
