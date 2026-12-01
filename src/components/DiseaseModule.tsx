import React, { useState } from 'react';
import { Upload, Camera, AlertTriangle, ShieldCheck, FlaskConical, Leaf, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { compressImageFile } from '../services/imageUtils';

interface DiseaseResult {
  crop: string;
  probableDisease: string;
  confidence: number;
  severity: 'Low' | 'Moderate' | 'High';
  lowConfidenceWarning: boolean;
  organicOptions: string[];
  chemicalOptions: string[];
  preventionTips: string[];
  isSimulated: boolean;
  notice: string;
}

export function DiseaseModule() {
  const { user } = useAuth();
  const [crop, setCrop] = useState(user?.mainCrop || 'Wheat');
  const [location, setLocation] = useState(user?.location || '');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DiseaseResult | null>(null);
  const [error, setError] = useState('');

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressImageFile(file, 640, 0.78);
      setPreviewUrl(compressed);
    } catch {
      setError('Could not read this image. Please choose a valid JPG or PNG leaf photo.');
    }
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setAnalyzing(true);
    try {
      const res = await fetch('/api/disease', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop,
          location,
          imageBase64: previewUrl || undefined,
          mimeType: 'image/jpeg',
        }),
      });
      if (!res.ok) throw new Error('Analysis request failed');
      const data = (await res.json()) as DiseaseResult;
      setResult(data);
    } catch {
      setError('Failed to reach disease analysis service. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  }

  const confidencePct = result ? Math.round(result.confidence * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <Camera className="w-5 h-5 text-brand-700" />
          <div>
            <h2 className="text-base font-bold text-stone-900">Plant Disease Analysis</h2>
            <p className="text-xs text-stone-500">
              Upload a clear leaf photo for a preliminary health check
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <label className="block border-2 border-dashed border-stone-300 hover:border-brand-500 rounded-2xl p-5 text-center cursor-pointer transition bg-stone-50">
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            {previewUrl ? (
              <div className="space-y-2">
                <img
                  src={previewUrl}
                  alt="Uploaded leaf preview"
                  className="max-h-52 mx-auto rounded-xl object-contain"
                />
                <p className="text-xs text-brand-700 font-medium">
                  Image compressed for low-bandwidth upload • Click to change
                </p>
              </div>
            ) : (
              <div className="py-6 space-y-2">
                <Upload className="w-8 h-8 text-stone-400 mx-auto" />
                <p className="text-sm font-medium text-stone-700">
                  Tap to upload or capture leaf photograph
                </p>
                <p className="text-xs text-stone-500">
                  Automatically resized to save mobile data
                </p>
              </div>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Crop</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="Wheat">Wheat</option>
                <option value="Rice">Rice</option>
                <option value="Mustard">Mustard</option>
                <option value="Tomato">Tomato</option>
                <option value="Potato">Potato</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Village / District"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing}
            className="w-full py-3 px-4 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{analyzing ? 'Analysing Leaf...' : 'Analyse Image'}</span>
          </button>
        </form>
      </div>

      {/* Results Panel */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
        <h3 className="text-base font-bold text-stone-900 mb-3">Preliminary Assessment</h3>

        {!result ? (
          <div className="h-64 flex flex-col items-center justify-center text-center text-stone-500 px-4">
            <Leaf className="w-10 h-10 text-stone-300 mb-2" />
            <p className="text-sm font-medium">No analysis run yet</p>
            <p className="text-xs mt-1">
              Select your crop (and optionally upload a leaf photo) then click Analyse Image.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{result.notice}</span>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium text-stone-500 uppercase">
                    Probable Issue ({result.crop})
                  </span>
                  <h4 className="text-lg font-bold text-stone-900 mt-0.5">
                    {result.probableDisease}
                  </h4>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    result.severity === 'High'
                      ? 'bg-red-100 text-red-800'
                      : result.severity === 'Moderate'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-brand-100 text-brand-800'
                  }`}
                >
                  {result.severity} Severity
                </span>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600">Model Confidence P(cᵢ)</span>
                  <span className="font-semibold text-stone-900">{confidencePct}%</span>
                </div>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      result.lowConfidenceWarning ? 'bg-amber-500' : 'bg-brand-600'
                    }`}
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase text-brand-800 flex items-center gap-1.5 mb-1.5">
                <Leaf className="w-3.5 h-3.5" />
                Organic / Cultural Options
              </h5>
              <ul className="space-y-1 text-sm text-stone-700 list-disc pl-5">
                {result.organicOptions.map((opt, i) => (
                  <li key={i}>{opt}</li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase text-stone-700 flex items-center gap-1.5 mb-1.5">
                <FlaskConical className="w-3.5 h-3.5" />
                Chemical Options (Confirm Before Use)
              </h5>
              <ul className="space-y-1 text-sm text-stone-700 list-disc pl-5">
                {result.chemicalOptions.map((opt, i) => (
                  <li key={i}>{opt}</li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase text-stone-700 flex items-center gap-1.5 mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Prevention Tips
              </h5>
              <ul className="space-y-1 text-sm text-stone-700 list-disc pl-5">
                {result.preventionTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
