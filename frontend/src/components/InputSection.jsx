import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Play, Loader2, MessageSquare } from 'lucide-react';
import { api } from '../services/api';

export default function InputSection({ onProcess, isProcessing, setIsProcessing }) {
  const [hl7Message, setHl7Message] = useState('');
  const [pdfFile, setPdfFile] = useState(null);

  useEffect(() => {
    // Load sample HL7 on mount
    api.getSampleHL7().then(data => setHl7Message(data.sample));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      setPdfFile(acceptedFiles[0]);
    },
  });

  const handleProcess = async () => {
    setIsProcessing(true);
    try {
      const result = await api.processData(hl7Message, pdfFile);
      onProcess(result);
    } catch (error) {
      console.error('Processing error:', error);
      alert('Error processing data. Check console for details.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* HL7 Message Input */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
          <MessageSquare size={16} className="text-trust-blue" />
          <label className="text-sm font-semibold text-gray-700">HL7 v2.5 Message</label>
        </div>
        <div className="p-4">
          <textarea
            value={hl7Message}
            onChange={(e) => setHl7Message(e.target.value)}
            className="w-full h-56 bg-gray-900 border border-gray-300 rounded-lg p-3 text-sm code-block text-green-400 focus:border-trust-blue focus:ring-1 focus:ring-trust-blue focus:outline-none resize-none"
            placeholder="Paste HL7 message here..."
          />
        </div>
      </div>

      {/* PDF Upload */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
          <FileText size={16} className="text-trust-blue" />
          <label className="text-sm font-semibold text-gray-700">Clinical PDF Note (Optional)</label>
        </div>
        <div className="p-4">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-trust-blue bg-blue-50'
                : pdfFile
                ? 'border-green-400 bg-green-50'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            {pdfFile ? (
              <div className="flex items-center justify-center gap-2">
                <FileText size={20} className="text-green-600" />
                <span className="text-sm font-medium text-green-700">{pdfFile.name}</span>
              </div>
            ) : (
              <>
                <Upload className="mx-auto mb-3 text-gray-400" size={32} />
                <p className="text-sm text-gray-600">
                  Drop PDF here or click to upload
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Demo will use mock data if no file provided
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Process Button */}
      <button
        onClick={handleProcess}
        disabled={isProcessing || !hl7Message}
        className={`w-full font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center gap-3 ${
          isProcessing
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-trust-blue text-white hover:bg-qvera-800 shadow-md hover:shadow-lg'
        }`}
      >
        {isProcessing ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Analyzing with AI...</span>
          </>
        ) : (
          <>
            <Play size={20} />
            <span>Run AI Analysis</span>
          </>
        )}
      </button>

      {isProcessing && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Loader2 size={20} className="animate-spin text-trust-blue mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-trust-blue">Processing Clinical Data</p>
              <p className="text-gray-600 mt-1">
                Extracting PDF text, analyzing with GPT-4o, mapping to FHIR R5...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
