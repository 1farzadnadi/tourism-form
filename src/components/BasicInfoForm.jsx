// src/components/BasicInfoForm.jsx - نسخه کامل
import React, { useState, useEffect } from 'react';
import { getCurrentLocation } from '../utils/location';
import { getCitiesByProvince } from '../utils/schema';

const BasicInfoForm = ({ formData, updateFormData }) => {
  const [provinces] = useState([
    'آذربایجان شرقی', 'آذربایجان غربی', 'اردبیل', 'اصفهان', 'البرز', 'ایلام',
    'بوشهر', 'تهران', 'چهارمحال و بختیاری', 'خراسان جنوبی', 'خراسان رضوی',
    'خراسان شمالی', 'خوزستان', 'زنجان', 'سمنان', 'سیستان و بلوچستان',
    'فارس', 'قزوین', 'قم', 'کردستان', 'کرمان', 'کرمانشاه', 'کهگیلویه و بویراحمد',
    'گلستان', 'گیلان', 'لرستان', 'مازندران', 'مرکزی', 'هرمزگان', 'همدان', 'یزد'
  ]);

  const [cities, setCities] = useState([]);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [specificFields, setSpecificFields] = useState({ title: '', fields: [] });
  const [locationMethod, setLocationMethod] = useState('current'); // 'current', 'manual', 'map'

  // وقتی استان تغییر کرد، شهرهایش رو بیار
  useEffect(() => {
    if (formData.basicInfo?.province) {
      const provinceCitiesList = getCitiesByProvince(formData.basicInfo.province);
      setCities(provinceCitiesList);
      
      // اگر شهری که قبلاً انتخاب شده در لیست جدید نیست، ریستش کن
      if (!provinceCitiesList.includes(formData.basicInfo.city)) {
        updateFormData('basicInfo', { ...formData.basicInfo, city: '' });
      }
    } else {
      setCities([]);
      updateFormData('basicInfo', { ...formData.basicInfo, city: '' });
    }
  }, [formData.basicInfo?.province]);

  // وقتی نوع مکان تغییر کرد، فیلدهای خاص رو تنظیم کن
  useEffect(() => {
    const fields = getSpecificFields(formData.basicInfo?.placeType);
    setSpecificFields(fields);
  }, [formData.basicInfo?.placeType]);

  // تابع تعیین فیلدهای خاص بر اساس نوع مکان
  const getSpecificFields = (placeType) => {
    switch(placeType) {
      case 'historical':
        return {
          title: 'میراث فرهنگی',
          fields: [
            {
              id: 'historicalPeriod',
              label: 'دوره تاریخی',
              type: 'select',
              options: ['پیش از تاریخ', 'هخامنشی', 'اشکانی', 'ساسانی', 'اسلامی اولیه', 'صفوی', 'قاجار', 'پهلوی', 'معاصر']
            },
            {
              id: 'registerNumber',
              label: 'شماره ثبت ملی',
              type: 'text',
              placeholder: 'مثلاً: ۱۲۳۴'
            },
            {
              id: 'architecturalStyle',
              label: 'سبک معماری',
              type: 'select',
              options: ['ایرانی', 'اسلامی', 'کلاسیک', 'مدرن', 'ترکیبی']
            }
          ]
        };
      
      case 'nature':
        return {
          title: 'جاذبه طبیعی',
          fields: [
            {
              id: 'naturalType',
              label: 'نوع جاذبه',
              type: 'select',
              options: ['کوهستان', 'دشت', 'جنگل', 'رودخانه', 'آبشار', 'دریاچه', 'غار', 'چشمه', 'بیابان', 'پارک جنگلی', 'پارک ملی', 'پارک شهری', 'تالاب', 'جزیره', 'ساحل']
            },
            {
              id: 'areaSize',
              label: 'مساحت (هکتار)',
              type: 'number',
              placeholder: 'مثلاً: ۵۰۰'
            },
            {
              id: 'protectedArea',
              label: 'منطقه حفاظت شده',
              type: 'select',
              options: ['بله', 'خیر']
            }
          ]
        };
      
      case 'eco':
        return {
          title: 'بوم‌گردی',
          fields: [
            {
              id: 'accommodationType',
              label: 'نوع اقامت',
              type: 'select',
              options: ['اتاق', 'کلبه', 'چادر', 'سوئیت', 'ویلا']
            },
            {
              id: 'capacity',
              label: 'ظرفیت (نفر)',
              type: 'number',
              placeholder: 'تعداد مهمان قابل پذیرش'
            },
            {
              id: 'localExperience',
              label: 'تجربه‌های محلی',
              type: 'text',
              placeholder: 'مثلاً: نان محلی، موسیقی بومی'
            }
          ]
        };
      
      case 'hotel':
        return {
          title: 'هتل / اقامتگاه',
          fields: [
            {
              id: 'starRating',
              label: 'درجه (ستاره)',
              type: 'select',
              options: ['بدون ستاره', '۱ ستاره', '۲ ستاره', '۳ ستاره', '۴ ستاره', '۵ ستاره', 'اقامتگاه بوم‌گردی']
            },
            {
              id: 'roomCount',
              label: 'تعداد اتاق',
              type: 'number',
              placeholder: 'تعداد اتاق‌های موجود'
            },
            {
              id: 'establishmentYear',
              label: 'سال تأسیس',
              type: 'number',
              placeholder: 'مثلاً: ۱۳۹۵'
            }
          ]
        };
      
      case 'restaurant':
        return {
          title: 'رستوران / کافه',
          fields: [
            {
              id: 'cuisineType',
              label: 'نوع غذا',
              type: 'select',
              options: ['ایرانی', 'محلی', 'فست‌فود', 'بین‌المللی', 'دریایی', 'گیاهخواری', 'کافه']
            },
            {
              id: 'signatureDish',
              label: 'غذای ویژه',
              type: 'text',
              placeholder: 'غذای معروف و خاص'
            },
            {
              id: 'capacity',
              label: 'ظرفیت (نفر)',
              type: 'number',
              placeholder: 'تعداد مشتری همزمان'
            }
          ]
        };
      
      case 'shop':
        return {
          title: 'صنایع دستی',
          fields: [
            {
              id: 'productType',
              label: 'نوع محصول',
              type: 'select',
              options: ['فرش و گلیم', 'سفال و سرامیک', 'میناکاری', 'خاتم‌کاری', 'منبت‌کاری', 'مس‌کاری', 'چرم‌دوزی']
            },
            {
              id: 'workshop',
              label: 'دارای کارگاه',
              type: 'select',
              options: ['بله', 'خیر']
            },
            {
              id: 'artisanCount',
              label: 'تعداد صنعتگر',
              type: 'number',
              placeholder: 'تعداد هنرمندان فعال'
            }
          ]
        };
      
      case 'service':
        return {
          title: 'خدمات گردشگری',
          fields: [
            {
              id: 'serviceType',
              label: 'نوع خدمت',
              type: 'select',
              options: ['تورگردانی', 'راهنمای گردشگری', 'حمل‌ونقل', 'اکتشافی', 'آموزشی', 'تبلیغاتی']
            },
            {
              id: 'licenseNumber',
              label: 'شماره مجوز',
              type: 'text',
              placeholder: 'شماره مجوز فعالیت'
            },
            {
              id: 'experienceYears',
              label: 'سال‌های تجربه',
              type: 'number',
              placeholder: 'تعداد سال فعالیت'
            }
          ]
        };
      
      default:
        return { title: '', fields: [] };
    }
  };

  const handleInputChange = (field, value) => {
    updateFormData('basicInfo', { 
      ...formData.basicInfo, 
      [field]: value 
    });
  };

  const handleSpecificFieldChange = (fieldId, value) => {
    updateFormData('specificInfo', { 
      ...formData.specificInfo, 
      [fieldId]: value 
    });
  };

  const handleGetLocation = async () => {
    setIsGettingLocation(true);
    setLocationError('');
    
    try {
      const location = await getCurrentLocation();
      updateFormData('basicInfo', {
        ...formData.basicInfo,
        coordinates: {
          lat: location.lat.toFixed(6),
          lng: location.lng.toFixed(6)
        }
      });
    } catch (error) {
      setLocationError('دریافت موقعیت با مشکل مواجه شد. لطفاً دسترسی موقعیت مکانی را فعال کنید.');
      console.error('Location error:', error);
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleManualCoordinates = () => {
    const lat = prompt('عرض جغرافیایی را وارد کنید (مثلاً 35.6892):', formData.basicInfo?.coordinates?.lat || '');
    const lng = prompt('طول جغرافیایی را وارد کنید (مثلاً 51.3890):', formData.basicInfo?.coordinates?.lng || '');
    
    if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
      updateFormData('basicInfo', {
        ...formData.basicInfo,
        coordinates: {
          lat: parseFloat(lat).toFixed(6),
          lng: parseFloat(lng).toFixed(6)
        }
      });
    }
  };

  const validateForm = () => {
    const { placeName, province, city, address, shortDescription } = formData.basicInfo || {};
    return placeName && province && city && address && shortDescription;
  };

  // تبدیل نوع مکان به متن فارسی
  const getPlaceTypeText = (type) => {
    const types = {
      'historical': 'میراث فرهنگی',
      'nature': 'جاذبه طبیعی',
      'eco': 'بوم‌گردی',
      'hotel': 'هتل / اقامتگاه',
      'restaurant': 'رستوران / کافه',
      'shop': 'صنایع دستی',
      'service': 'خدمات گردشگری'
    };
    return types[type] || type;
  };

  // رندر محتوای موقعیت بر اساس روش انتخاب شده
  const renderLocationContent = () => {
    switch(locationMethod) {
      case 'current':
        return (
          <div className="current-location">
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isGettingLocation}
              className="btn-location-primary"
            >
              {isGettingLocation ? (
                <>
                  <span className="spinner"></span>
                  در حال دریافت موقعیت...
                </>
              ) : (
                <>
                  <span className="location-icon">📍</span>
                  دریافت موقعیت فعلی من
                </>
              )}
            </button>
            <p className="location-hint">
              با کلیک بر روی دکمه، دسترسی به موقعیت مکانی را تایید کنید
            </p>
          </div>
        );
      
      case 'manual':
        return (
          <div className="manual-coordinates">
            <div className="coordinates-grid">
              <div className="coord-group">
                <label className="coord-label">عرض جغرافیایی (Latitude)</label>
                <input
                  type="text"
                  value={formData.basicInfo?.coordinates?.lat || ''}
                  onChange={(e) => handleInputChange('coordinates', {
                    ...formData.basicInfo?.coordinates,
                    lat: e.target.value
                  })}
                  placeholder="مثلاً: 35.6892"
                  className="coord-input"
                />
              </div>
              <div className="coord-group">
                <label className="coord-label">طول جغرافیایی (Longitude)</label>
                <input
                  type="text"
                  value={formData.basicInfo?.coordinates?.lng || ''}
                  onChange={(e) => handleInputChange('coordinates', {
                    ...formData.basicInfo?.coordinates,
                    lng: e.target.value
                  })}
                  placeholder="مثلاً: 51.3890"
                  className="coord-input"
                />
              </div>
            </div>
            <div className="manual-actions">
              <button
                type="button"
                onClick={handleManualCoordinates}
                className="btn-manual-secondary"
              >
                <span className="manual-icon">🔢</span>
                وارد کردن با کادر محاوره‌ای
              </button>
              <p className="manual-hint">
                یا مختصات را مستقیماً در فیلدهای بالا وارد کنید
              </p>
            </div>
          </div>
        );
      
      case 'map':
        return (
          <div className="map-selection">
            <div className="map-placeholder">
              <span className="map-icon">🗺️</span>
              <p>این بخش در نسخه بعدی اضافه خواهد شد</p>
              <p className="map-hint">در حال حاضر از دو روش بالا استفاده کنید</p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="basic-info-form">
      <div className="section-header">
        <h2>📝 اطلاعات پایه مکان</h2>
        <p className="subtitle">لطفاً اطلاعات اصلی مکان را وارد کنید</p>
      </div>

      {/* نمایش نوع مکان انتخاب شده */}
      {formData.basicInfo?.placeType && (
        <div className="selected-place-type">
          <div className="type-badge">
            <span className="type-label">نوع مکان:</span>
            <span className="type-value">{getPlaceTypeText(formData.basicInfo.placeType)}</span>
          </div>
        </div>
      )}

      <div className="form-grid">
        {/* نام مکان */}
        <div className="form-group">
          <label htmlFor="placeName">
            نام مکان <span className="required">*</span>
          </label>
          <input
            id="placeName"
            type="text"
            value={formData.basicInfo?.placeName || ''}
            onChange={(e) => handleInputChange('placeName', e.target.value)}
            placeholder="مثلاً: کاخ گلستان"
            required
            className="form-input"
          />
        </div>

        {/* نام محلی */}
        <div className="form-group">
          <label htmlFor="persianName">نام محلی / تاریخی</label>
          <input
            id="persianName"
            type="text"
            value={formData.basicInfo?.persianName || ''}
            onChange={(e) => handleInputChange('persianName', e.target.value)}
            placeholder="در صورت متفاوت بودن"
            className="form-input"
          />
        </div>

        {/* استان */}
        <div className="form-group">
          <label htmlFor="province">
            استان <span className="required">*</span>
          </label>
          <select
            id="province"
            value={formData.basicInfo?.province || ''}
            onChange={(e) => {
              const selectedProvince = e.target.value;
              handleInputChange('province', selectedProvince);
            }}
            required
            className="form-select"
          >
            <option value="">انتخاب استان</option>
            {provinces.map(province => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </div>

        {/* شهر */}
        <div className="form-group">
          <label htmlFor="city">
            شهرستان <span className="required">*</span>
          </label>
          <select
            id="city"
            value={formData.basicInfo?.city || ''}
            onChange={(e) => handleInputChange('city', e.target.value)}
            disabled={!formData.basicInfo?.province}
            required
            className="form-select"
          >
            <option value="">
              {formData.basicInfo?.province ? 'انتخاب شهر' : 'ابتدا استان را انتخاب کنید'}
            </option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        {/* آدرس */}
        <div className="form-group full-width">
          <label htmlFor="address">
            آدرس دقیق <span className="required">*</span>
          </label>
          <textarea
            id="address"
            value={formData.basicInfo?.address || ''}
            onChange={(e) => handleInputChange('address', e.target.value)}
            placeholder="خیابان، کوچه، پلاک، طبقه و ..."
            rows="3"
            required
            className="form-textarea"
          />
        </div>

        {/* توضیحات کوتاه */}
        <div className="form-group full-width">
          <label htmlFor="shortDescription">
            توضیح کوتاه <span className="required">*</span>
            <span className="hint">(حداکثر ۳۰۰ کاراکتر - برای نمایش در QR Code)</span>
          </label>
          <textarea
            id="shortDescription"
            value={formData.basicInfo?.shortDescription || ''}
            onChange={(e) => {
              if (e.target.value.length <= 300) {
                handleInputChange('shortDescription', e.target.value);
              }
            }}
            placeholder="معرفی کوتاه مکان در ۲-۳ خط"
            rows="3"
            required
            className="form-textarea"
          />
          <div className="char-counter">
            {formData.basicInfo?.shortDescription?.length || 0} / ۳۰۰ کاراکتر
          </div>
        </div>

        {/* توضیحات کامل */}
        <div className="form-group full-width">
          <label htmlFor="fullDescription">
            توضیحات کامل
            <span className="hint">(شرح کامل تاریخچه، ویژگی‌ها، جاذبه‌ها)</span>
          </label>
          <textarea
            id="fullDescription"
            value={formData.basicInfo?.fullDescription || ''}
            onChange={(e) => handleInputChange('fullDescription', e.target.value)}
            placeholder="شرح کامل مکان، تاریخچه، معماری، ویژگی‌های خاص..."
            rows="5"
            className="form-textarea"
          />
        </div>

        {/* داستان محلی */}
        <div className="form-group full-width">
          <label htmlFor="localStory">
            داستان / روایت محلی
            <span className="hint">(قصه‌ها، افسانه‌ها و خاطرات مرتبط)</span>
          </label>
          <textarea
            id="localStory"
            value={formData.basicInfo?.localStory || ''}
            onChange={(e) => handleInputChange('localStory', e.target.value)}
            placeholder="داستان‌های قدیمی، افسانه‌های محلی، خاطرات اهالی..."
            rows="4"
            className="form-textarea"
          />
        </div>

        {/* موقعیت مکانی */}
        <div className="form-group full-width">
          <label>
            موقعیت جغرافیایی (GPS) <span className="required">*</span>
          </label>
          
          <div className="location-methods">
            <div className="method-tabs">
              <button 
                type="button"
                className={`method-tab ${locationMethod === 'current' ? 'active' : ''}`}
                onClick={() => setLocationMethod('current')}
              >
                <span className="method-icon">📍</span>
                موقعیت فعلی من
              </button>
              <button 
                type="button"
                className={`method-tab ${locationMethod === 'manual' ? 'active' : ''}`}
                onClick={() => setLocationMethod('manual')}
              >
                <span className="method-icon">⌨️</span>
                وارد کردن دستی
              </button>
              <button 
                type="button"
                className={`method-tab ${locationMethod === 'map' ? 'active' : ''}`}
                onClick={() => setLocationMethod('map')}
              >
                <span className="method-icon">🗺️</span>
                انتخاب از نقشه
              </button>
            </div>
            
            {/* محتوای موقعیت */}
            {renderLocationContent()}
            
            {/* نمایش خطا */}
            {locationError && (
              <div className="location-error">
                <span className="error-icon">⚠️</span>
                {locationError}
              </div>
            )}
            
            {/* نمایش موقعیت انتخاب شده */}
            {formData.basicInfo?.coordinates?.lat && formData.basicInfo?.coordinates?.lng && (
              <div className="location-preview">
                <div className="preview-header">
                  <span className="preview-icon">✅</span>
                  <span className="preview-title">موقعیت ثبت شد</span>
                </div>
                <div className="preview-coordinates">
                  <div className="coord-display">
                    <span className="coord-type">عرض:</span>
                    <code className="coord-value">{formData.basicInfo.coordinates.lat}</code>
                  </div>
                  <div className="coord-display">
                    <span className="coord-type">طول:</span>
                    <code className="coord-value">{formData.basicInfo.coordinates.lng}</code>
                  </div>
                </div>
                <a
                  href={`https://maps.google.com/?q=${formData.basicInfo.coordinates.lat},${formData.basicInfo.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link"
                >
                  <span className="map-link-icon">🗺️</span>
                  مشاهده در نقشه گوگل
                </a>
              </div>
            )}
          </div>
        </div>

        {/* فیلدهای خاص بر اساس نوع مکان */}
        {specificFields.fields && specificFields.fields.length > 0 && (
          <div className="specific-fields-section full-width">
            <div className="section-title">
              <h3>📋 اطلاعات ویژه {specificFields.title}</h3>
              <p className="hint">اطلاعات تخصصی مربوط به نوع مکان</p>
            </div>
            
            <div className="specific-fields-grid">
              {specificFields.fields.map(field => (
                <div key={field.id} className="form-group">
                  <label htmlFor={field.id}>{field.label}</label>
                  {field.type === 'select' ? (
                    <select
                      id={field.id}
                      value={formData.specificInfo?.[field.id] || ''}
                      onChange={(e) => handleSpecificFieldChange(field.id, e.target.value)}
                      className="form-select"
                    >
                      <option value="">انتخاب کنید</option>
                      {field.options.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={field.id}
                      type={field.type}
                      value={formData.specificInfo?.[field.id] || ''}
                      onChange={(e) => handleSpecificFieldChange(field.id, e.target.value)}
                      placeholder={field.placeholder || ''}
                      className="form-input"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* اطلاعات مدیر / تماس */}
        <div className="manager-section full-width">
          <div className="section-title">
            <h3>👤 اطلاعات تماس و مدیریت</h3>
            <p className="hint">اطلاعات مسئول برای پیگیری</p>
          </div>
          
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="contactName">نام مسئول</label>
              <input
                id="contactName"
                type="text"
                value={formData.managerInfo?.name || ''}
                onChange={(e) => updateFormData('managerInfo', { 
                  ...formData.managerInfo, 
                  name: e.target.value 
                })}
                placeholder="نام کامل مسئول"
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="contactPhone">شماره تماس <span className="required">*</span></label>
              <input
                id="contactPhone"
                type="tel"
                value={formData.managerInfo?.mobile || ''}
                onChange={(e) => updateFormData('managerInfo', { 
                  ...formData.managerInfo, 
                  mobile: e.target.value 
                })}
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                required
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="contactEmail">ایمیل</label>
              <input
                id="contactEmail"
                type="email"
                value={formData.managerInfo?.email || ''}
                onChange={(e) => updateFormData('managerInfo', { 
                  ...formData.managerInfo, 
                  email: e.target.value 
                })}
                placeholder="example@domain.com"
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="wantsPanel">درخواست پنل مدیریت</label>
              <select
                id="wantsPanel"
                value={formData.managerInfo?.wantsPanel || false}
                onChange={(e) => updateFormData('managerInfo', { 
                  ...formData.managerInfo, 
                  wantsPanel: e.target.value === 'true' 
                })}
                className="form-select"
              >
                <option value="false">خیر</option>
                <option value="true">بله</option>
              </select>
            </div>
          </div>
        </div>

        {/* وضعیت اعتبارسنجی */}
        <div className="form-group full-width">
          <div className="validation-status">
            {validateForm() ? (
              <div className="status valid">
                <span className="status-icon">✓</span>
                <span className="status-text">تمام فیلدهای ضروری تکمیل شدند</span>
                <p className="status-hint">می‌توانید به مرحله بعد بروید</p>
              </div>
            ) : (
              <div className="status invalid">
                <span className="status-icon">⚠️</span>
                <span className="status-text">لطفاً فیلدهای ضروری (ستاره‌دار) را تکمیل کنید</span>
                <p className="status-hint">نام مکان، استان، شهر، آدرس و توضیح کوتاه الزامی هستند</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicInfoForm;