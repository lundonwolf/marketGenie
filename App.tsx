import React, { useState } from 'react';
import { ListingData, GenerationStatus, ViewState, UserSettings } from './types';
import ImageUploader from './components/ImageUploader';
import ListingEditor from './components/ListingEditor';
import Sidebar from './components/Sidebar';
import Settings from './components/Settings';
import { generateListing } from './services/geminiService';
import { postToEbay } from './services/ebayService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('generator');
  const [status, setStatus] = useState<GenerationStatus>({ isGenerating: false, step: 'idle' });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [listingData, setListingData] = useState<ListingData | null>(null);
  const [additionalContext, setAdditionalContext] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  
  // Publish Status
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<{success: boolean, message: string} | null>(null);

  const handleGenerate = async () => {
    if (selectedImages.length === 0) return;

    setStatus({ isGenerating: true, step: 'analyzing', message: "Analyzing product type, condition, and specifics..." });
    setListingData(null);
    setPublishResult(null);

    try {
      const data = await generateListing(selectedImages, additionalContext);
      setListingData(data);
      setStatus({ isGenerating: false, step: 'complete' });
      
      // Wait for render then scroll
      setTimeout(() => {
        if (currentView === 'generator') {
             const element = document.getElementById('listing-result');
             element?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);

    } catch (error) {
      setStatus({ 
          isGenerating: false, 
          step: 'error', 
          message: error instanceof Error ? error.message : "An unknown error occurred" 
      });
    }
  };

  const handleReset = () => {
    setListingData(null);
    setSelectedImages([]);
    setStatus({ isGenerating: false, step: 'idle' });
    setAdditionalContext("");
    setPublishResult(null);
  };

  const handlePostToEbay = async () => {
      if (!listingData) return;
      setPublishing(true);
      setPublishResult(null);

      try {
          // 1. Get Settings
          const settingsStr = localStorage.getItem('marketGenieSettings');
          const settings: UserSettings = settingsStr 
            ? JSON.parse(settingsStr) 
            : { ebayApiKey: '', ebayUserToken: '', facebookApiKey: '', defaultCurrency: 'USD' };

          // 2. Call Service
          const result = await postToEbay(listingData, settings);
          
          setPublishResult({
              success: result.success,
              message: `${result.message} (SKU: ${result.sku})`
          });

      } catch (error) {
          setPublishResult({
              success: false,
              message: error instanceof Error ? error.message : "Failed to post to eBay"
          });
          // If missing token, suggest going to settings
          if (error instanceof Error && error.message.includes("Settings")) {
              if (confirm("eBay User Token missing. Go to settings now?")) {
                  setCurrentView('settings');
              }
          }
      } finally {
          setPublishing(false);
      }
  };

  const copyToClipboard = () => {
    if (!listingData) return;

    const text = `
Title: ${listingData.title}

Price: $${listingData.price.amount}

Condition: ${listingData.condition}

Description:
${listingData.description}

Item Specifics:
${Object.entries(listingData.attributes).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(text).then(() => {
      alert("Listing copied to clipboard!");
    });
  };
  
  const downloadJSON = () => {
    if (!listingData) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(listingData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "listing.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  // Generator View Component
  const GeneratorView = () => (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-end justify-between pb-6 border-b border-gray-200">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">New Listing</h1>
                <p className="text-gray-500 mt-1">Upload photos to generate a optimized listing.</p>
            </div>
            <button 
                onClick={() => setShowHelp(true)}
                className="text-sm text-indigo-600 font-medium hover:text-indigo-800 flex items-center gap-1"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Guide
            </button>
        </div>

        {/* Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <ImageUploader 
                onImagesSelected={setSelectedImages} 
                selectedImages={selectedImages} 
                isProcessing={status.isGenerating}
            />

            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Additional Context (Optional)</label>
                    <input 
                        type="text" 
                        placeholder="e.g., 'Bought in 2022', 'Works perfectly', 'Small scratch on bottom'" 
                        className="w-full bg-white text-gray-900 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2.5 border"
                        value={additionalContext}
                        onChange={(e) => setAdditionalContext(e.target.value)}
                        disabled={status.isGenerating}
                    />
                </div>
                <div className="flex items-end">
                    <button
                        onClick={handleGenerate}
                        disabled={selectedImages.length === 0 || status.isGenerating}
                        className={`
                            w-full relative px-6 py-2.5 rounded-lg font-medium text-white shadow-sm transition-all
                            ${selectedImages.length === 0 || status.isGenerating 
                                ? 'bg-gray-300 cursor-not-allowed' 
                                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-md'
                            }
                        `}
                    >
                        {status.isGenerating ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Working...
                            </span>
                        ) : "Generate"}
                    </button>
                </div>
            </div>
            
            {status.step === 'error' && (
                <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-md border border-red-200 flex items-start gap-2">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <div>
                        <p className="font-bold">Generation Failed</p>
                        <p className="text-sm">{status.message}</p>
                    </div>
                </div>
            )}
        </div>

        {/* Results Section */}
        <div id="listing-result" className="pb-12">
            {listingData && (
                <div className="space-y-6 animate-fade-in">
                    <div className="flex items-center justify-between mt-8">
                        <h2 className="text-xl font-semibold text-gray-900">Generated Listing</h2>
                        <div className="flex gap-2 items-center">
                            <button 
                                onClick={downloadJSON}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Export JSON
                            </button>
                            <button 
                                onClick={copyToClipboard}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Copy Text
                            </button>
                            <div className="h-6 w-px bg-gray-300 mx-1"></div>
                            
                            {/* Post to eBay Button */}
                            <button 
                                onClick={handlePostToEbay}
                                disabled={publishing}
                                className={`
                                    px-4 py-2 text-white rounded-lg text-sm font-medium shadow-sm flex items-center gap-2
                                    ${publishing ? 'bg-blue-400 cursor-wait' : 'bg-blue-600 hover:bg-blue-700'}
                                `}
                            >
                                {publishing ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Publishing...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                          <path d="M12.5 2C12.5 2 6.4 2.6 3.8 5.2C1.3 7.8 2 22 2 22L12.5 22L23 22C23 22 23.7 7.8 21.2 5.2C18.6 2.6 12.5 2 12.5 2ZM8.1 12.4C7.4 12.4 6.8 11.8 6.8 11.1C6.8 10.4 7.4 9.8 8.1 9.8C8.8 9.8 9.4 10.4 9.4 11.1C9.4 11.8 8.8 12.4 8.1 12.4ZM16.9 12.4C16.2 12.4 15.6 11.8 15.6 11.1C15.6 10.4 16.2 9.8 16.9 9.8C17.6 9.8 18.2 10.4 18.2 11.1C18.2 11.8 17.6 12.4 16.9 12.4Z"/>
                                        </svg>
                                        Post to eBay
                                    </>
                                )}
                            </button>

                            <button onClick={handleReset} className="ml-2 text-gray-500 hover:text-gray-700 px-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                        </div>
                    </div>

                    {/* Publish Result Toast */}
                    {publishResult && (
                        <div className={`p-4 rounded-lg border flex items-start gap-3 ${publishResult.success ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                             {publishResult.success ? (
                                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                             ) : (
                                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                             )}
                             <div>
                                 <p className="font-medium">{publishResult.success ? "Published Successfully" : "Publish Failed"}</p>
                                 <p className="text-sm mt-1 opacity-90">{publishResult.message}</p>
                                 {publishResult.success && <p className="text-xs mt-2 text-green-600 font-mono">Check console for full JSON payload</p>}
                             </div>
                        </div>
                    )}

                    <ListingEditor 
                        initialData={listingData} 
                        onSave={setListingData} 
                    />
                </div>
            )}
        </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        {currentView === 'generator' && <GeneratorView />}
        {currentView === 'settings' && <Settings />}
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl transform transition-all scale-100">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Quick Guide</h3>
                    <button onClick={() => setShowHelp(false)} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                <div className="space-y-4 text-gray-600 text-sm">
                    <div className="flex gap-3">
                        <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs">1</div>
                        <p>Upload clear photos of your item.</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs">2</div>
                        <p>Add optional details (e.g., "Brand new in box").</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs">3</div>
                        <p>Review the generated title, price, and description.</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs">4</div>
                        <p>Copy to clipboard or export JSON for your marketplace tools.</p>
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button 
                        onClick={() => setShowHelp(false)}
                        className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium text-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;