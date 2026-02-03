// src/components/PlaceTypeSelector.jsx
import React from 'react';

const PlaceTypeSelector = ({ formData, updateFormData }) => {
  const placeTypes = [
    { id: 'historical', icon: '🏛', label: 'میراث فرهنگی', description: 'آثار تاریخی، موزه‌ها' },
    { id: 'nature', icon: '🌿', label: 'جاذبه طبیعی', description: 'آبشار، جنگل، کوه' },
    { id: 'eco', icon: '🏠', label: 'بوم‌گردی', description: 'اقامتگاه محلی، تجربه‌های بومی' },
    { id: 'hotel', icon: '🏨', label: 'هتل / اقامتگاه', description: 'هتل، مهمانسرا، سوئیت' },
    { id: 'restaurant', icon: '🍽', label: 'رستوران / کافه', description: 'غذاخوری، کافه، چایخانه' },
    { id: 'shop', icon: '🛍', label: 'صنایع دستی', description: 'فروشگاه صنایع دستی، کارگاه' },
    { id: 'service', icon: '🚍', label: 'خدمات گردشگری', description: 'تورگردان، راهنما، حمل‌ونقل' }
  ];

  const handleSelect = (typeId) => {
    updateFormData('basicInfo', { placeType: typeId });
  };

  return (
    <div className="place-type-selector">
      <div className="section-header">
        <h2>انتخاب نوع مکان</h2>
        <p className="subtitle">لطفاً نوع مکان گردشگری را انتخاب کنید</p>
      </div>

      <div className="types-grid">
        {placeTypes.map((type) => (
          <div 
            key={type.id}
            className={`type-card ${formData.basicInfo.placeType === type.id ? 'selected' : ''}`}
            onClick={() => handleSelect(type.id)}
          >
            <div className="type-icon">{type.icon}</div>
            <div className="type-content">
              <h3>{type.label}</h3>
              <p>{type.description}</p>
            </div>
            <div className="checkmark">
              {formData.basicInfo.placeType === type.id && '✓'}
            </div>
          </div>
        ))}
      </div>

      {formData.basicInfo.placeType && (
        <div className="selected-info">
          <p>
            <strong>انتخاب شما:</strong> {
              placeTypes.find(t => t.id === formData.basicInfo.placeType)?.label
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default PlaceTypeSelector;