# ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ (DOAE Sisaket Agro Data Center)
> **สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร**  
> 🌐 **Production URL:** [https://doae-sisaket-agro.vercel.app/](https://doae-sisaket-agro.vercel.app/)

---

## 🌾 ภาพรวมระบบ (Overview)

เว็บแอปพลิเคชัน Business Intelligence (BI) สำหรับผู้บริหารและเจ้าหน้าที่เกษตร เพื่อติดตาม วิเคราะห์ และกำกับการรายงานสถานการณ์การเพาะปลูกพืชเศรษฐกิจ 12 ชนิด ครอบคลุม 22 อำเภอ ในจังหวัดศรีสะเกษ แบบ Real-time ผ่านการเชื่อมโยงฐานข้อมูล Google Sheets และ Google Forms ของกรมส่งเสริมการเกษตร

---

## ✨ คุณสมบัติเด่น (Key Features)

- **Executive KPI Dashboard:** สรุปภาพรวมพื้นที่เพาะปลูกรวม (ไร่), จำนวนเกษตรกร (ครัวเรือน), และความคืบหน้ารายอำเภอ
- **Dual-Chart Analytics:** กราฟแนวโน้มรายเดือน (Monthly Trends) และกราฟสัดส่วน 5 กลุ่มพืช (Donut Share Chart) ด้วย Apache ECharts
- **Smart Data Table:** ตารางรายงานลึกระดับอำเภอ พร้อมระบบค้นหา, เรียงลำดับ, สลับดู ไร่/ครัวเรือน และ Export เป็นไฟล์ Excel (.xlsx) ทันที
- **Form & Cycle Synchronization:** ระบบซิงก์รอบเวลารายงาน (วันที่ 1-25 ของทุกเดือน) ล็อกและปลดล็อกแบบฟอร์มบันทึกข้อมูลอัตโนมัติ
- **Data Integrity & Audit Guard:** สถาปัตยกรรมป้องกันข้อมูลสลับช่อง และกลไกตรวจสอบความโปร่งใสของข้อมูลก่อนนำเข้าที่ประชุม
- **High-Contrast Identity:** โลโก้และ Favicon กรมส่งเสริมการเกษตรแบบ High-Contrast Solid Emerald Badge รองรับทั้ง Light และ Dark Mode

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **Data Visualization:** Apache ECharts
- **Data Export:** SheetJS (XLSX)
- **Backend & Database:** Google Apps Script (GAS Web API), Google Sheets, Google Forms
- **Testing:** Node.js Native Test Runner (24 QA Regression Test Suites)
- **Deployment:** Vercel Edge Serverless Functions

---

## 🚀 การติดตั้งและรันในเครื่อง (Getting Started)

### 1. โคลนและติดตั้ง Dependencies
```bash
git clone https://github.com/cha-yen/doae_sisaket_agro.git
cd doae_sisaket_agro
npm install
```

### 2. ตั้งค่าตัวแปรสภาพแวดล้อม (Environment Variables)
คัดลอกไฟล์ `.env.example` เป็น `.env` และกรอกค่าคอนฟิก:
```bash
cp .env.example .env
```

```env
# Google Sheets & Google Apps Script (Active - Private)
GAS_API_URL=https://script.google.com/macros/s/your-deployment-id/exec
DEFAULT_FORM_URL=https://docs.google.com/forms/d/your-form-id/viewform
SPREADSHEET_ID=your-google-spreadsheet-id

# Open-Meteo Weather & Air Quality (Active - Public, Optional API Key)
OPEN_METEO_WEATHER_URL=your-weather-api-url
OPEN_METEO_AIR_QUALITY_URL=your-air-quality-api-url
OPEN_METEO_API_KEY=

# Verified 200 OK Real Public Thai APIs (No Signup Required)
THAIWATER_DAM_API_URL=your-water-dam-api-url
THAIWATER_WATERLEVEL_API_URL=your-water-level-api-url
THAIWATER_RAIN_24H_API_URL=your-rain-24h-api-url
RID_RESERVOIR_API_URL=your-reservoir-api-url
GISTDA_PM25_API_URL=your-pm25-api-url
OAE_CATALOG_API_URL=your-market-catalog-api-url
```

### 3. รันเซิร์ฟเวอร์สำหรับพัฒนา (Development Server)
```bash
npm run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:5173/`

---

## 🧪 การทดสอบระบบ (Automated QA Testing)

ระบบมาพร้อมกับชุดทดสอบอัตโนมัติครอบคลุม 24 Suites:
```bash
npm test
```
ครอบคลุมการทดสอบ Data Normalization, Cycle Locking, Visual Standards, Percentage Calculations และ Security Rules 100%

---

## 📦 การ Build และ Deploy สู่ Vercel

```bash
npm run build
```

สำหรับการ Deploy บน **Vercel**:
1. เชื่อมต่อ Git Repository บน Vercel Dashboard
2. ตั้งค่า **Environment Variables** ให้ตรงกับ `.env.example` อย่างน้อย 5 ตัวแปรหลัก (`GAS_API_URL`, `SPREADSHEET_ID`, `DEFAULT_FORM_URL`, `OPEN_METEO_WEATHER_URL`, `OPEN_METEO_AIR_QUALITY_URL`) และตัวแปร Public API เพิ่มเติมตามต้องการ
3. สั่ง Deploy ได้ทันทีโดยระบบจะใช้ `vercel.json` และ API routes ที่กำหนดไว้

---

## 📄 ลิขสิทธิ์และการประสานงาน (Contact & Attribution)

- **หน่วยงาน:** กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ
- **ที่ปรึกษาด้านเทคนิค:** นายอนุชิต แสงดี โทร. [REDACTED_PHONE]
- **แหล่งข้อมูลอ้างอิง:** กลุ่มส่งเสริมและพัฒนาการผลิต สำนักงานเกษตรจังหวัดศรีสะเกษ
