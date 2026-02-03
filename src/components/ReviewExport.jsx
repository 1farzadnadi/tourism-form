// src/components/ReviewExport.jsx
import React, { useState, useEffect } from 'react';
import { createExportPackage } from '../services/exportService';

const ReviewExport = ({ formData, updateFormData }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);

  // بررسی اعتبار داده‌ها
  useEffect(() => {
    const errors = validateData();
    setValidationErrors(errors);
  }, [formData]);

  // تابع تبدیل نوع مکان به متن فارسی
  const getPlaceTypeText = (type) => {
    const types = {
      'historical': '🏛️ میراث فرهنگی',
      'nature': '🌿 جاذبه طبیعی',
      'eco': '🏠 بوم‌گردی',
      'hotel': '🏨 هتل / اقامتگاه',
      'restaurant': '🍽️ رستوران / کافه',
      'shop': '🛍️ صنایع دستی',
      'service': '🚍 خدمات گردشگری'
    };
    return types[type] || type;
  };

  // تابع اعتبارسنجی داده‌ها
  const validateData = () => {
    const errors = [];

    // بررسی اطلاعات پایه
    if (!formData.basicInfo.placeName) errors.push('نام مکان الزامی است');
    if (!formData.basicInfo.province) errors.push('استان الزامی است');
    if (!formData.basicInfo.city) errors.push('شهر الزامی است');
    if (!formData.basicInfo.address) errors.push('آدرس الزامی است');
    
    // بررسی موقعیت مکانی
    if (!formData.basicInfo.coordinates.lat || !formData.basicInfo.coordinates.lng) {
      errors.push('موقعیت جغرافیایی الزامی است');
    }

    // بررسی عکس‌ها
    if (!formData.media.coverImage) {
      errors.push('عکس شاخص الزامی است');
    }
    if (formData.media.gallery.length < 3) {
      errors.push('حداقل ۳ عکس برای گالری الزامی است');
    }

    return errors;
  };

  // تابع ایجاد خروجی
  const handleExport = async () => {
    if (validationErrors.length > 0) {
      setExportStatus('لطفاً خطاها را برطرف کنید');
      return;
    }

    setIsExporting(true);
    setExportStatus('در حال ایجاد فایل...');

    try {
      // اضافه کردن تاریخ نهایی
      const finalData = {
        ...formData,
        metadata: {
          ...formData.metadata,
          finalExportDate: new Date().toISOString(),
          exportVersion: '1.0'
        }
      };

      updateFormData('metadata', {
        finalExportDate: new Date().toISOString(),
        exportVersion: '1.0'
      });

      // ایجاد فایل ZIP
      const fileName = await createExportPackage(finalData);
      
      setExportStatus(`✅ فایل ${fileName} با موفقیت ایجاد شد`);
      
      // نمایش پیام موفقیت
      setTimeout(() => {
        setExportStatus('فایل آماده دانلود است');
      }, 2000);

    } catch (error) {
      console.error('خطا در ایجاد فایل:', error);
      setExportStatus('❌ خطا در ایجاد فایل');
    } finally {
      setIsExporting(false);
    }
  };

  // تابع نمایش اطلاعات خاص هر نوع مکان
  const renderSpecificInfo = () => {
    const { specificInfo, basicInfo } = formData;
    
    switch(basicInfo.placeType) {
      case 'historical':
        return (
          <>
            <InfoItem label="دوره تاریخی" value={specificInfo.historicalPeriod} />
            <InfoItem label="شماره ثبت" value={specificInfo.registerNumber} />
            <InfoItem label="سبک معماری" value={specificInfo.architecturalStyle} />
          </>
        );
      
      case 'hotel':
        return (
          <>
            <InfoItem label="درجه هتل" value={specificInfo.starRating} />
            <InfoItem label="تعداد اتاق" value={specificInfo.roomCount} />
            <InfoItem label="سال تأسیس" value={specificInfo.establishmentYear} />
          </>
        );
      
      case 'restaurant':
        return (
          <>
            <InfoItem label="نوع غذا" value={specificInfo.cuisineType} />
            <InfoItem label="غذای ویژه" value={specificInfo.signatureDish} />
            <InfoItem label="ظرفیت" value={specificInfo.capacity} />
          </>
        );
      
      // سایر نوع‌ها...
      
      default:
        return Object.entries(specificInfo).map(([key, value]) => (
          <InfoItem 
            key={key} 
            label={key} 
            value={value} 
          />
        ));
    }
  };

  // کامپوننت نمایش آیتم اطلاعات
  const InfoItem = ({ label, value, icon }) => (
    <div className="info-item">
      <div className="info-label">
        {icon && <span className="info-icon">{icon}</span>}
        {label}:
      </div>
      <div className="info-value">
        {value || <span className="empty-value">ثبت نشده</span>}
      </div>
    </div>
  );

  return (
    <div className="review-export">
      <div className="section-header">
        <h2>✅ بررسی نهایی و خروجی</h2>
        <p className="subtitle">اطلاعات را بررسی و فایل نهایی را دریافت کنید</p>
      </div>

      <div className="review-container">
        {/* بخش خطاها */}
        {validationErrors.length > 0 && (
          <div className="validation-errors">
            <h3 className="errors-title">⚠️ خطاهای موجود</h3>
            <ul className="errors-list">
              {validationErrors.map((error, index) => (
                <li key={index} className="error-item">
                  {error}
                </li>
              ))}
            </ul>
            <p className="errors-hint">
              لطفاً به مراحل قبل برگردید و این موارد را تکمیل کنید
            </p>
          </div>
        )}

        {/* خلاصه اطلاعات */}
        <div className="summary-sections">
          {/* اطلاعات پایه */}
          <div className="summary-section">
            <h3 className="section-title">
              <span className="section-icon">📋</span>
              اطلاعات پایه
            </h3>
            <div className="info-grid">
              <InfoItem label="نوع مکان" value={getPlaceTypeText(formData.basicInfo.placeType)} />
              <InfoItem label="نام مکان" value={formData.basicInfo.placeName} />
              <InfoItem label="نام محلی" value={formData.basicInfo.persianName} />
              <InfoItem label="استان" value={formData.basicInfo.province} icon="📍" />
              <InfoItem label="شهر" value={formData.basicInfo.city} />
              <InfoItem label="آدرس" value={formData.basicInfo.address} icon="🏠" />
              <InfoItem 
                label="موقعیت جغرافیایی" 
                value={
                  formData.basicInfo.coordinates.lat && formData.basicInfo.coordinates.lng
                    ? `${formData.basicInfo.coordinates.lat}, ${formData.basicInfo.coordinates.lng}`
                    : null
                }
                icon="🌐"
              />
            </div>
          </div>

          {/* اطلاعات خاص */}
          {Object.keys(formData.specificInfo).length > 0 && (
            <div className="summary-section">
              <h3 className="section-title">
                <span className="section-icon">🎯</span>
                اطلاعات ویژه
              </h3>
              <div className="info-grid">
                {renderSpecificInfo()}
              </div>
            </div>
          )}

          {/* اطلاعات رسانه‌ها */}
          <div className="summary-section">
            <h3 className="section-title">
              <span className="section-icon">📸</span>
              رسانه‌ها
            </h3>
            <div className="media-summary">
              <div className="media-item">
                <span className="media-label">عکس شاخص:</span>
                <span className={`media-status ${formData.media.coverImage ? 'success' : 'error'}`}>
                  {formData.media.coverImage ? '✅ آپلود شده' : '❌ آپلود نشده'}
                </span>
              </div>
              <div className="media-item">
                <span className="media-label">گالری تصاویر:</span>
                <span className={`media-status ${formData.media.gallery.length >= 3 ? 'success' : 'warning'}`}>
                  {formData.media.gallery.length} عکس آپلود شده
                  {formData.media.gallery.length < 3 && ' (حداقل ۳ عکس نیاز است)'}
                </span>
              </div>
              <div className="media-preview">
                {formData.media.coverImage && (
                  <div className="cover-preview">
                    <img src={formData.media.coverImage} alt="عکس شاخص" />
                    <span className="preview-label">عکس شاخص</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* اطلاعات مدیریتی */}
          <div className="summary-section">
            <h3 className="section-title">
              <span className="section-icon">🔧</span>
              اطلاعات مدیریتی
            </h3>
            <div className="info-grid">
              <InfoItem label="شناسه یکتا" value={formData.place_uid} />
              <InfoItem 
                label="تاریخ ثبت" 
                value={
                  formData.metadata.submissionDate 
                    ? new Date(formData.metadata.submissionDate).toLocaleString('fa-IR')
                    : null
                } 
              />
              <InfoItem 
                label="مجوز انتشار" 
                value={formData.metadata.publishPermission ? '✅ دارد' : '❌ ندارد'} 
              />
            </div>
          </div>
        </div>

        {/* بخش خروجی */}
        <div className="export-section">
          <h3 className="export-title">📦 خروجی نهایی</h3>
          <p className="export-description">
            پس از بررسی نهایی، فایل ZIP حاوی تمام اطلاعات و رسانه‌ها را دریافت کنید.
          </p>

          <div className="export-info">
            <div className="export-stats">
              <div className="stat-item">
                <span className="stat-label">تعداد فیلد تکمیل شده:</span>
                <span className="stat-value">
                  {Object.values(formData.basicInfo).filter(v => v).length +
                   Object.values(formData.specificInfo).filter(v => v).length}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">تعداد عکس‌ها:</span>
                <span className="stat-value">
                  {1 + formData.media.gallery.length} فایل
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">حجم تقریبی:</span>
                <span className="stat-value">
                  {(formData.media.gallery.length * 0.5 + 0.5).toFixed(1)} MB
                </span>
              </div>
            </div>

            <div className="export-actions">
              <button
                onClick={handleExport}
                disabled={isExporting || validationErrors.length > 0}
                className={`export-btn ${validationErrors.length > 0 ? 'disabled' : ''}`}
              >
                {isExporting ? (
                  <>
                    <span className="spinner"></span>
                    در حال ایجاد فایل...
                  </>
                ) : (
                  '💾 دریافت فایل ZIP'
                )}
              </button>

              {exportStatus && (
                <div className={`export-status ${exportStatus.includes('✅') ? 'success' : exportStatus.includes('❌') ? 'error' : 'info'}`}>
                  {exportStatus}
                </div>
              )}

              {validationErrors.length === 0 && (
                <p className="export-hint">
                  فایل شامل: داده‌های JSON + تمام عکس‌ها + اطلاعات تکمیلی
                </p>
              )}
            </div>
          </div>
        </div>

        {/* راهنمای نهایی */}
        <div className="final-hint">
          <h4>📝 نکات مهم:</h4>
          <ul>
            <li>پس از دریافت فایل، آن را در مکانی امن ذخیره کنید</li>
            <li>فایل حاوی تمام اطلاعات و عکس‌های آپلود شده است</li>
            <li>می‌توانید فایل را از طریق ایمیل، واتساپ یا تلگرام ارسال کنید</li>
            <li>برای ویرایش مجدد، می‌توانید به مراحل قبل بازگردید</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReviewExport;