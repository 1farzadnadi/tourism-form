// src/components/MediaUploader.jsx - نسخه کامل
import React, { useState, useRef } from 'react';
import '../styles/mediaUploader.css'; // اضافه کردن CSS اختصاصی

const MediaUploader = ({ formData, updateFormData }) => {
  const [uploading, setUploading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState({
    cover: formData.media?.coverImage || '',
    gallery: formData.media?.gallery || [],
    video: formData.media?.videoUrl || ''
  });
  
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const fileInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const videoInputRef = useRef(null);

  // تبدیل فایل به Base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  // آپلود عکس شاخص
  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // بررسی نوع فایل
    if (!file.type.startsWith('image/')) {
      alert('لطفاً فقط فایل عکس انتخاب کنید');
      return;
    }

    // بررسی حجم فایل (حداکثر 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('حجم فایل باید کمتر از ۵ مگابایت باشد');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    
    try {
      // شبیه‌سازی پیشرفت آپلود
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const base64 = await fileToBase64(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // آپدیت state
      setPreviewUrls(prev => ({ ...prev, cover: base64 }));
      updateFormData('media', { coverImage: base64 });
      
      setTimeout(() => {
        setUploadProgress(0);
      }, 1000);
      
      console.log('عکس شاخص آپلود شد');
    } catch (error) {
      console.error('خطا در آپلود عکس:', error);
      alert('خطا در آپلود عکس');
    } finally {
      setUploading(false);
    }
  };

  // آپلود گالری
  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    // محدودیت تعداد (حداکثر 10 عکس)
    const maxFiles = 10;
    const currentCount = previewUrls.gallery.length;
    
    if (currentCount + files.length > maxFiles) {
      alert(`حداکثر ${maxFiles} عکس می‌توانید آپلود کنید`);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    
    try {
      const newImages = [];
      let processedCount = 0;
      
      for (const file of files) {
        // بررسی نوع فایل
        if (!file.type.startsWith('image/')) {
          alert(`${file.name} یک فایل عکس نیست`);
          continue;
        }

        // بررسی حجم فایل
        if (file.size > 5 * 1024 * 1024) {
          alert(`${file.name} حجمش بیشتر از ۵ مگابایت است`);
          continue;
        }

        const base64 = await fileToBase64(file);
        newImages.push(base64);
        processedCount++;
        
        // آپدیت پیشرفت
        setUploadProgress(Math.round((processedCount / files.length) * 100));
      }

      if (newImages.length > 0) {
        const updatedGallery = [...previewUrls.gallery, ...newImages];
        
        // آپدیت state
        setPreviewUrls(prev => ({ ...prev, gallery: updatedGallery }));
        updateFormData('media', { gallery: updatedGallery });
        
        console.log(`${newImages.length} عکس به گالری اضافه شد`);
      }
    } catch (error) {
      console.error('خطا در آپلود گالری:', error);
      alert('خطا در آپلود عکس‌ها');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // آپلود ویدیو
  const handleVideoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // بررسی نوع فایل
    if (!file.type.startsWith('video/')) {
      alert('لطفاً فقط فایل ویدیو انتخاب کنید');
      return;
    }

    // بررسی حجم فایل (حداکثر 100MB)
    if (file.size > 100 * 1024 * 1024) {
      alert('حجم ویدیو باید کمتر از ۱۰۰ مگابایت باشد');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    
    try {
      // شبیه‌سازی پیشرفت آپلود برای ویدیو
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 5;
        });
      }, 100);

      const videoUrl = URL.createObjectURL(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // آپدیت state
      setPreviewUrls(prev => ({ ...prev, video: videoUrl }));
      updateFormData('media', { videoUrl });
      
      setTimeout(() => {
        setUploadProgress(0);
      }, 1000);
      
      console.log('ویدیو آپلود شد');
    } catch (error) {
      console.error('خطا در آپلود ویدیو:', error);
      alert('خطا در آپلود ویدیو');
    } finally {
      setUploading(false);
    }
  };

  // حذف عکس از گالری
  const removeFromGallery = (index) => {
    const updatedGallery = previewUrls.gallery.filter((_, i) => i !== index);
    
    setPreviewUrls(prev => ({ ...prev, gallery: updatedGallery }));
    updateFormData('media', { gallery: updatedGallery });
  };

  // حذف عکس شاخص
  const removeCover = () => {
    setPreviewUrls(prev => ({ ...prev, cover: '' }));
    updateFormData('media', { coverImage: null });
  };

  // حذف ویدیو
  const removeVideo = () => {
    setPreviewUrls(prev => ({ ...prev, video: '' }));
    updateFormData('media', { videoUrl: null });
    
    // رهاسازی URL برای جلوگیری از memory leak
    if (previewUrls.video && previewUrls.video.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrls.video);
    }
  };

  // اضافه کردن لینک ویدیو
  const addVideoLink = () => {
    const videoUrl = prompt('آدرس ویدیو (یوتیوب، آپارات، یا لینک مستقیم) را وارد کنید:', '');
    
    if (videoUrl) {
      // اعتبارسنجی ساده URL
      try {
        new URL(videoUrl);
        setPreviewUrls(prev => ({ ...prev, video: videoUrl }));
        updateFormData('media', { videoUrl });
      } catch (error) {
        alert('لطفاً یک آدرس معتبر وارد کنید');
      }
    }
  };

  // گرفتن نام فایل از URL
  const getFileName = (url) => {
    if (url.startsWith('blob:')) {
      return 'ویدیو آپلود شده';
    }
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return 'لینک یوتیوب';
    }
    if (url.includes('aparat.com')) {
      return 'لینک آپارات';
    }
    return 'ویدیو خارجی';
  };

  return (
    <div className="media-uploader">
      <div className="section-header">
        <h2>📸 افزودن عکس و ویدیو</h2>
        <p className="subtitle">رسانه‌های مرتبط با مکان را اضافه کنید</p>
      </div>

      {/* پیشرفت آپلود */}
      {uploadProgress > 0 && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <div className="progress-text">{uploadProgress}%</div>
        </div>
      )}

      <div className="upload-sections">
        {/* بخش عکس شاخص */}
        <div className="upload-section card">
          <div className="section-title">
            <h3>عکس شاخص (کاور) <span className="required">*</span></h3>
            <p className="hint">عکس اصلی که در لیست‌ها نمایش داده می‌شود</p>
          </div>
          
          <div className="upload-area">
            {previewUrls.cover ? (
              <div className="preview-with-actions">
                <div className="image-preview">
                  <img src={previewUrls.cover} alt="عکس شاخص" />
                  <div className="image-overlay">
                    <span className="image-type">عکس شاخص</span>
                  </div>
                </div>
                <div className="preview-actions">
                  <button 
                    type="button" 
                    className="btn btn-small btn-danger"
                    onClick={removeCover}
                  >
                    <span className="btn-icon">🗑️</span>
                    حذف
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-small btn-secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span className="btn-icon">🔄</span>
                    تغییر عکس
                  </button>
                </div>
              </div>
            ) : (
              <div 
                className="empty-upload-area"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="upload-icon">📷</div>
                <p className="upload-title">برای آپلود عکس شاخص کلیک کنید</p>
                <p className="file-info">حداکثر حجم: ۵ مگابایت • فرمت‌های مجاز: JPG, PNG, WebP</p>
                <div className="upload-hint">
                  <span className="hint-icon">💡</span>
                  عکسی با کیفیت و نمای واضح از مکان انتخاب کنید
                </div>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {/* بخش گالری عکس‌ها */}
        <div className="upload-section card">
          <div className="section-title">
            <h3>گالری تصاویر <span className="required">*</span></h3>
            <p className="hint">
              حداقل ۳ عکس از نماهای مختلف مکان 
              <span className="count-badge">
                {previewUrls.gallery.length}/۱۰
              </span>
            </p>
          </div>
          
          <div className="gallery-container">
            {/* نمایش عکس‌های آپلود شده */}
            <div className="gallery-grid">
              {previewUrls.gallery.map((image, index) => (
                <div key={index} className="gallery-item">
                  <div className="gallery-image">
                    <img src={image} alt={`عکس ${index + 1}`} />
                    <div className="image-overlay">
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => removeFromGallery(index)}
                        title="حذف عکس"
                      >
                        ×
                      </button>
                      <div className="image-number">{index + 1}</div>
                    </div>
                  </div>
                  <div className="image-info">
                    <span className="image-size">{(image.length / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              ))}
              
              {/* دکمه آپلود جدید */}
              {previewUrls.gallery.length < 10 && (
                <div 
                  className="gallery-item upload-btn"
                  onClick={() => galleryInputRef.current?.click()}
                >
                  <div className="upload-new">
                    <span className="plus-icon">+</span>
                    <p className="upload-text">افزودن عکس</p>
                    <p className="upload-subtext">تا {10 - previewUrls.gallery.length} عکس</p>
                  </div>
                </div>
              )}
            </div>
            
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryUpload}
              style={{ display: 'none' }}
            />
            
            <div className="gallery-requirements">
              <div className="requirements-header">
                <span className="requirements-icon">📋</span>
                <h4>نکات مهم:</h4>
              </div>
              <ul className="requirements-list">
                <li>✅ حداقل ۳ عکس از زوایای مختلف آپلود کنید</li>
                <li>✅ عکس‌ها باید واضح و با کیفیت باشند</li>
                <li>✅ از عکس‌های تکراری خودداری کنید</li>
                <li>✅ هر عکس حداکثر ۵ مگابایت</li>
                <li>✅ بهتر است عکس‌ها landscape (افقی) باشند</li>
              </ul>
            </div>
          </div>
        </div>

        {/* بخش ویدیو */}
        <div className="upload-section card">
          <div className="section-title">
            <h3>🎬 ویدیو معرفی (اختیاری)</h3>
            <p className="hint">ویدیوی کوتاه ۱-۲ دقیقه‌ای از مکان</p>
          </div>
          
          <div className="video-uploader">
            {previewUrls.video ? (
              <div className="video-preview">
                <div className="video-header">
                  <span className="video-icon">🎥</span>
                  <span className="video-title">{getFileName(previewUrls.video)}</span>
                </div>
                
                {previewUrls.video.startsWith('blob:') ? (
                  <div className="video-player">
                    <video controls style={{ width: '100%', borderRadius: '8px' }}>
                      <source src={previewUrls.video} type="video/mp4" />
                      مرورگر شما از نمایش ویدیو پشتیبانی نمی‌کند.
                    </video>
                  </div>
                ) : (
                  <div className="video-link-preview">
                    <div className="link-icon">🔗</div>
                    <div className="link-info">
                      <p className="link-url">{previewUrls.video}</p>
                      <p className="link-type">لینک خارجی</p>
                    </div>
                  </div>
                )}
                
                <div className="video-actions">
                  <button 
                    type="button" 
                    className="btn btn-small btn-danger"
                    onClick={removeVideo}
                  >
                    <span className="btn-icon">🗑️</span>
                    حذف ویدیو
                  </button>
                </div>
              </div>
            ) : (
              <div className="video-upload-options">
                <div className="upload-option">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    id="video-upload"
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="video-upload" className="upload-option-btn">
                    <span className="option-icon">📁</span>
                    <div className="option-content">
                      <span className="option-title">آپلود ویدیو</span>
                      <span className="option-hint">حداکثر ۱۰۰ مگابایت</span>
                    </div>
                  </label>
                </div>
                
                <div className="upload-divider">
                  <span className="divider-text">یا</span>
                </div>
                
                <div className="upload-option">
                  <button
                    type="button"
                    className="upload-option-btn"
                    onClick={addVideoLink}
                  >
                    <span className="option-icon">🔗</span>
                    <div className="option-content">
                      <span className="option-title">لینک خارجی</span>
                      <span className="option-hint">یوتیوب، آپارات، ...</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
            
            <div className="video-requirements">
              <div className="requirements-header">
                <span className="requirements-icon">📋</span>
                <h4>نکات مهم:</h4>
              </div>
              <ul className="requirements-list">
                <li>✅ فرمت‌های مجاز: MP4, WebM, AVI</li>
                <li>✅ حجم حداکثر: ۱۰۰ مگابایت</li>
                <li>✅ مدت زمان: ۱ تا ۳ دقیقه</li>
                <li>✅ کیفیت: حداقل 720p پیشنهاد می‌شود</li>
                <li>✅ ویدیو باید مرتبط با مکان باشد</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* وضعیت آپلود */}
      {uploading && (
        <div className="upload-status">
          <div className="spinner"></div>
          <p>در حال آپلود...</p>
        </div>
      )}

      {/* راهنمای ناوبری */}
      <div className="navigation-hint">
        <div className="hint-content">
          <div className="hint-item success">
            <span className="hint-icon">✅</span>
            <span className="hint-text">اطلاعات قبلی ذخیره شد</span>
          </div>
          <div className="hint-item info">
            <span className="hint-icon">➡️</span>
            <span className="hint-text">می‌توانید بعد از آپلود عکس‌ها به مرحله بعد بروید</span>
          </div>
          <div className="hint-item warning">
            <span className="hint-icon">⚠️</span>
            <span className="hint-text">حداقل یک عکس شاخص و ۳ عکس برای گالری الزامی است</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaUploader;