// src/components/PracticalInfoForm.jsx - نسخه اصلاح شده
import React from 'react';
import '../styles/practicalInfo.css'; // اضافه کردن CSS اختصاصی

const PracticalInfoForm = ({ formData, updateFormData }) => {
  const daysOfWeek = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  
  const facilitiesList = [
    { id: 'parking', label: 'پارکینگ', icon: '🅿️' },
    { id: 'restroom', label: 'سرویس بهداشتی', icon: '🚻' },
    { id: 'wifi', label: 'اینترنت', icon: '📶' },
    { id: 'cafe', label: 'کافه', icon: '☕' },
    { id: 'giftShop', label: 'فروشگاه', icon: '🛍️' },
    { id: 'guide', label: 'راهنما', icon: '🗣️' },
    { id: 'disabledAccess', label: 'دسترسی معلولین', icon: '♿' },
    { id: 'family', label: 'مناسب خانواده', icon: '👨‍👩‍👧‍👦' },
    { id: 'security', label: 'امنیت', icon: '👮' },
    { id: 'firstAid', label: 'کمک‌های اولیه', icon: '🏥' },
    { id: 'prayerRoom', label: 'نمازخانه', icon: '🕌' },
    { id: 'restaurant', label: 'رستوران', icon: '🍽️' }
  ];

  const handleFacilityToggle = (facilityId) => {
    const currentFacilities = formData.practicalInfo?.facilities || [];
    const newFacilities = currentFacilities.includes(facilityId)
      ? currentFacilities.filter(id => id !== facilityId)
      : [...currentFacilities, facilityId];
    
    updateFormData('practicalInfo', { facilities: newFacilities });
  };

  const handleDayToggle = (day) => {
    const currentDays = formData.practicalInfo?.workingDays || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];
    
    updateFormData('practicalInfo', { workingDays: newDays });
  };

  return (
    <div className="practical-info-form">
      <div className="section-header">
        <h2>🧭 اطلاعات کاربردی برای گردشگران</h2>
        <p className="subtitle">اطلاعات مفید برای برنامه‌ریزی بازدید</p>
      </div>

      <div className="form-grid">
        {/* ساعات کاری */}
        <div className="form-section full-width">
          <label className="section-label">🕐 ساعات کاری</label>
          <div className="time-section">
            <div className="time-inputs">
              <div className="time-group">
                <span className="time-label">از ساعت:</span>
                <input
                  type="time"
                  value={formData.practicalInfo?.openingTime || ''}
                  onChange={(e) => updateFormData('practicalInfo', { openingTime: e.target.value })}
                  className="time-input"
                />
              </div>
              <div className="time-group">
                <span className="time-label">تا ساعت:</span>
                <input
                  type="time"
                  value={formData.practicalInfo?.closingTime || ''}
                  onChange={(e) => updateFormData('practicalInfo', { closingTime: e.target.value })}
                  className="time-input"
                />
              </div>
            </div>
            
            <div className="days-section">
              <p className="days-title">روزهای فعالیت:</p>
              <div className="days-grid">
                {daysOfWeek.map(day => (
                  <label key={day} className="day-checkbox">
                    <input
                      type="checkbox"
                      checked={(formData.practicalInfo?.workingDays || []).includes(day)}
                      onChange={() => handleDayToggle(day)}
                      className="day-checkbox-input"
                    />
                    <span className="day-checkbox-custom"></span>
                    <span className="day-label">{day}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* هزینه ورودی */}
        <div className="form-group">
          <label htmlFor="entranceFee">💰 هزینه ورودی</label>
          <select
            id="entranceFee"
            value={formData.practicalInfo?.entranceFee || ''}
            onChange={(e) => updateFormData('practicalInfo', { entranceFee: e.target.value })}
            className="form-select"
          >
            <option value="">انتخاب کنید</option>
            <option value="free">رایگان</option>
            <option value="under-10">زیر ۱۰,۰۰۰ تومان</option>
            <option value="10-50">۱۰,۰۰۰ تا ۵۰,۰۰۰ تومان</option>
            <option value="50-100">۵۰,۰۰۰ تا ۱۰۰,۰۰۰ تومان</option>
            <option value="100-200">۱۰۰,۰۰۰ تا ۲۰۰,۰۰۰ تومان</option>
            <option value="over-200">بالای ۲۰۰,۰۰۰ تومان</option>
          </select>
        </div>

        {/* مدت زمان بازدید */}
        <div className="form-group">
          <label htmlFor="suggestedDuration">⏱️ مدت زمان پیشنهادی</label>
          <select
            id="suggestedDuration"
            value={formData.practicalInfo?.suggestedDuration || ''}
            onChange={(e) => updateFormData('practicalInfo', { suggestedDuration: e.target.value })}
            className="form-select"
          >
            <option value="">انتخاب کنید</option>
            <option value="30">نیم ساعت</option>
            <option value="60">۱ ساعت</option>
            <option value="90">۱٫۵ ساعت</option>
            <option value="120">۲ ساعت</option>
            <option value="180">۳ ساعت</option>
            <option value="240">۴ ساعت+</option>
          </select>
        </div>

        {/* بهترین فصل */}
        <div className="form-group">
          <label htmlFor="bestSeason">🌸 بهترین فصل بازدید</label>
          <select
            id="bestSeason"
            value={formData.practicalInfo?.bestSeason || ''}
            onChange={(e) => updateFormData('practicalInfo', { bestSeason: e.target.value })}
            className="form-select"
          >
            <option value="">همه فصول</option>
            <option value="spring">بهار</option>
            <option value="summer">تابستان</option>
            <option value="fall">پاییز</option>
            <option value="winter">زمستان</option>
            <option value="spring-fall">بهار و پاییز</option>
          </select>
        </div>

        {/* امکانات */}
        <div className="form-section full-width">
          <label className="section-label">🏪 امکانات موجود</label>
          <div className="facilities-grid">
            {facilitiesList.map(facility => (
              <div 
                key={facility.id} 
                className={`facility-item ${(formData.practicalInfo?.facilities || []).includes(facility.id) ? 'selected' : ''}`}
                onClick={() => handleFacilityToggle(facility.id)}
              >
                <div className="facility-icon">{facility.icon}</div>
                <div className="facility-label">{facility.label}</div>
                <div className="facility-check">
                  {(formData.practicalInfo?.facilities || []).includes(facility.id) && '✓'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* نکات اضافی */}
        <div className="form-group full-width">
          <label htmlFor="additionalNotes">📝 نکات اضافی</label>
          <textarea
            id="additionalNotes"
            value={formData.practicalInfo?.additionalNotes || ''}
            onChange={(e) => updateFormData('practicalInfo', { additionalNotes: e.target.value })}
            placeholder="هر نکته دیگری که برای گردشگر مهم است (مثلاً: نیاز به رزرو قبلی، محدودیت سنی، ...)"
            rows="4"
            className="form-textarea"
          />
        </div>
      </div>
    </div>
  );
};

export default PracticalInfoForm;