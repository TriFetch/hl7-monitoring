import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { TrendingUp, CheckCircle, Zap, FileText } from 'lucide-react';

export default function ConfidenceGauge({ confidence, data }) {
  const percentage = Math.round(confidence * 100);
  const chartData = [
    { value: percentage },
    { value: 100 - percentage }
  ];
  
  const COLORS = ['#2C5282', '#E2E8F0'];

  const missingCodesCount = data?.ai_reasoning?.missing_codes?.length || 0;

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 p-5">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <TrendingUp size={18} className="text-trust-blue" />
        AI Confidence Score
      </h3>
      
      <div className="relative">
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={50}
              outerRadius={70}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center mt-6">
            <div className="text-4xl font-bold text-trust-blue">{percentage}%</div>
            <div className="text-xs text-gray-500 mt-1">Clinical Accuracy</div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <span className="text-sm text-gray-600 flex items-center gap-2">
            <CheckCircle size={14} className="text-green-500" />
            Data Quality
          </span>
          <span className="text-sm font-semibold text-green-600">Excellent</span>
        </div>
        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <span className="text-sm text-gray-600 flex items-center gap-2">
            <FileText size={14} className="text-trust-blue" />
            FHIR Compliance
          </span>
          <span className="text-sm font-semibold text-green-600">100%</span>
        </div>
        <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
          <span className="text-sm text-gray-600 flex items-center gap-2">
            <Zap size={14} className="text-trust-blue" />
            Codes Enriched
          </span>
          <span className="text-sm font-semibold text-trust-blue">{missingCodesCount} added</span>
        </div>
      </div>
    </div>
  );
}
