import React, { useState, useRef } from 'react';
import API from '../services/api';
import { Upload, Camera, Sparkles, CheckCircle2, AlertTriangle, Eye, Download, RefreshCw, FileText, Layers, ChevronDown, ThumbsUp, ThumbsDown, Info, ShieldCheck } from 'lucide-react';

export default function Analyze() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [multiFiles, setMultiFiles] = useState([]);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [error, setError] = useState('');
  
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [batchResult, setBatchResult] = useState(null);
  const [showGradCam, setShowGradCam] = useState(true);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setDiagnosisResult(null);
      setError('');
    }
  };

  const handleBatchFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 10) {
      setError("Maximum 10 images allowed per batch scan.");
      return;
    }
    setMultiFiles(files);
    setBatchResult(null);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select or capture a leaf image first.");
      return;
    }

    setLoading(true);
    setError('');
    setDiagnosisResult(null);
    setFeedbackSent(false);

    try {
      setProcessingStep('Preparing leaf image...');
      await new Promise(r => setTimeout(r, 300));
      setProcessingStep('Evaluating image quality (blur & lighting)...');
      await new Promise(r => setTimeout(r, 400));
      setProcessingStep('Executing PyTorch MobileNetV3 pathology model...');

      const formData = new FormData();
      formData.append('file', selectedFile);
      if (notes) formData.append('notes', notes);

      const res = await API.post('/diagnosis/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setProcessingStep('Generating Grad-CAM heatmap & recommendations...');
      await new Promise(r => setTimeout(r, 300));

      setDiagnosisResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Leaf analysis failed. Please check image format and retry.');
    } finally {
      setLoading(false);
      setProcessingStep('');
    }
  };

  const handleBatchAnalyze = async () => {
    if (multiFiles.length === 0) {
      setError("Please select images for batch scan.");
      return;
    }

    setLoading(true);
    setError('');
    setBatchResult(null);

    try {
      setProcessingStep(`Analyzing ${multiFiles.length} leaf images...`);
      const formData = new FormData();
      multiFiles.forEach(f => formData.append('files', f));

      const res = await API.post('/diagnosis/batch-analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setBatchResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Batch analysis failed.');
    } finally {
      setLoading(false);
      setProcessingStep('');
    }
  };

  const handleFeedback = async (isCorrect) => {
    if (!diagnosisResult) return;
    try {
      await API.post('/feedback', {
        diagnosis_id: diagnosisResult.id,
        is_correct: isCorrect,
        comments: isCorrect ? "Confirmed correct by user." : "User flagged potential misclassification."
      });
      setFeedbackSent(true);
    } catch (err) {
      console.error(err);
    }
  };

  const downloadPdfReport = async () => {
    if (!diagnosisResult) return;
    try {
      const res = await API.get(`/diagnosis/${diagnosisResult.id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `AgroVision_Diagnosis_${diagnosisResult.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to download PDF report.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>AI PATHOLOGY SCANNER</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Leaf Disease Analysis</h1>
          <p className="text-xs text-slate-400 mt-1">Upload a clear leaf image for real-time computer vision pathology classification</p>
        </div>

        {/* Single vs Batch Switcher */}
        <div className="flex items-center space-x-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => { setIsBatchMode(false); setError(''); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${!isBatchMode ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Single Leaf Scan
          </button>
          <button
            onClick={() => { setIsBatchMode(true); setError(''); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${isBatchMode ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Multi-Leaf Batch
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-2xl flex items-center space-x-3 text-xs text-rose-300">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Scanner Section */}
      {!isBatchMode ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upload Box Column */}
          <div className="lg:col-span-5 space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-800 hover:border-emerald-500/60 bg-slate-900/60 rounded-3xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[320px] relative overflow-hidden group"
            >
              {previewUrl ? (
                <div className="relative w-full h-64 rounded-2xl overflow-hidden border border-slate-700">
                  <img src={previewUrl} alt="Leaf Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                    Click to change image
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Click or Drag & Drop Leaf Image</p>
                    <p className="text-xs text-slate-400 mt-1">Supports JPG, JPEG, PNG, WEBP (Max 10MB)</p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Note Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Optional Field / Plant Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Tomato Row 4 - lower canopy leaf"
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAnalyze}
                disabled={loading || !selectedFile}
                className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 text-sm"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run AI Classification</span>
                  </>
                )}
              </button>

              {previewUrl && (
                <button
                  onClick={() => { setSelectedFile(null); setPreviewUrl(null); setDiagnosisResult(null); }}
                  className="px-4 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {loading && (
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-2 text-center">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs font-medium text-emerald-400">{processingStep}</p>
              </div>
            )}
          </div>

          {/* Diagnosis Result Display Column */}
          <div className="lg:col-span-7">
            {diagnosisResult ? (
              <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-6">
                {/* Result Header */}
                <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-[11px] font-mono text-slate-400">CROP: {diagnosisResult.crop_name.toUpperCase()}</span>
                    <h2 className="text-2xl font-black text-white mt-0.5">
                      {diagnosisResult.predicted_disease_name}
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${diagnosisResult.is_healthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'}`}>
                      {diagnosisResult.is_healthy ? 'HEALTHY' : `DISEASED (${diagnosisResult.severity_estimate})`}
                    </span>
                    <div className="text-xs text-slate-400 mt-1">
                      Health Index: <span className="font-mono font-bold text-emerald-400">{diagnosisResult.plant_health_score}/100</span>
                    </div>
                  </div>
                </div>

                {/* Quality Check Status */}
                {diagnosisResult.image_quality_status !== 'Good' && (
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl flex items-center space-x-3 text-xs text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <span className="font-semibold">Image Quality Warning:</span> {diagnosisResult.image_quality_reason}
                    </div>
                  </div>
                )}

                {/* Image vs Grad-CAM Visual Heatmap */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-300">AI Visual Attention Heatmap</span>
                    <button
                      onClick={() => setShowGradCam(!showGradCam)}
                      className="text-xs text-emerald-400 hover:underline flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{showGradCam ? 'Show Original Image' : 'Show Grad-CAM Heatmap'}</span>
                    </button>
                  </div>
                  <div className="relative h-64 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                    <img
                      src={showGradCam ? diagnosisResult.heatmap_image_path : diagnosisResult.original_image_path}
                      alt="Visual Diagnosis"
                      className="w-full h-full object-contain"
                      onError={(e) => { e.target.src = diagnosisResult.original_image_path; }}
                    />
                    <div className="absolute bottom-3 left-3 bg-slate-950/80 px-2.5 py-1 rounded-lg text-[10px] font-mono text-slate-300 border border-slate-800">
                      {showGradCam ? 'Grad-CAM Attention Map (Warm colors = Pathological region)' : 'Original Leaf Upload'}
                    </div>
                  </div>
                </div>

                {/* Confidence & Top-K Predictions */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Classification Confidence</span>
                    <span className="font-mono font-bold text-emerald-400">{diagnosisResult.confidence.toFixed(1)}% ({diagnosisResult.confidence_level} Confidence)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${diagnosisResult.confidence}%` }}></div>
                  </div>

                  {diagnosisResult.top_k_json && (
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Top-K Neural Probabilities</span>
                      {diagnosisResult.top_k_json.map((k, i) => (
                        <div key={i} className="flex items-center justify-between text-xs text-slate-300">
                          <span className="truncate max-w-[240px]">{i+1}. {k.disease_name}</span>
                          <span className="font-mono text-slate-400">{k.confidence.toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actionable Recommendations */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>AI-Assisted Management Recommendations</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {diagnosisResult.recommendations_json?.map((rec, idx) => (
                      <li key={idx} className="flex items-start space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* PDF & Feedback Actions */}
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <button
                    onClick={downloadPdfReport}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center space-x-2 border border-slate-700 transition-colors"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>Download Official PDF Report</span>
                  </button>

                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <span>Helpful?</span>
                    {feedbackSent ? (
                      <span className="text-emerald-400 font-semibold">Feedback Recorded ✓</span>
                    ) : (
                      <>
                        <button onClick={() => handleFeedback(true)} className="p-1.5 bg-slate-800 hover:bg-emerald-600/20 text-slate-300 hover:text-emerald-400 rounded-lg">
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleFeedback(false)} className="p-1.5 bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 rounded-lg">
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/40 border border-slate-800 border-dashed p-12 rounded-3xl text-center text-slate-500 space-y-3 min-h-[400px] flex flex-col items-center justify-center">
                <Info className="w-10 h-10 text-slate-600" />
                <p className="text-sm font-semibold text-slate-400">No Leaf Diagnosis Generated Yet</p>
                <p className="text-xs text-slate-500 max-w-sm">Select or drop a leaf image on the left and click "Run AI Classification" to view confidence, Grad-CAM heatmaps, and management advice.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Multi-Leaf Batch Scanner Section */
        <div className="bg-slate-900/90 border border-slate-800 p-8 rounded-3xl space-y-6">
          <div className="text-center max-w-lg mx-auto space-y-3">
            <Layers className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-xl font-bold text-white">Multi-Leaf Field Batch Scanner</h3>
            <p className="text-xs text-slate-400">Upload up to 10 leaf images simultaneously for field-level disease prevalence screening.</p>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleBatchFileChange}
              className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
            />
          </div>

          {multiFiles.length > 0 && (
            <div className="text-center">
              <button
                onClick={handleBatchAnalyze}
                disabled={loading}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
              >
                {loading ? processingStep : `Analyze All ${multiFiles.length} Leaves`}
              </button>
            </div>
          )}

          {batchResult && (
            <div className="space-y-6 pt-6 border-t border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400">Images Analyzed</span>
                  <div className="text-2xl font-black text-white mt-1">{batchResult.images_analyzed}</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400">Healthy Ratio</span>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{batchResult.healthy_count} / {batchResult.images_analyzed}</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400">Dominant Pathotype</span>
                  <div className="text-lg font-bold text-rose-400 mt-1">{batchResult.most_common_prediction}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {batchResult.diagnoses.map((d, i) => (
                  <div key={i} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <img src={d.original_image_path} alt="Scan" className="w-full h-32 object-cover rounded-lg" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{d.predicted_disease_name}</span>
                      <span className="font-mono text-emerald-400">{d.confidence.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
