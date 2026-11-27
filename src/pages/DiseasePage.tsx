import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ExternalLink,
  Leaf,
  ShieldAlert,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DiseaseScan } from '../types';
import { speakText } from '../utils/voice';

const SAMPLE_PRESETS = [
  { id: 'tomato-late-blight', label: 'Tomato Leaf — Dark Water-Soaked Spots', crop: 'Tomato' },
  { id: 'wheat-yellow-rust', label: 'Wheat Leaf — Yellow Linear Stripes', crop: 'Wheat' },
  { id: 'rice-blast', label: 'Rice Leaf — Spindle Diamond Lesions', crop: 'Rice' },
  { id: 'mustard-aphids', label: 'Mustard Shoot — Green Aphid Clusters', crop: 'Mustard' },
  { id: 'healthy-leaf', label: 'Healthy Green Crop Leaf', crop: 'Tomato' },
];

export const DiseasePage: React.FC = () => {
  const { user, lang } = useApp();
  const [crop, setCrop] = useState(user?.crops?.[0] || 'Tomato');
  const [location, setLocation] = useState(
    user ? `${user.district}, ${user.state}` : 'Karnal, Haryana'
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [sampleId, setSampleId] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [currentScan, setCurrentScan] = useState<DiseaseScan | null>(null);
  const [history, setHistory] = useState<DiseaseScan[]>([]);

  useEffect(() => {
    fetch(`/api/disease/history?userId=${user?.id || 'farmer-1'}`)
      .then((r) => r.json())
      .then((d) => {
        const list = d.scans || [];
        setHistory(list);
        if (list[0]) setCurrentScan(list[0]);
      })
      .catch(() => {});
  }, [user?.id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setSelectedFile(f);
    setSampleId('');
    setPreviewUrl(URL.createObjectURL(f));
  };

  const runAnalysis = async (presetId?: string) => {
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('crop', crop);
      formData.append('location', location);
      formData.append('userId', user?.id || 'farmer-1');
      if (presetId) {
        formData.append('sampleId', presetId);
      } else if (selectedFile) {
        formData.append('image', selectedFile);
      } else if (sampleId) {
        formData.append('sampleId', sampleId);
      }

      const res = await fetch('/api/disease/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.scan) {
        setCurrentScan(data.scan);
        setHistory((prev) => [data.scan, ...prev]);
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const severityStyle = (sev: string) => {
    if (sev === 'High') return 'bg-red-100 text-red-800 border-red-200';
    if (sev === 'Moderate') return 'bg-amber-100 text-amber-900 border-amber-200';
    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Leaf className="w-6 h-6 text-lime-700" />
            <span>
              {lang === 'hi'
                ? 'पत्ती रोग विश्लेषण (कंप्यूटर विज़न)'
                : 'Plant Disease & Pest Analysis'}
            </span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {lang === 'hi'
              ? 'फसल की पत्ती की फोटो अपलोड करें और रोग, गंभीरता, जैविक व रासायनिक उपचार जानें।'
              : 'Upload a crop leaf photo with crop & location to get disease detection, severity, organic & chemical treatments.'}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload & Inputs */}
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop</label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {['Tomato', 'Wheat', 'Rice', 'Potato', 'Mustard'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <label className="block border-2 border-dashed border-emerald-300 rounded-2xl p-6 text-center bg-emerald-50/40 hover:bg-emerald-50 cursor-pointer transition">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded leaf"
                  className="max-h-48 mx-auto rounded-xl object-contain shadow-sm"
                />
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {lang === 'hi'
                      ? 'पत्ती की फोटो चुनें या कैमरे से खींचें'
                      : 'Click to upload leaf image or open camera'}
                  </div>
                  <div className="text-xs text-slate-500">JPG, PNG up to 5MB</div>
                </div>
              )}
            </label>

            <button
              type="button"
              disabled={analyzing}
              onClick={() => runAnalysis()}
              className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>
                {analyzing
                  ? 'Running Vision Analysis...'
                  : lang === 'hi'
                  ? 'रोग की जांच करें'
                  : 'Analyze Leaf Image'}
              </span>
            </button>

            {/* Quick Sample Test Presets */}
            <div className="space-y-2 pt-2 border-t">
              <div className="text-xs font-bold text-slate-600 uppercase">
                Or Test Instantly with Sample Field Cases:
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setCrop(p.crop);
                      setSampleId(p.id);
                      setSelectedFile(null);
                      setPreviewUrl('');
                      runAnalysis(p.id);
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-lime-100 text-slate-800 border border-slate-200 font-medium"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Result Panel */}
          {currentScan ? (
            <div className="rounded-2xl border border-slate-200 bg-[#f9fbf8] p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${severityStyle(
                        currentScan.severity
                      )}`}
                    >
                      Severity: {currentScan.severity}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                      Confidence: {currentScan.confidence}%
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 mt-2">
                    {lang === 'hi' ? currentScan.diseaseNameHi : currentScan.diseaseName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {currentScan.crop} • {currentScan.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      lang === 'hi'
                        ? `${currentScan.diseaseNameHi}. जैविक उपचार: ${currentScan.organicTreatmentHi}. रासायनिक उपचार: ${currentScan.chemicalTreatmentHi}`
                        : `${currentScan.diseaseName}. Organic treatment: ${currentScan.organicTreatment}. Chemical treatment: ${currentScan.chemicalTreatment}`,
                      lang
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'सुनें' : 'Read Advice'}</span>
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5 text-xs uppercase mb-1">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>{lang === 'hi' ? 'लक्षण (Symptoms)' : 'Observed Symptoms'}</span>
                  </div>
                  <p className="text-slate-700 text-xs leading-relaxed">
                    {lang === 'hi' && currentScan.symptomsHi
                      ? currentScan.symptomsHi
                      : currentScan.symptoms}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5 text-xs uppercase mb-1">
                    <Sparkles className="w-4 h-4 text-emerald-700" />
                    <span>
                      {lang === 'hi' ? 'जैविक उपचार (Organic Option)' : 'Organic Treatment'}
                    </span>
                  </div>
                  <p className="text-emerald-950 text-xs leading-relaxed">
                    {lang === 'hi' && currentScan.organicTreatmentHi
                      ? currentScan.organicTreatmentHi
                      : currentScan.organicTreatment}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5 text-xs uppercase mb-1">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    <span>
                      {lang === 'hi'
                        ? 'रासायनिक उपचार (Chemical Dosage)'
                        : 'Chemical Option & Safe Dosage'}
                    </span>
                  </div>
                  <p className="text-amber-950 text-xs leading-relaxed">
                    {lang === 'hi' && currentScan.chemicalTreatmentHi
                      ? currentScan.chemicalTreatmentHi
                      : currentScan.chemicalTreatment}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5 text-xs uppercase mb-1">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    <span>{lang === 'hi' ? 'रोकथाम (Prevention)' : 'Prevention Steps'}</span>
                  </div>
                  <p className="text-slate-700 text-xs leading-relaxed">
                    {lang === 'hi' && currentScan.preventionHi
                      ? currentScan.preventionHi
                      : currentScan.prevention}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="font-semibold text-slate-500">Sources:</span>
                {currentScan.sources.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700"
                  >
                    <span>{s.title}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Scan History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-slate-900">
          {lang === 'hi' ? 'पिछली जांच (Scan History)' : 'Past Disease Scans'}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {history.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentScan(item)}
              className="text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 bg-slate-50 space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-700">{item.crop}</span>
                <span className="text-slate-500">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="font-semibold text-sm text-slate-900 line-clamp-1">
                {lang === 'hi' ? item.diseaseNameHi : item.diseaseName}
              </div>
              <div className="text-xs text-slate-600">
                Severity: {item.severity} • {item.confidence}% confidence
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
