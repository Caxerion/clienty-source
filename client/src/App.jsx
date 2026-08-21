import { useState, useEffect } from 'react'
import DownloaderForm from './components/DownloaderForm'
import './App.css'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightMode, setLightMode] = useState(false);

  useEffect(() => {
    if (lightMode) {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [lightMode]);

  return (
    <div className="sheet">
      <div className="letterhead">
        <div className="mark">
          <span>Clienty</span>
        </div>
        <div className="menu-wrap">
          <button className="option-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span></span>
            <span></span>
            <span></span> 
          </button>

          <div className={`menu-dropdown ${menuOpen ? 'open' : ''}`}>
            <a href="https://github.com/Caxerion/clienty-source1" target="_blank" rel="noopener noreferrer" className="menu-item" onClick={() => { setMenuOpen(false); }}>
              <i className="fa-brands fa-github"></i> Source
            </a>
            <button className="menu-item" onClick={() => { setMenuOpen(false); setLightMode(!lightMode); }}>
              <i className={`fa-solid ${lightMode ? 'fa-moon' : 'fa-sun'}`}></i> {lightMode ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
        </div>
      </div>

      <h1>clienty downloader</h1>
      <p className="parara">
        Paste a video URL, choose what you want out of it, clienty will fetch convert it from.
      </p>

      <DownloaderForm />

      <footer>clienty real convsersation with cli-dl and yt-dlp</footer>
    </div>
  );
}