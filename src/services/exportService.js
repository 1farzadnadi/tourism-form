// src/services/exportService.js
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export async function createExportPackage(formData) {
  const zip = new JSZip();
  
  // ساختار پوشه‌ها
  const dataFolder = zip.folder('data');
  const mediaFolder = zip.folder('media');
  
  // افزودن فایل JSON اصلی
  const jsonData = {
    metadata: {
      exportVersion: '1.0',
      exportDate: new Date().toISOString(),
      appName: 'Tourism Data Collector',
      schemaVersion: '1.0'
    },
    placeData: formData
  };
  
  dataFolder.file('place-data.json', JSON.stringify(jsonData, null, 2));
  
  // افزودن فایل خلاصه (برای خوانایی)
  const summary = createSummary(formData);
  dataFolder.file('summary.txt', summary);
  
  // افزودن عکس شاخص
  if (formData.media.coverImage) {
    const coverBlob = dataURLtoBlob(formData.media.coverImage);
    mediaFolder.file('cover.jpg', coverBlob);
  }
  
  // افزودن عکس‌های گالری
  formData.media.gallery.forEach((imageData, index) => {
    try {
      const blob = dataURLtoBlob(imageData);
      mediaFolder.file(`gallery-${index + 1}.jpg`, blob);
    } catch (error) {
      console.error(`Error processing gallery image ${index}:`, error);
    }
  });
  
  // افزودن فایل README
  const readme = `# اطلاعات گردشگری - ${formData.basicInfo.placeName}

این فایل حاوی اطلاعات مکان گردشگری "${formData.basicInfo.placeName}" است.

## محتویات:
- place-data.json: داده‌های کامل به فرمت JSON
- summary.txt: خلاصه اطلاعات
- پوشه media/: حاوی عکس‌های مکان

## نحوه استفاده:
1. اطلاعات را می‌توانید در سیستم‌های مدیریت گردشگری وارد کنید
2. فایل JSON قابل خواندن توسط برنامه‌های مختلف است
3. عکس‌ها در فرمت استاندارد JPG ذخیره شده‌اند

شناسه یکتا: ${formData.place_uid}
تاریخ ایجاد: ${new Date().toLocaleString('fa-IR')}
`;
  
  zip.file('README.txt', readme);
  
  // ایجاد فایل ZIP
  const content = await zip.generateAsync({ 
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: {
      level: 6
    }
  });
  
  // نام فایل
  const fileName = `${formData.place_uid.replace(/[^a-zA-Z0-9]/g, '-')}_${formData.basicInfo.placeName.replace(/[^a-zA-Z0-9آ-ی]/g, '-')}.zip`;
  
  // ذخیره فایل
  saveAs(content, fileName);
  
  console.log('Export created:', fileName);
  return fileName;
}

// تبدیل DataURL به Blob
function dataURLtoBlob(dataURL) {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new Blob([u8arr], { type: mime });
}

// ایجاد خلاصه متنی
function createSummary(formData) {
  const { basicInfo, specificInfo, media, place_uid } = formData;
  
  return `خلاصه اطلاعات مکان گردشگری
====================================

شناسه یکتا: ${place_uid}

📋 اطلاعات پایه:
----------------
• نام مکان: ${basicInfo.placeName}
• نام محلی: ${basicInfo.persianName || 'ثبت نشده'}
• استان: ${basicInfo.province}
• شهر: ${basicInfo.city}
• آدرس: ${basicInfo.address}
• موقعیت: ${basicInfo.coordinates.lat}, ${basicInfo.coordinates.lng}

📊 اطلاعات ویژه:
----------------
${Object.entries(specificInfo)
  .map(([key, value]) => `• ${key}: ${value}`)
  .join('\n') || 'اطلاعات ویژه ثبت نشده'}

📸 اطلاعات رسانه‌ها:
-------------------
• عکس شاخص: ${media.coverImage ? 'آپلود شده ✓' : 'آپلود نشده ✗'}
• تعداد عکس‌های گالری: ${media.gallery.length} عکس

📅 اطلاعات فنی:
---------------
• تاریخ ثبت: ${formData.metadata.submissionDate ? new Date(formData.metadata.submissionDate).toLocaleString('fa-IR') : 'ثبت نشده'}
• شناسه: ${place_uid}
• نسخه داده: 1.0

🔗 نکات:
-------
• این فایل توسط سامانه جمع‌آوری اطلاعات گردشگری ایجاد شده
• تمام داده‌ها در فایل JSON اصلی موجود است
• عکس‌ها در پوشه media/ ذخیره شده‌اند

تاریخ ایجاد: ${new Date().toLocaleString('fa-IR')}
`;
}