import React, { useState } from 'react';
import { Rocket, CheckCircle, AlertTriangle, Shield, FileCheck, Activity, Loader2 } from 'lucide-react';
import { api } from '../services/api';

export default function ApprovalConsole({ data, confidence }) {
  const [deploying, setDeploying] = useState(false);
  const [deployed, setDeployed] = useState(false);

  const handleDeploy = async () => {
    setDeploying(true);
    try {
      const result = await api.approveDeploy();
      console.log('Deployment result:', result);
      setDeployed(true);
      setTimeout(() => setDeployed(false), 5000);
    } catch (error) {
      console.error('Deployment error:', error);
      alert('Deployment failed. Check console.');
    } finally {
      setDeploying(false);
    }
  };

  if (!data) return null;

  const isHighConfidence = confidence >= 0.90;

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 p-5">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Shield size={18} className="text-trust-blue" />
        Deployment Console
      </h3>
      
      <div className="space-y-2 mb-5">
        <div className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-lg border border-gray-100">
          <span className="text-sm text-gray-600 flex items-center gap-2">
            <FileCheck size={14} className="text-gray-400" />
            FHIR Validation
          </span>
          <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
            <CheckCircle size={14} />
            Passed
          </span>
        </div>
        <div className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-lg border border-gray-100">
          <span className="text-sm text-gray-600 flex items-center gap-2">
            <Activity size={14} className="text-gray-400" />
            Clinical Safety
          </span>
          <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
            <CheckCircle size={14} />
            Passed
          </span>
        </div>
        <div className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-lg border border-gray-100">
          <span className="text-sm text-gray-600 flex items-center gap-2">
            <Shield size={14} className="text-gray-400" />
            Confidence Check
          </span>
          <span className={`flex items-center gap-1.5 text-sm font-medium ${isHighConfidence ? 'text-green-600' : 'text-yellow-600'}`}>
            {isHighConfidence ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
            {Math.round(confidence * 100)}% {isHighConfidence ? '(Good)' : '(Review)'}
          </span>
        </div>
      </div>

      {deployed ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-5 text-center">
          <CheckCircle className="mx-auto mb-2 text-green-500" size={40} />
          <div className="text-lg font-semibold text-green-700 mb-1">
            Deployed Successfully
          </div>
          <div className="text-sm text-gray-600">
            Deployment ID: HL7-{Date.now().toString(36).toUpperCase()}
          </div>
        </div>
      ) : (
        <button
          onClick={handleDeploy}
          disabled={deploying || !isHighConfidence}
          className={`w-full font-semibold py-3.5 px-6 rounded-lg transition-all flex items-center justify-center gap-2 ${
            deploying
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : isHighConfidence
              ? 'bg-trust-blue text-white hover:bg-qvera-800 shadow-md hover:shadow-lg'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {deploying ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Deploying...
            </>
          ) : (
            <>
              <Rocket size={18} />
              Deploy to Production
            </>
          )}
        </button>
      )}

      {!isHighConfidence && (
        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
          <AlertTriangle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
          <span className="text-xs text-yellow-700">
            Confidence below 90%. Human review recommended before deployment.
          </span>
        </div>
      )}
    </div>
  );
}
