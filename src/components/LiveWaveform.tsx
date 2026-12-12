import React, { useEffect, useRef, useState } from 'react';
import { Activity, Play, Pause, Zap, BarChart2 } from 'lucide-react';
import { Language, SensorStation } from '../types/edge';

interface LiveWaveformProps {
  lang: Language;
  activeStation: SensorStation;
}

export const LiveWaveform: React.FC<LiveWaveformProps> = ({ lang, activeStation }) => {
  const isAr = lang === 'ar';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  const isAnomaly = activeStation.vibration > 0.85;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    const render = () => {
      if (!running) return;

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      // Dark background with technical grid
      ctx.fillStyle = '#060a12';
      ctx.fillRect(0, 0, width, height);

      // Draw oscilloscope grid lines
      ctx.strokeStyle = '#111a2d';
      ctx.lineWidth = 1;

      // Vertical grid lines
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Horizontal grid lines
      for (let y = 0; y < height; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center reference line (0.00 G)
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      // Threshold lines (+0.85 G and -0.85 G)
      const thresholdPixel = (height * 0.38) * (0.85 / 1.2);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
      ctx.setLineDash([4, 4]);
      
      // Upper threshold line
      ctx.beginPath();
      ctx.moveTo(0, centerY - thresholdPixel);
      ctx.lineTo(width, centerY - thresholdPixel);
      ctx.stroke();

      // Lower threshold line
      ctx.beginPath();
      ctx.moveTo(0, centerY + thresholdPixel);
      ctx.lineTo(width, centerY + thresholdPixel);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label threshold
      ctx.fillStyle = 'rgba(244, 63, 94, 0.7)';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText('+0.85G (LIMIT)', 8, centerY - thresholdPixel - 4);
      ctx.fillText('-0.85G (LIMIT)', 8, centerY + thresholdPixel + 12);

      // Animate phase
      if (!isPaused) {
        phaseRef.current += isAnomaly ? 0.22 : 0.08;
      }

      // Draw dynamic vibration wave
      ctx.beginPath();
      ctx.lineWidth = isAnomaly ? 2.5 : 2;
      ctx.strokeStyle = isAnomaly ? '#f43f5e' : '#10b981';

      const amplitude = Math.min(height * 0.42, (height * 0.38) * (activeStation.vibration / 1.1));
      const freq = activeStation.rpm ? activeStation.rpm / 60 : 50;

      for (let x = 0; x < width; x++) {
        const t = x / 60 + phaseRef.current;
        // Primary fundamental harmonic
        let y = Math.sin(t * (freq / 30)) * amplitude;

        // Add harmonics and high-frequency jitter if anomaly is present
        if (isAnomaly) {
          y += Math.sin(t * 3.5) * (amplitude * 0.4);
          y += Math.sin(t * 7.2) * (amplitude * 0.25);
          y += (Math.random() - 0.5) * 8; // Bearing noise / cavitation chatter
        } else {
          y += Math.sin(t * 2) * (amplitude * 0.15);
        }

        const plotY = centerY - y;
        if (x === 0) {
          ctx.moveTo(x, plotY);
        } else {
          ctx.lineTo(x, plotY);
        }
      }
      ctx.stroke();

      // Neon glow effect on current waveform
      ctx.shadowBlur = isAnomaly ? 14 : 8;
      ctx.shadowColor = isAnomaly ? '#f43f5e' : '#10b981';
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset

      if (!isPaused) {
        animationFrameRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [activeStation.vibration, activeStation.rpm, isAnomaly, isPaused]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col justify-between">
      {/* Waveform Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <Activity className={`w-4 h-4 ${isAnomaly ? 'text-rose-400 animate-bounce' : 'text-emerald-400'}`} />
          <h2 className="font-bold text-sm text-slate-200">
            {isAr ? 'راسم الإشارة الطيفية للاهتزاز (Oscilloscope)' : 'Vibration Spectral Oscilloscope'}
          </h2>
          <span className="text-xs px-2 py-0.5 rounded font-mono font-medium bg-slate-800 text-slate-400">
            {activeStation.id}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isAnomaly && (
            <span className="px-2 py-0.5 text-[11px] font-bold bg-rose-950 text-rose-300 border border-rose-500/50 rounded animate-pulse">
              {isAr ? 'تجاوز حد الأمان' : 'OVER LIMIT'}
            </span>
          )}
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition text-xs flex items-center gap-1"
            title={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="relative w-full rounded-lg overflow-hidden border border-slate-800 bg-[#060a12]">
        <canvas
          ref={canvasRef}
          width={640}
          height={200}
          className="w-full h-44 object-cover block"
        />

        {/* Live HUD overlay */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 pointer-events-none">
          <div className="px-2 py-1 bg-slate-900/80 backdrop-blur border border-slate-800 rounded text-[11px] font-mono">
            <span className="text-slate-400">PEAK: </span>
            <span className={`font-bold ${isAnomaly ? 'text-rose-400' : 'text-emerald-400'}`}>
              {activeStation.vibration.toFixed(2)} G
            </span>
          </div>
          <div className="px-2 py-1 bg-slate-900/80 backdrop-blur border border-slate-800 rounded text-[11px] font-mono">
            <span className="text-slate-400">FREQ: </span>
            <span className="text-sky-300">
              {(activeStation.rpm / 60).toFixed(1)} Hz
            </span>
          </div>
        </div>
      </div>

      {/* Footer telemetry details */}
      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-center text-xs">
        <div className="bg-slate-950/60 p-2 rounded border border-slate-800/50">
          <span className="text-[10px] text-slate-500 block mb-0.5">{isAr ? 'التردد الأساسي' : 'Fundamental'}</span>
          <span className="font-mono font-bold text-slate-300">{(activeStation.rpm / 60).toFixed(0)} Hz</span>
        </div>
        <div className="bg-slate-950/60 p-2 rounded border border-slate-800/50">
          <span className="text-[10px] text-slate-500 block mb-0.5">{isAr ? 'طاقة الاهتزاز RMS' : 'Vibration RMS'}</span>
          <span className="font-mono font-bold text-slate-300">{(activeStation.vibration * 0.707).toFixed(2)} G</span>
        </div>
        <div className="bg-slate-950/60 p-2 rounded border border-slate-800/50">
          <span className="text-[10px] text-slate-500 block mb-0.5">{isAr ? 'عامل القمة Crest' : 'Crest Factor'}</span>
          <span className="font-mono font-bold text-slate-300">1.41</span>
        </div>
      </div>
    </div>
  );
};
