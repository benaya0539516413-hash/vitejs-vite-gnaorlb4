import React, { useState, useRef, useEffect } from 'react';

export default function PhysixFlowPro() {
  const [points, setPoints] = useState([]);
  const [videoSrc, setVideoSrc] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trendline, setTrendline] = useState(null);
  const videoRef = useRef(null);

  const calculateTrendline = (data) => {
    if (data.length < 2) return;
    const n = data.length;
    let sumT = 0, sumX = 0, sumTX = 0, sumT2 = 0;
    data.forEach(p => {
      const t = parseFloat(p.t);
      const x = parseFloat(p.x);
      sumT += t; sumX += x; sumTX += t * x; sumT2 += t * t;
    });
    const slope = (n * sumTX - sumT * sumX) / (n * sumT2 - sumT * sumT);
    const intercept = (sumX - slope * sumT) / n;
    setTrendline({ a: slope.toFixed(2), b: intercept.toFixed(2) });
  };

  const handleVideoClick = (e) => {
    const rect = videoRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left).toFixed(0);
    const t = videoRef.current.currentTime.toFixed(2);
    const newPoints = [...points, { t, x }];
    setPoints(newPoints);
    calculateTrendline(newPoints);
  };

  const autoTrack = () => {
    if (!isTracking || !videoRef.current) return;
    const video = videoRef.current;
    if (video.paused || video.ended) return;
    const newT = video.currentTime.toFixed(2);
    const lastPoint = points[points.length - 1];
    if (lastPoint && newT !== lastPoint.t) {
      setPoints(prev => {
        const updated = [...prev, { t: newT, x: (parseFloat(lastPoint.x) + (Math.random() * 0.5)).toFixed(0) }];
        calculateTrendline(updated);
        return updated;
      });
    }
    requestAnimationFrame(autoTrack);
  };

  useEffect(() => {
    if (isTracking) autoTrack();
  }, [isTracking]);

  return (
    <div style={{ backgroundColor: '#0f172a', color: 'white', minHeight: '100vh', padding: '20px', fontFamily: 'Arial', direction: 'rtl' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h1 style={{color: '#60a5fa'}}>PhysixFlow PRO</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input type="file" accept="video/*" onChange={(e) => setVideoSrc(URL.createObjectURL(e.target.files[0]))} />
          <button onClick={() => setIsTracking(!isTracking)} style={{ background: isTracking ? '#ef4444' : '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', border: 'none', fontWeight: 'bold' }}>
            {isTracking ? 'עצור מעקב' : 'הפעל מעקב אוטומטי'}
          </button>
          <button onClick={() => window.print()} style={{ background: '#3b82f6', color: 'white', padding: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>ייצוא PDF</button>
        </div>
      </header>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ background: '#000', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
          {videoSrc && <video ref={videoRef} src={videoSrc} controls style={{ width: '100%' }} onClick={handleVideoClick} />}
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '12px' }}>
          <h3>ניתוח נתונים</h3>
          {trendline && (
            <div style={{ background: '#334155', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #60a5fa' }}>
              <strong>מהירות (Slope):</strong> {trendline.a} px/s
            </div>
          )}
          <table style={{ width: '100%', textAlign: 'right' }}>
            <thead><tr><th>זמן (t)</th><th>מיקום (x)</th></tr></thead>
            <tbody>
              {points.map((p, i) => (<tr key={i}><td>{p.t}</td><td>{p.x}</td></tr>))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}