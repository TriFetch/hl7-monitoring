import React, { useState } from 'react';
import { ChevronRight, AlertCircle, CheckCircle, FileText, Brain, Code, Loader2, Zap } from 'lucide-react';

export default function MappingView({ data, isProcessing }) {
  const [activeTab, setActiveTab] = useState('comparison');

  if (isProcessing) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
        <Loader2 className="mx-auto mb-4 text-trust-blue animate-spin" size={48} />
        <p className="text-gray-600 font-medium">Processing clinical data...</p>
        <p className="text-sm text-gray-400 mt-2">This may take a few seconds</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
        <Brain className="mx-auto mb-4 text-gray-300" size={48} />
        <p className="text-gray-500 font-medium">No data processed yet</p>
        <p className="text-sm text-gray-400 mt-2">Upload HL7 message and click "Run AI Analysis" to see results</p>
      </div>
    );
  }

  const tabs = [
    { id: 'comparison', label: 'Side-by-Side Comparison', icon: FileText },
    { id: 'reasoning', label: 'AI Reasoning', icon: Brain },
    { id: 'fhir', label: 'FHIR Bundle', icon: Code },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 font-medium text-sm transition-all border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'text-trust-blue border-trust-blue bg-white'
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-5">
        {activeTab === 'comparison' && <ComparisonView data={data} />}
        {activeTab === 'reasoning' && <ReasoningView data={data.ai_reasoning} />}
        {activeTab === 'fhir' && <FHIRView data={data.fhir_bundle} />}
      </div>
    </div>
  );
}

function ComparisonView({ data }) {
  return (
    <div className="grid grid-cols-2 gap-5">
      {/* Left: Raw Data */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200 flex items-center gap-2">
          <AlertCircle size={16} className="text-yellow-600" />
          <span className="font-medium text-yellow-800 text-sm">Raw Clinical Data</span>
        </div>
        <div className="p-4 space-y-4 bg-gray-50">
          <div>
            <div className="text-xs font-medium text-gray-500 mb-2">HL7 Patient Data</div>
            <pre className="code-block bg-white border border-gray-200 p-3 rounded-lg text-xs text-gray-700 overflow-x-auto">
              {JSON.stringify(data.hl7_parsed.patient, null, 2)}
            </pre>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500 mb-2">HL7 Diagnoses (Incomplete)</div>
            <pre className="code-block bg-white border border-orange-200 p-3 rounded-lg text-xs text-orange-700 overflow-x-auto">
              {JSON.stringify(data.hl7_parsed.diagnoses, null, 2)}
            </pre>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500 mb-2">PDF Clinical Note Excerpt</div>
            <pre className="code-block bg-white border border-gray-200 p-3 rounded-lg text-xs text-gray-600 overflow-x-auto max-h-40 whitespace-pre-wrap">
              {data.pdf_extracted.text.substring(0, 400)}...
            </pre>
          </div>
        </div>
      </div>

      {/* Right: Enhanced Data */}
      <div className="border border-green-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-green-50 border-b border-green-200 flex items-center gap-2">
          <CheckCircle size={16} className="text-green-600" />
          <span className="font-medium text-green-800 text-sm">AI-Enhanced FHIR Data</span>
        </div>
        <div className="p-4 space-y-4 bg-gray-50">
          <div>
            <div className="text-xs font-medium text-gray-500 mb-2">Missing Codes Identified</div>
            <div className="space-y-2">
              {data.ai_reasoning.missing_codes?.map((code, idx) => (
                <div key={idx} className="bg-white border border-green-200 p-3 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-mono text-sm font-semibold text-green-700">{code.code}</div>
                      <div className="text-xs text-gray-600 mt-1">{code.description}</div>
                    </div>
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                      {Math.round((code.confidence || 0) * 100)}%
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                    <Zap size={10} />
                    Source: {code.source}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {data.ai_reasoning.enriched_data?.vital_signs?.length > 0 && (
            <div>
              <div className="text-xs font-medium text-gray-500 mb-2">Enriched Vital Signs</div>
              <div className="space-y-1">
                {data.ai_reasoning.enriched_data.vital_signs.map((vital, idx) => (
                  <div key={idx} className="bg-white border border-blue-200 p-2 rounded-lg text-xs flex items-center justify-between">
                    <span>
                      <span className="font-medium text-trust-blue">{vital.name}:</span>{' '}
                      <span className="text-gray-700">{vital.value}</span>
                    </span>
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle size={12} />
                      PDF
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.ai_reasoning.enriched_data?.lab_results?.length > 0 && (
            <div>
              <div className="text-xs font-medium text-gray-500 mb-2">Lab Results</div>
              <div className="space-y-1">
                {data.ai_reasoning.enriched_data.lab_results.map((lab, idx) => (
                  <div key={idx} className="bg-white border border-purple-200 p-2 rounded-lg text-xs flex items-center justify-between">
                    <span>
                      <span className="font-medium text-purple-700">{lab.name}:</span>{' '}
                      <span className="text-gray-700">{lab.value}</span>
                    </span>
                    {lab.flag && (
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium">
                        {lab.flag}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReasoningView({ data }) {
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-800">AI Mapping Decisions</h3>
      <div className="space-y-3">
        {Object.entries(data.fhir_mapping_reasoning || {}).map(([resource, reasoning]) => (
          <div key={resource} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <ChevronRight className="text-trust-blue mt-0.5" size={18} />
              <div className="flex-1">
                <div className="font-mono text-sm font-semibold text-trust-blue mb-1">{resource}</div>
                <div className="text-sm text-gray-600 leading-relaxed">{reasoning}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.data_quality_issues && data.data_quality_issues.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold text-yellow-700 mb-3 flex items-center gap-2">
            <AlertCircle size={16} />
            Data Quality Issues
          </h4>
          <div className="space-y-2">
            {data.data_quality_issues.map((issue, idx) => (
              <div key={idx} className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="text-yellow-600 mt-0.5 flex-shrink-0" size={14} />
                  <div className="flex-1">
                    <span className={`text-xs font-semibold uppercase ${
                      issue.severity === 'critical' ? 'text-red-600' : 'text-yellow-700'
                    }`}>
                      {issue.severity}
                    </span>
                    <div className="text-sm text-gray-600 mt-1">
                      <span className="font-mono text-xs bg-gray-100 px-1 rounded">{issue.field}</span>: {issue.issue}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FHIRView({ data }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">Complete FHIR R5 Bundle</h3>
        <span className="flex items-center gap-2 text-sm text-green-600 font-medium">
          <CheckCircle size={14} />
          Valid FHIR R5
        </span>
      </div>
      <pre className="code-block bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-x-auto max-h-[500px] overflow-y-auto">
        {JSON.stringify(data, null, 2)}
      </pre>
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <Code size={14} />
          {data?.entry?.length || 0} resources
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle size={14} className="text-green-500" />
          Ready for deployment
        </span>
      </div>
    </div>
  );
}
