# ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ (`doae_sisaket_agro`)
> **สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร**  
> 🌐 **Production URL:** [https://doae-sisaket-agro.vercel.app/](https://doae-sisaket-agro.vercel.app/)  
> ⚖️ **ลิขสิทธิ์ซอร์สโค้ด:** **All Rights Reserved (สงวนสิทธิ์ทุกประการ — Source-Available)** · ดูรายละเอียดใน [LICENSE](./LICENSE)

---

## ⚖️ ลิขสิทธิ์และเงื่อนไขการใช้งานซอร์สโค้ด (All Rights Reserved)

คลังซอร์สโค้ดนี้เปิดเผยเป็นสาธารณะเพื่อความโปร่งใส การตรวจสอบทางเทคนิค และการนำเสนอประวัติการพัฒนาเท่านั้น **มิได้เผยแพร่ภายใต้สัญญาอนุญาต MIT หรือ Open Source**

- **สงวนสิทธิ์ทุกประการ (All Rights Reserved):** ห้ามคัดลอก ดัดแปลง แจกจ่าย หรือนำไปติดตั้งใช้งานจริง (Deploy) ไม่ว่าเชิงพาณิชย์หรือไม่ใช่เชิงพาณิชย์ โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษรล่วงหน้าจากเจ้าของลิขสิทธิ์ (ดูรายละเอียดฉบับเต็มใน [LICENSE](./LICENSE))
- **ไลบรารีโอเพนซอร์สภายนอก (Third-Party OSS):** ไลบรารีที่นำมาใช้พัฒนา (React, Vite, Tailwind CSS, Apache ECharts, Lucide, ExcelJS) ยังคงอยู่ภายใต้สัญญาอนุญาตต้นฉบับ (MIT / Apache-2.0 / ISC) ของแต่ละโครงการ

---

## 🌾 ภาพรวมระบบ (Overview)

เว็บแอปพลิเคชันติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด สำหรับผู้บริหารและเจ้าหน้าที่เกษตรจังหวัดศรีสะเกษ ครอบคลุมครบทั้ง **22 อำเภอ** ในหน้าหลักเดียว (`/`):

- **ตัวชี้วัดและกำกับรอบรายงาน (KPIs & Timeline):** ความคืบหน้าการส่งข้อมูลรายอำเภอ, พื้นที่เพาะปลูกรวม (`ไร่`), เกษตรกรผู้ปลูก (`ครัวเรือน`), นับถอยหลังรอบเปิดรับข้อมูลประจำเดือน (วันที่ 1–25 เวลา 23:59 น.) และไทม์ไลน์ส่งข้อมูล 22 อำเภอ
- **กราฟวิเคราะห์และเปรียบเทียบ (ECharts SVG):** แนวโน้มรายเดือน 6 เดือนล่าสุด, เปรียบเทียบ 12 ชนิดพืช, สัดส่วน 5 กลุ่มพืช, เจาะลึกรายอำเภอ, และเปรียบเทียบข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ทบก.) กับข้อมูลสำรวจการเพาะปลูก
- **ตารางฐานข้อมูล 22 อำเภอและส่งออกรายงาน:** ค้นหา กรองตามกลุ่มพืช เรียงลำดับ ส่งออกไฟล์ Excel (`.xlsx`) แยกแท็บตามเดือน (ตัดฟิลด์ PDPA 100%) และพิมพ์รายงาน PDF
- **แบบฟอร์มบันทึก/อัปเดตข้อมูลรายอำเภอ:** รองรับ Auto-Zero, ตรวจสอบเบอร์โทรและข้อมูลร่างก่อนปิดหน้าต่าง, พร้อมตรวจสอบรอบเวลาฝั่งเซิร์ฟเวอร์ (`/api/update` และ GAS)

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **Data Visualization:** Apache ECharts 5 (`SVGRenderer`)
- **Data Export:** ExcelJS
- **Backend & Proxy:** Vercel Serverless Functions (`api/_envConfig.js`, `api/_security.js`, `api/dashboard.js`, `api/update.js`), Google Apps Script (`gas/*.gs`), Google Sheets & Google Forms
- **Testing:** Node.js Native Test Runner (Automated QA Regression Test Suites)

---

## 🚀 การติดตั้งและบำรุงรักษา (Authorized Maintenance Only)

> เอกสารด้านล่างจัดทำขึ้นสำหรับเจ้าหน้าที่และผู้พัฒนาที่ได้รับอนุญาตในการดูแลรักษาระบบของสำนักงานเกษตรจังหวัดศรีสะเกษเท่านั้น

