import React, { useState } from 'react';
import './App.css';

function App() {
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Giriş Ekranı, 2: Başarı Ekranı

  const generateKeychain = async () => {
    if (!mood.trim()) return alert("Lütfen nasıl hissettiğini yaz!");
    
    setLoading(true);
    try {
      // Backend'deki /scad endpoint'ine POST isteği atıyoruz
      const response = await fetch('http://127.0.0.1:5000/scad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: mood }), // Backend "text" anahtarını bekliyor
      });

      if (response.ok) {
        // Gelen .scad dosyasını indiriyoruz
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `anahtarlik_${Date.now()}.scad`; 
        document.body.appendChild(a);
        a.click();
        a.remove();
        setStep(2); // Başarı ekranına (Success) geç
      } else {
        const err = await response.json();
        alert("Hata: " + (err.error || "Sunucu hatası"));
      }
    } catch (error) {
      console.error("Hata:", error);
      alert("Backend sunucusuna bağlanılamadı. Terminalde python3 app.py'nin çalıştığından emin ol!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        {step === 1 ? (
          <div className="card">
            <h1>How are you feeling today?</h1>
            <p className="subtitle">Describe your mood in a few sentences and we will create a personalized keychain design for you.</p>
            <textarea 
              value={mood} 
              onChange={(e) => setMood(e.target.value)}
              placeholder="Tell us about your mood..."
            />
            <button className="btn-generate" onClick={generateKeychain} disabled={loading}>
              {loading ? "Generating..." : "Generate Keychain"}
            </button>
          </div>
        ) : (
          <div className="card">
            <h1>Your keychain is ready!</h1>
            <div className="success-icon-container">
              <svg className="success-check" viewBox="0 0 52 52">
                <circle className="success-check-circle" cx="26" cy="26" r="25" fill="none"/>
                <path className="success-check-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
              </svg>
            </div>
            <p>Your unique keychain design has been downloaded as a .scad file.</p>
            <button className="btn-back" onClick={() => {setStep(1); setMood('');}}>
              Create Another
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;