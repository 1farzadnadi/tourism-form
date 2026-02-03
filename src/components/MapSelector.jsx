// src/components/MapSelector.jsx
import React, { useState, useEffect } from 'react';
import './MapSelector.css';

const MapSelector = ({ initialPosition, onPositionSelect }) => {
  const [position, setPosition] = useState(initialPosition || { lat: 35.6892, lng: 51.3890 });
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // موقعیت تهران به عنوان پیش‌فرض
  const defaultCenter = { lat: 35.6892, lng: 51.3890 };

  useEffect(() => {
    if (initialPosition?.lat && initialPosition?.lng) {
      setPosition(initialPosition);
    }
  }, [initialPosition]);

  const handleMapClick = (e) => {
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // تبدیل مختصات صفحه به مختصات جغرافیایی (ساده‌سازی)
    const lat = defaultCenter.lat + (rect.height/2 - y) * 0.01;
    const lng = defaultCenter.lng + (x - rect.width/2) * 0.01;
    
    const newPosition = {
      lat: parseFloat(lat.toFixed(6)),
      lng: parseFloat(lng.toFixed(6))
    };
    
    setPosition(newPosition);
    onPositionSelect(newPosition);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      // جستجوی ساده برای شهرهای ایران
      const iranCities = {
        'تهران': { lat: 35.6892, lng: 51.3890 },
        'مشهد': { lat: 36.2605, lng: 59.6168 },
        'اصفهان': { lat: 32.6546, lng: 51.6680 },
        'شیراز': { lat: 29.5926, lng: 52.5836 },
        'تبریز': { lat: 38.0962, lng: 46.2738 },
        'کرج': { lat: 35.8400, lng: 50.9391 },
        'قم': { lat: 34.6399, lng: 50.8759 },
        'اهواز': { lat: 31.3183, lng: 48.6706 },
        'کرمانشاه': { lat: 34.3142, lng: 47.0650 },
        'ارومیه': { lat: 37.5527, lng: 45.0759 },
        'رشت': { lat: 37.2808, lng: 49.5832 },
        'زاهدان': { lat: 29.4960, lng: 60.8629 },
        'کرمان': { lat: 30.2839, lng: 57.0834 },
        'همدان': { lat: 34.7989, lng: 48.5150 },
        'یزد': { lat: 31.8974, lng: 54.3569 },
      };
      
      const found = Object.entries(iranCities).filter(([city]) => 
        city.includes(searchQuery)
      );
      
      setSuggestions(found.map(([city, pos]) => ({ city, ...pos })));
      
    } catch (error) {
      console.error('خطا در جستجو:', error);
    }
  };

  const handleManualInput = () => {
    const lat = parseFloat(prompt('عرض جغرافیایی (مثلاً 35.6892):', position.lat));
    const lng = parseFloat(prompt('طول جغرافیایی (مثلاً 51.3890):', position.lng));
    
    if (!isNaN(lat) && !isNaN(lng)) {
      const newPosition = { lat, lng };
      setPosition(newPosition);
      onPositionSelect(newPosition);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setPosition(suggestion);
    onPositionSelect(suggestion);
    setSearchQuery('');
    setSuggestions([]);
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPosition = {
            lat: parseFloat(pos.coords.latitude.toFixed(6)),
            lng: parseFloat(pos.coords.longitude.toFixed(6))
          };
          setPosition(newPosition);
          onPositionSelect(newPosition);
        },
        (error) => {
          alert('دسترسی به موقعیت مکانی میسر نشد');
        }
      );
    }
  };

  return (
    <div className="map-selector">
      <div className="map-controls">
        <div className="search-box">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجوی شهر (تهران، مشهد، اصفهان...)"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch}>🔍</button>
        </div>
        
        <div className="map-buttons">
          <button onClick={handleUseCurrentLocation} className="btn-location">
            📍 موقعیت فعلی
          </button>
          <button onClick={handleManualInput} className="btn-manual">
            ⌨️ وارد دستی
          </button>
        </div>
      </div>

      {/* پیشنهادات */}
      {suggestions.length > 0 && (
        <div className="suggestions-list">
          {suggestions.map((suggestion, index) => (
            <div 
              key={index}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              {suggestion.city} ({suggestion.lat.toFixed(4)}, {suggestion.lng.toFixed(4)})
            </div>
          ))}
        </div>
      )}

      {/* نقشه ساده */}
      <div 
        className="simple-map"
        onClick={handleMapClick}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
      >
        <div className="map-grid">
          {/* خطوط شبکه‌ای نقشه */}
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`h-${i}`} className="grid-line horizontal"></div>
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`v-${i}`} className="grid-line vertical"></div>
          ))}
        </div>
        
        {/* نشانگر موقعیت */}
        <div 
          className="map-marker"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)'
          }}
        >
          📌
        </div>
        
        {/* مختصات فعلی روی نقشه */}
        <div className="map-coordinates">
          <div className="coord-display">
            <span>عرض: {position.lat.toFixed(6)}</span>
            <span>طول: {position.lng.toFixed(6)}</span>
          </div>
        </div>
      </div>

      <div className="map-instructions">
        <p>💡 روی نقشه کلیک کنید تا موقعیت انتخاب شود یا از جستجو استفاده کنید</p>
        <p>📍 موقعیت انتخاب شده: <strong>{position.lat.toFixed(6)}, {position.lng.toFixed(6)}</strong></p>
        <a 
          href={`https://maps.google.com/?q=${position.lat},${position.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="map-link"
        >
          🗺️ مشاهده در Google Maps
        </a>
      </div>
    </div>
  );
};

export default MapSelector;