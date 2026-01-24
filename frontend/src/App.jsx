import React, { useState } from 'react';
import InputSection from './components/InputSection';
import MappingView from './components/MappingView';
import ConfidenceGauge from './components/ConfidenceGauge';
import ApprovalConsole from './components/ApprovalConsole';
import TransactionMonitor from './components/TransactionMonitor';
import { Activity, Cpu } from 'lucide-react';

function App() {
  const [processedData, setProcessedData] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = (data) => {
    setProcessedData(data);
    setConfidence(data.confidence_score);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Qvera-style */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="bg-trust-blue p-2 rounded-lg">
                  <Activity size={24} className="text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-trust-blue">HL7 Intelligence</h1>
                  <p className="text-xs text-gray-500">AI-Powered Clinical Data Enhancement</p>
                </div>
              </div>
            </div>
            
            {/* Right side info */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span>System Online</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm text-gray-600">
                <Cpu size={14} className="text-trust-blue" />
                <span>TF-Reasoning + FHIR R5</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Transaction Monitor - Always visible at top */}
        <div className="mb-6">
          <TransactionMonitor />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Input */}
          <div className="lg:col-span-4">
            <InputSection 
              onProcess={handleProcess} 
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8 space-y-6">
            <MappingView data={processedData} isProcessing={isProcessing} />
            
            {processedData && !isProcessing && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ConfidenceGauge confidence={confidence} data={processedData} />
                <ApprovalConsole data={processedData} confidence={confidence} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center text-sm text-gray-500">
          <p>HL7 Intelligence Demo | Healthcare Interoperability Platform</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
