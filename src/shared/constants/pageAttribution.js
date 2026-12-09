export const SYSTEM_RELEASE = {
  version: 'v2.44.1',
  gasVersion: 'v2.25.0',
  releasedThai: '9 ธ.ค. 2569',
  gitTag: 'v2.44.1',
  publicRepoUrl: 'https://github.com/cha-yen/doae_sisaket_agro',
  publicRepoDisplay: 'github.com/cha-yen/doae_sisaket_agro',
  environmentLabel: 'Production',
  sourceCodeLicense: 'สงวนลิขสิทธิ์ (All Rights Reserved — Source-Available)',
  sourceCodeNotice: 'เผยแพร่บน GitHub เพื่อความโปร่งใส การตรวจสอบทางเทคนิค และการนำเสนอประวัติการพัฒนาเท่านั้น ห้ามคัดลอก ดัดแปลง หรือนำไปใช้งาน/เผยแพร่ต่อโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร',
  highlights: [
    'ปรับป้าย Tag รุ่นเวอร์ชันในหน้าต่างเกี่ยวกับระบบเป็นข้อความธรรมดา และเพิ่มแถว GitHub พร้อมโลโก้ทางการชี้ตรงสู่หน้าแรกคลังซอร์สโค้ดคู่กับประกาศลิขสิทธิ์ All Rights Reserved',
    'กำหนดเอกสารลิขสิทธิ์ซอร์สโค้ดแบบสงวนสิทธิ์ทุกประการ (All Rights Reserved / UNLICENSED) อย่างเป็นทางการทั้งในไฟล์ LICENSE, package.json และ README.md',
    'แยกคำอธิบายสัญญาอนุญาตไลบรารีโอเพนซอร์สภายนอก (Third-Party OSS) ออกจากลิขสิทธิ์ซอร์สโค้ดหลักของระบบอย่างชัดเจน'
  ]
};

export const APP_VERSION = SYSTEM_RELEASE.version;

