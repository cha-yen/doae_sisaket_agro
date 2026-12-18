export const SYSTEM_RELEASE = {
  version: 'v2.47.0',
  gasVersion: 'v2.25.2',
  releasedThai: '18 ธ.ค. 2569',
  gitTag: 'v2.47.0',
  publicRepoUrl: 'https://github.com/cha-yen/doae_sisaket_agro',
  environmentLabel: 'Production',
  sourceCodeLicense: 'สงวนลิขสิทธิ์ (All Rights Reserved — Source-Available)',
  sourceCodeNotice: 'เผยแพร่บน GitHub เพื่อความโปร่งใส การตรวจสอบทางเทคนิค และการนำเสนอประวัติการพัฒนาเท่านั้น ห้ามคัดลอก ดัดแปลง หรือนำไปใช้งาน/เผยแพร่ต่อโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร',
  highlights: [
    'เสริมความปลอดภัยฝั่ง Serverless API (/api/dashboard, /api/update) ด้วยการตรวจสอบ Whitelist พืช 12 ชนิด, ป้องกัน Prototype Pollution, Formula Injection, Timeout 15 วินาที และซ่อนข้อความ Error ภายใน',
    'เพิ่ม HTTP Security Headers ระดับ Production ใน vercel.json (Content-Security-Policy, HSTS, Permissions-Policy, Cross-Origin-Opener-Policy และ no-store สำหรับ /api/update)',
    'ยกระดับความปลอดภัยฝั่ง Frontend ด้วยการตรวจสอบ HTTPS URL ลิงก์แบบฟอร์ม, rel="noopener noreferrer" ทุกลิงก์ภายนอก และป้องกัน Formula Injection ในเซลล์ข้อความรายงาน Excel'
  ]
};

export const APP_VERSION = SYSTEM_RELEASE.version;

export const SYSTEM_OVERVIEW = {
  modalTitle: 'เกี่ยวกับระบบ',
  agencyTitle: 'ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ',
  agencySubtitle: 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร',
  items: [
    {
      label: 'ชื่อระบบ',
      text: 'ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ (DOAE Sisaket Agro Data Center)'
    },
    {
      label: 'หน่วยงานรับผิดชอบ',
      text: 'กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'
    },
    {
      label: 'วัตถุประสงค์',
      text: 'รวบรวม วิเคราะห์ และติดตามสถานการณ์การเพาะปลูกพืชเศรษฐกิจสำคัญ 12 ชนิด ครบทั้ง 22 อำเภอของจังหวัดศรีสะเกษ เพื่อสนับสนุนการวางแผนยุทธศาสตร์ การกำกับการรายงานประจำเดือน และการตัดสินใจเชิงนโยบาย'
    },
    {
      label: 'การคุ้มครองข้อมูล (PDPA)',
      text: 'เผยแพร่เฉพาะข้อมูลสถิติและตัวชี้วัดระดับอำเภอ โดยไม่เปิดเผยข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562'
    }
  ],
  links: [
    {
      topic: 'เว็บไซต์หน่วยงาน',
      displayUrl: 'sisaket.doae.go.th',
      href: 'https://sisaket.doae.go.th'
    }
  ]
};

