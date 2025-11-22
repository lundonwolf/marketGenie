
import React, { useState, useEffect } from 'react';
import { UserSettings } from '../types';

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>({
    ebayApiKey: '',
    ebayUserToken: '',
    isSandbox: true,
    facebookApiKey: '',
    defaultCurrency: 'USD'
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedSettings = localStorage.getItem('marketGenieSettings');
    if (storedSettings) {
      const parsed = JSON.parse(storedSettings);
      // Ensure all fields exist (backward compatibility)
      setSettings(prev => ({ ...prev, ...parsed }));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('marketGenieSettings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleChange = (field: keyof UserSettings, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your marketplace integrations and preferences.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-6">
          
          {/* General Settings */}
          <div className="border-b border-gray-100 pb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">General Preferences</h2>
            <div className="max-w-md">
                <label className="block text-sm font-medium text-gray-700 mb-1">Default Currency</label>
                <select 
                    value={settings.defaultCurrency}
                    onChange={(e) => handleChange('defaultCurrency', e.target.value)}
                    className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border bg-white text-gray-900"
                >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD ($)</option>
                </select>
            </div>
          </div>

          {/* eBay Integration */}
          <div className="border-b border-gray-100 pb-6">
            <div className="flex items-center gap-2 mb-4">
               <h2 className="text-lg font-medium text-gray-900">eBay Integration</h2>
               <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">Beta</span>
            </div>
            
            <div className="space-y-4">
                {/* Environment Toggle */}
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <div>
                        <span className="block text-sm font-medium text-gray-900">Environment</span>
                        <span className="text-xs text-gray-500">Use Sandbox for testing, Production for real listings.</span>
                    </div>
                    <div className="flex items-center bg-gray-200 rounded-lg p-1">
                        <button
                            onClick={() => handleChange('isSandbox', true)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${settings.isSandbox ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}
                        >
                            Sandbox
                        </button>
                        <button
                            onClick={() => handleChange('isSandbox', false)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${!settings.isSandbox ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}
                        >
                            Production
                        </button>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">User Token (OAuth)</label>
                    <input 
                        type="password" 
                        value={settings.ebayUserToken}
                        onChange={(e) => handleChange('ebayUserToken', e.target.value)}
                        className="w-full bg-white text-gray-900 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                        placeholder="Paste your OAuth User Token here"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Required. Must include scope: <code className="bg-gray-100 px-1 rounded border border-gray-300">https://api.ebay.com/oauth/api_scope/sell.inventory</code>
                        <a href="https://developer.ebay.com/my/auth" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline ml-1 block mt-1">Get OAuth Token from eBay Developer Portal</a>
                    </p>
                </div>
            </div>
          </div>

          {/* Facebook Integration */}
          <div className="pb-2">
            <div className="flex items-center gap-2 mb-4">
               <h2 className="text-lg font-medium text-gray-900">Facebook Marketplace</h2>
               <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">Beta</span>
            </div>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Graph API Access Token</label>
                    <input 
                        type="password" 
                        value={settings.facebookApiKey}
                        onChange={(e) => handleChange('facebookApiKey', e.target.value)}
                        className="w-full bg-white text-gray-900 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 border"
                        placeholder="Enter your Page Access Token"
                    />
                    <p className="mt-1 text-xs text-gray-500">Allows for draft creation on connected pages.</p>
                </div>
            </div>
          </div>

        </div>
        
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
            <div className="flex items-center text-amber-600 text-sm">
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                Keys are stored locally in your browser.
            </div>
            <button 
                onClick={handleSave}
                className={`
                    px-6 py-2 rounded-lg text-sm font-medium text-white transition-all flex items-center gap-2
                    ${saved ? 'bg-green-600' : 'bg-gray-900 hover:bg-gray-800'}
                `}
            >
                {saved ? (
                    <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        Saved
                    </>
                ) : 'Save Changes'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