### 1. เตรียมซอร์สโค้ดและติดตั้ง Dependencies
```bash
npm install
```

### 2. ตั้งค่าตัวแปรสภาพแวดล้อม (Environment Variables)
คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วกรอกค่าคอนฟิกจริงฝั่งของคุณ (ไฟล์ `.env` ถูกป้องกันใน `.gitignore` และไม่ถูกส่งขึ้น Git):
```bash
cp .env.example .env
```

```env
# Google Sheets & Google Apps Script (Private)
GAS_API_URL=https://script.google.com/macros/s/your-deployment-id/exec
DEFAULT_FORM_URL=https://docs.google.com/forms/d/your-form-id/viewform
SPREADSHEET_ID=your-spreadsheet-id

# Admin Contact Info (Optional)
ADMIN_CONTACT_NAME=your-admin-name
ADMIN_CONTACT_PHONE=your-admin-phone
```

### 3. ตั้งค่า Google Apps Script Properties (สำหรับฝั่ง Google Sheets & Google Forms)
หลังวางไฟล์ `dist-gas/Code.gs` (สร้างจาก `npm run build:gas`) ใน Google Apps Script Editor ให้ไปที่ **Project Settings → Script Properties** และกำหนดค่าดังนี้ (ใช้ค่าจริงของคุณฝั่งเซิร์ฟเวอร์เท่านั้น):

| Property Key | ค่าตัวอย่าง (Placeholder) | หน้าที่ |
| :--- | :--- | :--- |
| `SPREADSHEET_ID` | `your-spreadsheet-id` | รหัส Google Sheets หลักของระบบ |
| `FORM_ID` / `DEFAULT_FORM_URL` | `your-form-id` | รหัสหรือลิงก์ Google Forms รายงานประจำเดือน |
| `CONTACT_NAME` *(หรือ `ADMIN_CONTACT_NAME`)* | `your-coordinator-name` | ชื่อ-นามสกุลผู้ประสานงานที่แสดงบนหน้า Google Forms |
| `CONTACT_PHONE` *(หรือ `ADMIN_CONTACT_PHONE`)* | `0xx-xxx-xxxx` | เบอร์โทรศัพท์ผู้ประสานงาน (จัดรูปแบบให้อัตโนมัติ) |
| `CONTACT_UNIT` *(ไม่บังคับ)* | `กลุ่มยุทธศาสตร์และสารสนเทศ` | ชื่อกลุ่มงาน/หน่วยงานที่แสดงคู่กับผู้ประสานงาน |

หลังบันทึก Script Properties ให้กดรันฟังก์ชัน `setupForm` 1 ครั้งเพื่ออัปเดตข้อความผู้ประสานงานบนหน้า Google Forms ทันที

### 4. รันเซิร์ฟเวอร์สำหรับพัฒนา (Development Server)
```bash
npm run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:5173/`

---

## 🧪 การทดสอบระบบ (Automated QA Testing)

```bash
npm test
```
ครอบคลุม Data Normalization, Cycle Locking, PDPA & Secret Guards, Architecture Line Limits (`<= 1,000` บรรทัด), Excel/PDF Export และ Visual Standards 100%

---

## 📦 การ Build และ Deploy สู่ Vercel

```bash
npm run build
```

สำหรับการ Deploy บน **Vercel**:
1. เชื่อมต่อ Git Repository บน Vercel Dashboard
2. ตั้งค่า **Environment Variables** ให้ตรงกับรายการตัวแปรใน `.env.example` (ฝั่ง Server ทั้งหมด ไม่เปิดเผยใน Client Bundle)
3. สั่ง Deploy ได้ทันทีโดยระบบจะใช้ `vercel.json` และ Serverless API Routes (`api/dashboard.js`, `api/update.js`) ที่กำหนดไว้

---

## 📄 หน่วยงานเจ้าของระบบและการติดต่อ (Agency & Attribution)

- **หน่วยงานผู้ดูแลระบบ:** กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
- **เว็บไซต์ทางการ:** [https://sisaket.doae.go.th](https://sisaket.doae.go.th)
- **แหล่งข้อมูลเปรียบเทียบการเพาะปลูก:** กลุ่มส่งเสริมและพัฒนาการผลิต สำนักงานเกษตรจังหวัดศรีสะเกษ
- **ลิขสิทธิ์ซอร์สโค้ด:** `© 2569 สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร · สงวนสิทธิ์ทุกประการ (All Rights Reserved)` — [LICENSE](./LICENSE)
- **นโยบายคุ้มครองข้อมูลส่วนบุคคล:** เผยแพร่เฉพาะข้อมูลสถิติภาพรวมระดับอำเภอตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