export const SYSTEM_OVERVIEW = {
  modalTitle: 'เกี่ยวกับระบบ',
  agencyTitle: 'ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  agencySubtitle: 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร',
  items: [
    {
      label: 'ชื่อระบบ',
      text: 'ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ (DOAE Sisaket Agro Data Center)'
    },
    {
      label: 'หน่วยงานรับผิดชอบ',
      text: 'กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'
    },
    {
      label: 'วัตถุประสงค์',
      text: 'รวบรวม วิเคราะห์ และนำเสนอข้อมูลการเกษตร สภาพอากาศ คุณภาพอากาศ ทรัพยากรน้ำ และราคาสินค้าเกษตรระดับจังหวัด ครบทั้ง 22 อำเภอ เพื่อสนับสนุนการวางแผนยุทธศาสตร์และการตัดสินใจเชิงนโยบาย'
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
      attributionNotice: 'ที่มา: ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'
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
  weather: {
    key: 'weather',
    moduleName: 'สภาพอากาศและพยากรณ์ 22 อำเภอ',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    shortLicenseLabel: 'CC BY 4.0',
    seal: {
      kind: 'cc-by',
      src: '/licenses/cc-by.svg',
      href: 'https://creativecommons.org/licenses/by/4.0/',
      alt: 'Creative Commons Attribution 4.0 International (CC BY 4.0)'
    },
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูล',
    scopeItems: [
      {
        label: 'ขอบเขตการติดตาม',
        text: 'อุณหภูมิ ความชื้นสัมพัทธ์ ความเร็วลม โอกาสและปริมาณฝน รายชั่วโมง 24 ชม. และพยากรณ์ล่วงหน้า 7 วัน ครบทั้ง 22 อำเภอ'
      },
      {
        label: 'พิกัดและรหัสมาตรฐาน',
        text: 'ประมวลผลจากพิกัดภูมิศาสตร์ศูนย์กลางอำเภอของจังหวัดศรีสะเกษ อ้างอิงรหัสสภาพอากาศมาตรฐาน WMO'
      },
      {
        label: 'ข้อจำกัดการใช้งาน',
        text: 'เป็นข้อมูลประมาณการจากแบบจำลองอุตุนิยมวิทยาเชิงพื้นที่ ใช้ประกอบการวางแผนและเฝ้าระวังการเกษตรเบื้องต้น'
      }
    ],
    licenseTitle: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
    licenseMeta: {
      licenseType: 'สัญญาอนุญาตข้อมูลเปิด Creative Commons Attribution 4.0 International (CC BY 4.0)',
      owner: 'Open-Meteo (บูรณาการแบบจำลองอุตุนิยมวิทยาสากล ECMWF, NOAA GFS และ DWD ICON)',
      usageTerms: 'อนุญาตให้ใช้งาน ทำซ้ำ และเผยแพร่ต่อสำหรับภารกิจที่ไม่ใช่เชิงพาณิชย์ โดยต้องระบุแหล่งที่มาและลิงก์สัญญาอนุญาตอย่างชัดเจน',
      attributionNotice: 'Weather data by Open-Meteo.com (https://open-meteo.com/) licensed under CC BY 4.0'
    },
    links: [
      {
        topic: 'สัญญาอนุญาตข้อมูล',
        displayUrl: 'creativecommons.org/licenses/by/4.0',
        href: 'https://creativecommons.org/licenses/by/4.0/'
      },
      {
        topic: 'ใบอนุญาตผู้ให้บริการ',
        displayUrl: 'open-meteo.com/en/licence',
        href: 'https://open-meteo.com/en/licence'
      },
      {
        topic: 'ข้อกำหนดการใช้งาน',
        displayUrl: 'open-meteo.com/en/terms',
        href: 'https://open-meteo.com/en/terms'
      }
    ]
  },
  environment: {
    key: 'environment',
    moduleName: 'คุณภาพอากาศและฝุ่น PM2.5',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    shortLicenseLabel: 'CC BY 4.0 · GISTDA',
    seal: {
      kind: 'cc-by',
      src: '/licenses/cc-by.svg',
      href: 'https://creativecommons.org/licenses/by/4.0/',
      alt: 'Creative Commons Attribution 4.0 International (CC BY 4.0)'
    },
    scopeTitle: 'ขอบเขตและเกณฑ์มาตรฐานข้อมูล',
    scopeItems: [
      {
        label: 'ขอบเขตการติดตาม',
        text: 'ค่าฝุ่นละออง PM2.5, PM10 และดัชนี US AQI รายชั่วโมง 48 ชม. (Open-Meteo) และค่าฝุ่นดาวเทียมรายชั่วโมง/เฉลี่ย 24 ชม. (GISTDA) ครบ 22 อำเภอ'
      },
      {
        label: 'เกณฑ์มาตรฐานอ้างอิง',
        text: 'เกณฑ์มาตรฐานฝุ่นละออง PM2.5 เฉลี่ย 24 ชั่วโมงของกรมควบคุมมลพิษ ประเทศไทย ที่ 37.5 µg/m³ แบ่งเป็น 5 ระดับสี'
      },
      {
        label: 'ข้อจำกัดการใช้งาน',
        text: 'เป็นข้อมูลจากแบบจำลองชั้นบรรยากาศและดาวเทียม ควรใช้ประกอบร่วมกับประกาศแจ้งเตือนจากสถานีตรวจวัดภาคพื้นดิน'
      }
    ],
    licenseTitle: 'CC BY 4.0 (Open-Meteo CAMS) และข้อมูลเปิดภาครัฐ GISTDA',
    licenseMeta: {
      licenseType: 'CC BY 4.0 International (Open-Meteo Air Quality) และบริการข้อมูลเปิดสาธารณะภาครัฐ (GISTDA เช็คฝุ่น)',
      owner: 'Open-Meteo / Copernicus CAMS และสำนักงานพัฒนาเทคโนโลยีอวกาศและภูมิสารสนเทศ (GISTDA) · เกณฑ์มาตรฐานโดยกรมควบคุมมลพิษ (คพ.)',
      usageTerms: 'ใช้งานและเผยแพร่เพื่อการเฝ้าระวังคุณภาพอากาศและสุขภาพเกษตรกรที่ไม่ใช่เชิงพาณิชย์ โดยอ้างอิงแหล่งข้อมูลและเกณฑ์มาตรฐานอย่างครบถ้วน',
      attributionNotice: 'ข้อมูลคุณภาพอากาศจาก Open-Meteo (Copernicus CAMS, CC BY 4.0) และ GISTDA เช็คฝุ่น · เทียบเกณฑ์กรมควบคุมมลพิษ (37.5 µg/m³)'
    },
    links: [
      {
        topic: 'สัญญาอนุญาตข้อมูล (Open-Meteo)',
        displayUrl: 'creativecommons.org/licenses/by/4.0',
        href: 'https://creativecommons.org/licenses/by/4.0/'
      },
      {
        topic: 'เอกสารข้อมูลคุณภาพอากาศ',
        displayUrl: 'open-meteo.com/en/docs/air-quality-api',
        href: 'https://open-meteo.com/en/docs/air-quality-api'
      },
      {
        topic: 'ข้อมูลฝุ่นดาวเทียมไทย (GISTDA)',
        displayUrl: 'pm25.gistda.or.th',
        href: 'https://pm25.gistda.or.th/'
      },
      {
        topic: 'เกณฑ์มาตรฐานคุณภาพอากาศ',
        displayUrl: 'pcd.go.th',
        href: 'https://www.pcd.go.th/'
      }
    ]
  },
  water: {
    key: 'water',
    moduleName: 'สถานการณ์น้ำและอ่างเก็บน้ำ',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    shortLicenseLabel: 'ข้อมูลเปิดภาครัฐ สสน. / กรมชลประทาน',
    seal: null,
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูล',
    scopeItems: [
      {
        label: 'อ่างเก็บน้ำขนาดกลาง',
        text: 'ติดตามปริมาณน้ำเก็บกัก ความจุปกติ ร้อยละความจุ และอัตราการไหลเข้า–ระบายออกของอ่างเก็บน้ำในจังหวัดศรีสะเกษ'
      },
      {
        label: 'ระดับน้ำลำน้ำและฝนสะสม',
        text: 'ติดตามสถานีโทรมาตรวัดระดับน้ำในแม่น้ำมูล ห้วยสำราญ ห้วยขะยุง และสถานีวัดปริมาณฝนสะสม 24 ชั่วโมงรายอำเภอ/ตำบล'
      },
      {
        label: 'วัตถุประสงค์การใช้งาน',
        text: 'ใช้ประกอบการวางแผนบริหารจัดการน้ำเพื่อการเกษตร การเฝ้าระวังอุทกภัยและภัยแล้งในระดับพื้นที่'
      }
    ],
    licenseTitle: 'ข้อมูลเปิดภาครัฐด้านทรัพยากรน้ำ (สสน. ThaiWater และกรมชลประทาน)',
    licenseMeta: {
      licenseType: 'บริการข้อมูลเปิดภาครัฐสาธารณะ (Thai Open Government Data / Public API)',
      owner: 'สถาบันสารสนเทศทรัพยากรน้ำ (องค์การมหาชน) (สสน.) และกรมชลประทาน (RID)',
      usageTerms: 'อนุญาตให้นำข้อมูลสถิติและค่าตรวจวัดไปใช้เพื่อการติดตาม วิเคราะห์ และเผยแพร่เพื่อประโยชน์สาธารณะ โดยอ้างอิงชื่อหน่วยงานเจ้าของข้อมูลตามจริง',
      attributionNotice: 'แหล่งข้อมูล: คลังข้อมูลน้ำแห่งชาติ สถาบันสารสนเทศทรัพยากรน้ำ (องค์การมหาชน) (สสน.) และกรมชลประทาน (RID)'
    },
    links: [
      {
        topic: 'คลังข้อมูลน้ำแห่งชาติ (สสน.)',
        displayUrl: 'thaiwater.net',
        href: 'https://www.thaiwater.net/'
      },
      {
        topic: 'ฐานข้อมูลอ่างเก็บน้ำ กรมชลประทาน',
        displayUrl: 'app.rid.go.th/reservoir',
        href: 'https://app.rid.go.th/reservoir/'
      }
    ]
  },
  market: {
    key: 'market',
    moduleName: 'ราคาสินค้าเกษตร',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    shortLicenseLabel: 'ข้อมูลเปิดภาครัฐ สศก. / NABC',
    seal: null,
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูล',
    scopeItems: [
      {
        label: 'ราคาสินค้าเกษตรอ้างอิง',
        text: 'ติดตามราคาตลาดกลางและราคาที่เกษตรกรขายได้จริง (รายวัน รายสัปดาห์ และรายเดือน) สำหรับพืชเศรษฐกิจสำคัญของจังหวัดศรีสะเกษ'
      },
      {
        label: 'บัญชีข้อมูลเปิด สศก.',
        text: 'เชื่อมโยงบัญชีชุดข้อมูลราคาสินค้าเกษตรจากระบบ Open Data Catalog ของสำนักงานเศรษฐกิจการเกษตร'
      },
      {
        label: 'ข้อจำกัดการใช้งาน',
        text: 'ราคาที่แสดงเป็นราคาอ้างอิงจากตลาดกลางและแหล่งรับซื้อในเครือข่าย สศก. / NABC ราคาซื้อขายจริงอาจแตกต่างตามเกรดและพื้นที่'
      }
    ],
    licenseTitle: 'ข้อมูลเปิดภาครัฐด้านเศรษฐกิจการเกษตร (สศก. และ NABC)',
    licenseMeta: {
      licenseType: 'บัญชีข้อมูลเปิดภาครัฐ (Thai Open Government Data Catalog & Open API)',
      owner: 'สำนักงานเศรษฐกิจการเกษตร (สศก.) และศูนย์ข้อมูลเกษตรแห่งชาติ (NABC) กระทรวงเกษตรและสหกรณ์',
      usageTerms: 'อนุญาตให้นำข้อมูลไปใช้ประโยชน์ในการติดตามภาวะตลาด การวางแผนการผลิต และการเผยแพร่สาธารณะ โดยระบุแหล่งที่มาของข้อมูล',
      attributionNotice: 'แหล่งข้อมูล: สำนักงานเศรษฐกิจการเกษตร (สศก.) และศูนย์ข้อมูลเกษตรแห่งชาติ (NABC) กระทรวงเกษตรและสหกรณ์'
    },
    links: [
      {
        topic: 'บัญชีข้อมูลเปิด สศก.',
        displayUrl: 'catalog.oae.go.th',
        href: 'https://catalog.oae.go.th/'
      },
      {
        topic: 'ศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)',
        displayUrl: 'nabc.go.th',
        href: 'https://www.nabc.go.th/'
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
        text: 'Apache ECharts 5 (Apache-2.0), ExcelJS (MIT), SheetJS (Apache-2.0)'
      }
    ],
    licenseTitle: 'Third-Party Open-Source Licenses (MIT / Apache-2.0 / ISC)',
    licenseMeta: {
      licenseType: 'สัญญาอนุญาตไลบรารีโอเพนซอร์สภายนอก (MIT, Apache License 2.0, ISC) — เฉพาะไลบรารีภายนอกเท่านั้น',
      owner: 'ผู้พัฒนาและชุมชนโอเพนซอร์สของแต่ละไลบรารี (React, Apache ECharts, Tailwind Labs, Lucide, ExcelJS)',
      usageTerms: 'สัญญาอนุญาต MIT / Apache-2.0 / ISC ครอบคลุมเฉพาะไลบรารีภายนอกที่นำมาใช้ประกอบการพัฒนาเท่านั้น มิได้ครอบคลุมถึงซอร์สโค้ดหลักของระบบศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ ซึ่งสงวนสิทธิ์ทุกประการ (All Rights Reserved)',
      attributionNotice: 'Built with React (MIT), Apache ECharts (Apache-2.0), Tailwind CSS (MIT), Lucide Icons (ISC), and ExcelJS (MIT)'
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
  'weather',
  'environment',
  'water',
  'market',
  'software'
];

export const PAGE_ATTRIBUTION = {
  overview: SYSTEM_OVERVIEW,
  crops: MODULE_LICENSES.crops,
  weather: MODULE_LICENSES.weather,
  environment: MODULE_LICENSES.environment,
  water: MODULE_LICENSES.water,
  market: MODULE_LICENSES.market
};
