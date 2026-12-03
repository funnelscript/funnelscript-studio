import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Sparkles } from 'lucide-react';
import App from './App';
import { DataCalibrateDrawer } from './components/DataCalibrateDrawer';
import './index.css';

function StudioRoot() {
  const [calibrateOpen, setCalibrateOpen] = useState(false);
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <App />
      <button
        onClick={() => setCalibrateOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center space-x-2 px-4 py-2 rounded-full bg-brandStrong hover:bg-[#6248E6] text-white text-xs font-semibold shadow-xl shadow-[#725CFF]/30 border border-[#B5A9FF]/30 transition"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>CSV Calibrate &amp; OR Solver</span>
      </button>
      <DataCalibrateDrawer open={calibrateOpen} onClose={() => setCalibrateOpen(false)} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StudioRoot />
  </React.StrictMode>
);
