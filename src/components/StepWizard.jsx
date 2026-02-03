// src/components/StepWizard.jsx
import React, { useState, useEffect } from 'react';
import PlaceTypeSelector from './PlaceTypeSelector';
import BasicInfoForm from './BasicInfoForm';
import PracticalInfoForm from './PracticalInfoForm'; // اضافه شد
import MediaUploader from './MediaUploader';
import ReviewExport from './ReviewExport';
import { createNewPlaceSchema } from '../utils/schema';
import { saveToIndexedDB } from '../services/database';

const StepWizard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(createNewPlaceSchema());

  const steps = [
    { id: 1, title: 'نوع مکان', component: PlaceTypeSelector },
    { id: 2, title: 'اطلاعات پایه', component: BasicInfoForm },
    { id: 3, title: 'اطلاعات کاربردی', component: PracticalInfoForm }, // اضافه شد
    { id: 4, title: 'عکس و ویدیو', component: MediaUploader },
    { id: 5, title: 'تایید و خروجی', component: ReviewExport }
  ];

  // ذخیره خودکار هر ۵ ثانیه
  useEffect(() => {
    const saveInterval = setInterval(() => {
      if (formData.basicInfo?.placeName) {
        saveToIndexedDB(formData.place_uid, formData).catch(console.error);
      }
    }, 5000);

    return () => clearInterval(saveInterval);
  }, [formData]);

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateFormData = (section, data) => {
    const updatedData = {
      ...formData,
      [section]: { 
        ...(formData[section] || {}), 
        ...data 
      }
    };
    
    // به‌روزرسانی تاریخ ثبت
    if (section === 'basicInfo' && !updatedData.metadata?.submissionDate) {
      updatedData.metadata = {
        ...updatedData.metadata,
        submissionDate: new Date().toISOString()
      };
    }
    
    setFormData(updatedData);
  };

  const CurrentComponent = steps[currentStep - 1]?.component;

  // اگر کامپوننتی وجود نداشت
  if (!CurrentComponent) {
    return (
      <div className="wizard-container">
        <div className="step-content">
          <div className="error-message">
            <h3>خطا در بارگذاری مرحله</h3>
            <p>لطفاً صفحه را رفرش کنید</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wizard-container">
      <div className="steps-indicator">
        {steps.map(step => (
          <div 
            key={step.id} 
            className={`step ${currentStep >= step.id ? 'active' : ''}`}
            onClick={() => setCurrentStep(step.id)}
          >
            <div className="step-number">{step.id}</div>
            <div className="step-title">{step.title}</div>
          </div>
        ))}
      </div>
      
      <div className="step-content">
        <CurrentComponent 
          formData={formData}
          updateFormData={updateFormData}
        />
      </div>
      
      <div className="wizard-actions">
        <div className="left-actions">
          {currentStep > 1 && (
            <button onClick={handleBack} className="btn btn-secondary">
              ← مرحله قبل
            </button>
          )}
        </div>
        
        <div className="center-info">
          <div className="uid-display">
            شناسه: <code>{formData.place_uid}</code>
          </div>
        </div>
        
        <div className="right-actions">
          {currentStep < steps.length && (
            <button onClick={handleNext} className="btn btn-primary">
              مرحله بعد →
            </button>
          )}
        </div>
      </div>
      
      <div className="wizard-footer">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          ></div>
        </div>
        <div className="progress-text">
          مرحله {currentStep} از {steps.length}
        </div>
      </div>
    </div>
  );
};

export default StepWizard;