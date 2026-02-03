// src/components/DataManager.jsx
import React, { useState, useEffect } from 'react';
import { getAllSubmissions, deleteSubmission } from '../services/database';
import { createExportPackage } from '../services/exportService';

const DataManager = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    setLoading(true);
    try {
      const data = await getAllSubmissions();
      setSubmissions(data);
    } catch (error) {
      console.error('خطا در بارگذاری داده‌ها:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (uid) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این رکورد را حذف کنید؟')) {
      try {
        await deleteSubmission(uid);
        setSubmissions(submissions.filter(s => s.place_uid !== uid));
        alert('رکورد با موفقیت حذف شد');
      } catch (error) {
        alert('خطا در حذف رکورد');
      }
    }
  };

  const handleExportSingle = async (data) => {
    try {
      await createExportPackage(data);
    } catch (error) {
      alert('خطا در ایجاد فایل');
    }
  };

  const filteredSubmissions = submissions.filter(sub => 
    (sub.basicInfo?.placeName || '').includes(searchTerm) ||
    (sub.basicInfo?.province || '').includes(searchTerm) ||
    (sub.place_uid || '').includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>در حال بارگذاری داده‌ها...</p>
      </div>
    );
  }

  return (
    <div className="data-manager">
      <div className="section-header">
        <h2>📊 مدیریت داده‌های ذخیره شده</h2>
        <p className="subtitle">مشاهده، حذف و مدیریت اطلاعات آفلاین</p>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="جستجو بر اساس نام، استان یا شناسه..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <button onClick={loadSubmissions} className="btn btn-secondary">
          🔄 بروزرسانی
        </button>
      </div>

      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-value">{submissions.length}</div>
          <div className="stat-label">کل رکوردها</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {submissions.filter(s => s.media?.coverImage).length}
          </div>
          <div className="stat-label">دارای عکس</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {[...new Set(submissions.map(s => s.basicInfo?.province).filter(Boolean))].length}
          </div>
          <div className="stat-label">استان‌ها</div>
        </div>
      </div>

      <div className="submissions-table">
        {filteredSubmissions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>داده‌ای یافت نشد</h3>
            <p>هنوز هیچ اطلاعاتی ذخیره نکرده‌اید یا نتیجه جستجو خالی است</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ردیف</th>
                <th>نام مکان</th>
                <th>استان</th>
                <th>شهر</th>
                <th>تاریخ ثبت</th>
                <th>عکس</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.map((sub, index) => (
                <tr key={sub.place_uid}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{sub.basicInfo?.placeName || 'بدون نام'}</strong>
                    <div className="sub-id">{sub.place_uid}</div>
                  </td>
                  <td>{sub.basicInfo?.province || 'ثبت نشده'}</td>
                  <td>{sub.basicInfo?.city || 'ثبت نشده'}</td>
                  <td>
                    {sub.metadata?.submissionDate 
                      ? new Date(sub.metadata.submissionDate).toLocaleDateString('fa-IR')
                      : 'نامشخص'
                    }
                  </td>
                  <td>
                    {sub.media?.coverImage ? (
                      <span className="status success">✅</span>
                    ) : (
                      <span className="status warning">⚠️</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        onClick={() => setSelectedSubmission(sub)}
                        className="btn-action view"
                        title="مشاهده جزئیات"
                      >
                        👁️
                      </button>
                      <button 
                        onClick={() => handleExportSingle(sub)}
                        className="btn-action export"
                        title="خروجی تک‌فایل"
                      >
                        💾
                      </button>
                      <button 
                        onClick={() => handleDelete(sub.place_uid)}
                        className="btn-action delete"
                        title="حذف"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedSubmission && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>جزئیات رکورد</h3>
              <button 
                onClick={() => setSelectedSubmission(null)}
                className="close-modal"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <DetailItem label="نام مکان" value={selectedSubmission.basicInfo?.placeName} />
                <DetailItem label="استان" value={selectedSubmission.basicInfo?.province} />
                <DetailItem label="شهر" value={selectedSubmission.basicInfo?.city} />
                <DetailItem label="آدرس" value={selectedSubmission.basicInfo?.address} />
                <DetailItem label="تاریخ ثبت" 
                  value={selectedSubmission.metadata?.submissionDate 
                    ? new Date(selectedSubmission.metadata.submissionDate).toLocaleString('fa-IR')
                    : 'نامشخص'
                  } 
                />
                <DetailItem label="شناسه یکتا" value={selectedSubmission.place_uid} />
              </div>
              
              {selectedSubmission.media?.coverImage && (
                <div className="detail-image">
                  <h4>عکس شاخص:</h4>
                  <img 
                    src={selectedSubmission.media.coverImage} 
                    alt="عکس شاخص" 
                    style={{ maxWidth: '200px', maxHeight: '150px', borderRadius: '8px' }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => handleExportSingle(selectedSubmission)}
                className="btn btn-primary"
              >
                💾 دریافت فایل
              </button>
              <button 
                onClick={() => setSelectedSubmission(null)}
                className="btn btn-secondary"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailItem = ({ label, value }) => (
  <div className="detail-item">
    <strong>{label}:</strong>
    <span>{value || 'ثبت نشده'}</span>
  </div>
);

export default DataManager;