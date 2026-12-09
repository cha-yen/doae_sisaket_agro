# ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ (DOAE Sisaket Agro Data Center)
> **สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร**  
> 🌐 **Production URL:** [https://doae-sisaket-agro.vercel.app/](https://doae-sisaket-agro.vercel.app/)  
> ⚖️ **ลิขสิทธิ์ซอร์สโค้ด:** **All Rights Reserved (สงวนสิทธิ์ทุกประการ — Source-Available)** · ดูรายละเอียดใน [LICENSE](./LICENSE)

---

## ⚖️ ลิขสิทธิ์และเงื่อนไขการใช้งานซอร์สโค้ด (All Rights Reserved)

คลังซอร์สโค้ดนี้เปิดเผยเป็นสาธารณะเพื่อความโปร่งใส การตรวจสอบทางเทคนิค และการนำเสนอประวัติการพัฒนาเท่านั้น **มิได้เผยแพร่ภายใต้สัญญาอนุญาต MIT หรือ Open Source**

- **สงวนสิทธิ์ทุกประการ (All Rights Reserved):** ห้ามคัดลอก ดัดแปลง แจกจ่าย หรือนำไปติดตั้งใช้งานจริง (Deploy) ไม่ว่าเชิงพาณิชย์หรือไม่ใช่เชิงพาณิชย์ โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษรล่วงหน้าจากเจ้าของลิขสิทธิ์ (ดูรายละเอียดฉบับเต็มใน [LICENSE](./LICENSE))
- **ไลบรารีโอเพนซอร์สภายนอก (Third-Party OSS):** ไลบรารีที่นำมาใช้พัฒนา (React, Vite, Tailwind CSS, Apache ECharts, Lucide, ExcelJS, SheetJS) ยังคงอยู่ภายใต้สัญญาอนุญาตต้นฉบับ (MIT / Apache-2.0 / ISC) ของแต่ละโครงการ

---

## 🌾 ภาพรวมระบบ (Overview)

เว็บแอปพลิเคชันศูนย์ข้อมูลสารสนเทศการเกษตรระดับจังหวัด สำหรับผู้บริหารและเจ้าหน้าที่เกษตร เพื่อติดตาม วิเคราะห์ และกำกับสถานการณ์การเกษตรครอบคลุมทั้ง **22 อำเภอ** ในจังหวัดศรีสะเกษ แบ่งออกเป็น **5 โมดูลหลัก**:

1. **พืชเศรษฐกิจ 12 ชนิด (`/crops`):** ติดตามพื้นที่เพาะปลูก (ไร่), เกษตรกร (ครัวเรือน), ความคืบหน้ารายเดือน (รอบวันที่ 1–25), เปรียบเทียบข้อมูลสำรวจการเพาะปลูก, และส่งออก Excel / PDF
2. **สภาพอากาศและพยากรณ์ 22 อำเภอ (`/weather`):** พยากรณ์อากาศรายชั่วโมง 24 ชม. และล่วงหน้า 7 วันครบทุกอำเภอ
3. **คุณภาพอากาศและฝุ่น PM2.5 (`/environment`):** แนวโน้ม 48 ชม. พร้อมสลับเทียบแหล่งข้อมูลดาวเทียมไทยตามเกณฑ์กรมควบคุมมลพิษ (`37.5 µg/m³`)
4. **สถานการณ์น้ำและอ่างเก็บน้ำ (`/water`):** ปริมาณน้ำเก็บกักอ่างเก็บน้ำขนาดกลาง, ระดับน้ำลำน้ำ, และปริมาณฝนสะสม 24 ชม.
5. **ราคาสินค้าเกษตร (`/market`):** ราคาตลาดกลางและบัญชีชุดข้อมูลเปิดราคาสินค้าเกษตร

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **Data Visualization:** Apache ECharts 5 (`SVGRenderer`)
- **Data Export:** ExcelJS, SheetJS (`xlsx`)
- **Backend & Proxy:** Vercel Serverless Functions (`api/*.js`), Google Apps Script (`gas/*.gs`), Google Sheets & Google Forms
- **Testing:** Node.js Native Test Runner (**25 Automated QA Regression Test Suites**)

---

## 🚀 การติดตั้งและบำรุงรักษา (สำหรับผู้พัฒนาและเจ้าหน้าที่ที่ได้รับอนุญาต — Authorized Maintenance Only)

> เอกสารด้านล่างจัดทำขึ้นสำหรับเจ้าหน้าที่และผู้พัฒนาที่ได้รับอนุญาตในการดูแลรักษาระบบของสำนักงานเกษตรจังหวัดศรีสะเกษเท่านั้น

### 1. เตรียมซอร์สโค้ดและติดตั้ง Dependencies
```bash
npm install
```

### 2. ตั้งค่าตัวแปรสภาพแวดล้อม (Environment Variables)
คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วกรอก URL และค่าคอนฟิกจริงฝั่งของคุณ (ไฟล์ `.env` ถูกป้องกันใน `.gitignore` และไม่ถูกส่งขึ้น Git):
```bash
cp .env.example .env
```

```env
# Google Sheets & Google Apps Script (Private)
GAS_API_URL=https://script.google.com/macros/s/your-deployment-id/exec
DEFAULT_FORM_URL=https://docs.google.com/forms/d/your-form-id/viewform
SPREADSHEET_ID=your-spreadsheet-id

# Weather & Air Quality APIs (Server-side only)
OPEN_METEO_WEATHER_URL=your-weather-api-url
OPEN_METEO_AIR_QUALITY_URL=your-air-quality-api-url
OPEN_METEO_API_KEY=

# Water, Rainfall, Satellite PM2.5 & Market Price Open Data APIs (Server-side only)
THAIWATER_DAM_API_URL=your-water-dam-api-url
THAIWATER_WATERLEVEL_API_URL=your-water-level-api-url
THAIWATER_RAIN_24H_API_URL=your-rain-24h-api-url
RID_RESERVOIR_API_URL=your-reservoir-api-url
GISTDA_PM25_API_URL=your-pm25-api-url
OAE_CATALOG_API_URL=your-market-catalog-api-url

# Admin Contact Info (Optional)
ADMIN_CONTACT_NAME=your-admin-name
ADMIN_CONTACT_PHONE=your-admin-phone
```

### 3. รันเซิร์ฟเวอร์สำหรับพัฒนา (Development Server)
```bash
npm run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:5173/`

---

## 🧪 การทดสอบระบบ (Automated QA Testing)

ระบบมาพร้อมชุดทดสอบอัตโนมัติครอบคลุม **25 Suites**:
```bash
npm test
```
ครอบคลุม Data Normalization, Cycle Locking, PDPA & Secret Guards, Architecture Line Limits (`<= 1,000` บรรทัด), และ Visual Standards 100%

---

## 📦 การ Build และ Deploy สู่ Vercel

```bash
npm run build
```

สำหรับการ Deploy บน **Vercel**:
1. เชื่อมต่อ Git Repository บน Vercel Dashboard
2. ตั้งค่า **Environment Variables** ให้ตรงกับรายการตัวแปรใน `.env.example` (ฝั่ง Server ทั้งหมด ไม่เปิดเผยใน Client Bundle)
3. สั่ง Deploy ได้ทันทีโดยระบบจะใช้ `vercel.json` และ Serverless API Routes (`api/*.js`) ที่กำหนดไว้

---

## 📄 หน่วยงานเจ้าของระบบและการติดต่อ (Agency & Attribution)

- **หน่วยงานผู้ดูแลระบบ:** กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
- **เว็บไซต์ทางการ:** [https://sisaket.doae.go.th](https://sisaket.doae.go.th)
- **แหล่งข้อมูลเปรียบเทียบการเพาะปลูก:** กลุ่มส่งเสริมและพัฒนาการผลิต สำนักงานเกษตรจังหวัดศรีสะเกษ
- **ลิขสิทธิ์ซอร์สโค้ด:** `© 2569 สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร · สงวนสิทธิ์ทุกประการ (All Rights Reserved)` — [LICENSE](./LICENSE)
- **นโยบายคุ้มครองข้อมูลส่วนบุคคล:** เผยแพร่เฉพาะข้อมูลสถิติภาพรวมระดับอำเภอตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