export const MODULE_LICENSES = {
  crops: {
    key: 'crops',
    moduleName: 'พืชเศรษฐกิจ 12 ชนิด',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    shortLicenseLabel: 'ข้อมูลราชการกรมส่งเสริมการเกษตร',
    seal: {
      kind: 'doae',
      src: '/doae_logo.png',
      alt: 'ตราสัญลักษณ์กรมส่งเสริมการเกษตร'
    },
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูล',
    scopeItems: [
      {
        label: 'ขอบเขตการติดตาม',
        text: 'พืชเศรษฐกิจสำคัญ 12 ชนิด (5 กลุ่มสินค้า: สินค้าข้าว, พืชผัก, พืชไร่, ไม้ผล, ไม้ยืนต้น) ครอบคลุมทั้ง 22 อำเภอของจังหวัดศรีสะเกษ'
      },
      {
        label: 'รอบการจัดเก็บข้อมูล',
        text: 'เปิดรับข้อมูลประจำเดือนทุกวันที่ 1 – 25 เวลา 23:59 น. แสดงผลหน่วยมาตรฐาน ไร่ และ ครัวเรือน'
      },
      {
        label: 'ชุดข้อมูลที่นำมาวิเคราะห์',
        text: 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ทบก.) และข้อมูลสำรวจการเพาะปลูกเพื่อการเปรียบเทียบเชิงพื้นที่'
      }
    ],
    licenseTitle: 'ข้อมูลราชการกรมส่งเสริมการเกษตร (Official Agency Data)',
    licenseMeta: {
      licenseType: 'ข้อมูลสถิติราชการเพื่อการเผยแพร่สาธารณะ (Official Government Statistical Data)',
      owner: 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร (กลุ่มยุทธศาสตร์และสารสนเทศ และกลุ่มส่งเสริมและพัฒนาการผลิต)',
      usageTerms: 'อนุญาตให้ใช้เพื่อการอ้างอิง วิเคราะห์ วางแผน และติดตามสถานการณ์การเกษตร โดยเผยแพร่เฉพาะสถิติภาพรวมระดับอำเภอตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562',
      attributionNotice: 'ที่มา: ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'
    },
    links: [
      {
        topic: 'เอกสารข้อมูลสำรวจการเพาะปลูก',
        displayUrl: 'tinyurl.com/ssk-crop',
        href: 'https://tinyurl.com/ssk-crop'
      },
      {
        topic: 'เว็บไซต์หน่วยงาน',
        displayUrl: 'sisaket.doae.go.th',
        href: 'https://sisaket.doae.go.th'
      }
    ]
  },
  software: {
    key: 'software',
    moduleName: 'ไลบรารีโอเพนซอร์สภายนอกที่ใช้พัฒนา (Third-Party OSS)',
    modalTitle: 'ใบอนุญาตไลบรารีโอเพนซอร์สภายนอก',
    shortLicenseLabel: 'Third-Party: MIT / Apache-2.0 / ISC',
    seal: null,
    scopeTitle: 'องค์ประกอบซอฟต์แวร์ภายนอกที่ใช้พัฒนา',
    scopeItems: [
      {
        label: 'ไลบรารีส่วนแสดงผล',
        text: 'React 18 (MIT), Vite 6 (MIT), Tailwind CSS v4 (MIT), Lucide Icons (ISC)'
      },
      {
        label: 'ไลบรารีกราฟและส่งออกรายงาน',
        text: 'Apache ECharts 5 (Apache-2.0), ExcelJS (MIT)'
      }
    ],
    licenseTitle: 'Third-Party Open-Source Licenses (MIT / Apache-2.0 / ISC)',
    licenseMeta: {
      licenseType: 'สัญญาอนุญาตไลบรารีโอเพนซอร์สภายนอก (MIT, Apache License 2.0, ISC) — เฉพาะไลบรารีภายนอกเท่านั้น',
      owner: 'ผู้พัฒนาและชุมชนโอเพนซอร์สของแต่ละไลบรารี (React, Vite, Apache ECharts, Tailwind Labs, Lucide, ExcelJS)',
      usageTerms: 'สัญญาอนุญาต MIT / Apache-2.0 / ISC ครอบคลุมเฉพาะไลบรารีภายนอกที่นำมาใช้ประกอบการพัฒนาเท่านั้น มิได้ครอบคลุมถึงซอร์สโค้ดหลักของระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ ซึ่งสงวนสิทธิ์ทุกประการ (All Rights Reserved)',
      attributionNotice: 'Built with React (MIT), Vite (MIT), Apache ECharts (Apache-2.0), Tailwind CSS (MIT), Lucide Icons (ISC), and ExcelJS (MIT)'
    },
    links: [
      {
        topic: 'สัญญาอนุญาต MIT',
        displayUrl: 'opensource.org/license/mit',
        href: 'https://opensource.org/license/mit'
      },
      {
        topic: 'สัญญาอนุญาต Apache 2.0',
        displayUrl: 'apache.org/licenses/LICENSE-2.0',
        href: 'https://www.apache.org/licenses/LICENSE-2.0'
      }
    ]
  }
};

export const LICENSE_ACCORDION_ORDER = [
  'crops',
  'software'
];

export const PAGE_ATTRIBUTION = {
  overview: SYSTEM_OVERVIEW,
  crops: MODULE_LICENSES.crops
};
