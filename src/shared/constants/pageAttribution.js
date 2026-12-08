export const SYSTEM_RELEASE = {
  version: 'v2.39.0',
  gasVersion: 'v2.24.0',
  releasedThai: '9 ธ.ค. 2569',
  gitTag: 'v2.39.0',
  publicRepoUrl: '',
  environmentLabel: 'Production',
  highlights: [
    'จัดโครงสร้างเอกสารใบอนุญาตและแหล่งอ้างอิงทางการครบทั้ง 5 โมดูลข้อมูลและซอฟต์แวร์โอเพนซอร์ส',
    'แยกส่วนแสดงรายละเอียดรุ่นเวอร์ชัน (Version & Release) ออกจากใบอนุญาตข้อมูล และเพิ่มคลังใบอนุญาตพับดูบนหน้าหลัก',
    'ปฏิบัติตาม พ.ร.บ. เครื่องหมายราชการ พ.ศ. 2482 และ Creative Commons Trademark Policy อย่างเคร่งครัด'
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
      label: 'การคุ้มครองข้อมูลส่วนบุคคล (PDPA)',
      text: 'เผยแพร่เฉพาะข้อมูลสถิติและตัวชี้วัดระดับอำเภอ โดยไม่เปิดเผยข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562'
    }
  ],
  linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
    icon: 'sprout',
    moduleName: 'พืชเศรษฐกิจ 12 ชนิด',
    routeLabel: '/crops',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูลพืชเศรษฐกิจ 12 ชนิด',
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
    showDoaeEmblem: true,
    licenseBadges: ['DOAE OFFICIAL DATA', 'PDPA 2562'],
    licenseTitle: 'ข้อมูลราชการกรมส่งเสริมการเกษตร (Official Agency Data)',
    licenseMeta: {
      licenseType: 'ข้อมูลสถิติราชการเพื่อการเผยแพร่สาธารณะ (Official Government Statistical Data)',
      owner: 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร (กลุ่มยุทธศาสตร์และสารสนเทศ และกลุ่มส่งเสริมและพัฒนาการผลิต)',
      usageTerms: 'อนุญาตให้ใช้เพื่อการอ้างอิง วิเคราะห์ วางแผน และติดตามสถานการณ์การเกษตร โดยเผยแพร่เฉพาะสถิติภาพรวมระดับอำเภอตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562',
      attributionNotice: 'ที่มา: ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'
    },
    linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
    icon: 'cloud',
    moduleName: 'สภาพอากาศและพยากรณ์ 22 อำเภอ',
    routeLabel: '/weather',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูลสภาพอากาศ 22 อำเภอ',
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
    showDoaeEmblem: false,
    licenseBadges: ['CC BY 4.0', 'OPEN DATA'],
    licenseTitle: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
    licenseMeta: {
      licenseType: 'สัญญาอนุญาตข้อมูลเปิด Creative Commons Attribution 4.0 International (CC BY 4.0)',
      owner: 'Open-Meteo (บูรณาการแบบจำลองอุตุนิยมวิทยาสากล ECMWF, NOAA GFS และ DWD ICON)',
      usageTerms: 'อนุญาตให้ใช้งาน ทำซ้ำ และเผยแพร่ต่อสำหรับภารกิจที่ไม่ใช่เชิงพาณิชย์ โดยต้องระบุแหล่งที่มาและลิงก์สัญญาอนุญาตอย่างชัดเจน',
      attributionNotice: 'Weather data by Open-Meteo.com (https://open-meteo.com/) licensed under CC BY 4.0'
    },
    linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
    icon: 'wind',
    moduleName: 'คุณภาพอากาศและฝุ่น PM2.5',
    routeLabel: '/environment',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    scopeTitle: 'ขอบเขตและเกณฑ์มาตรฐานคุณภาพอากาศ 22 อำเภอ',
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
    showDoaeEmblem: false,
    licenseBadges: ['CC BY 4.0', 'THAI OPEN GOV DATA'],
    licenseTitle: 'CC BY 4.0 (Open-Meteo CAMS) & ข้อมูลเปิดภาครัฐ GISTDA',
    licenseMeta: {
      licenseType: 'CC BY 4.0 International (Open-Meteo Air Quality) และบริการข้อมูลเปิดสาธารณะภาครัฐ (GISTDA เช็คฝุ่น)',
      owner: 'Open-Meteo / Copernicus CAMS และสำนักงานพัฒนาเทคโนโลยีอวกาศและภูมิสารสนเทศ (GISTDA) · เกณฑ์มาตรฐานโดยกรมควบคุมมลพิษ (คพ.)',
      usageTerms: 'ใช้งานและเผยแพร่เพื่อการเฝ้าระวังคุณภาพอากาศและสุขภาพเกษตรกรที่ไม่ใช่เชิงพาณิชย์ โดยอ้างอิงแหล่งข้อมูลและเกณฑ์มาตรฐานอย่างครบถ้วน',
      attributionNotice: 'ข้อมูลคุณภาพอากาศจาก Open-Meteo (Copernicus CAMS, CC BY 4.0) และ GISTDA เช็คฝุ่น · เทียบเกณฑ์กรมควบคุมมลพิษ (37.5 µg/m³)'
    },
    linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
    icon: 'droplets',
    moduleName: 'สถานการณ์น้ำและอ่างเก็บน้ำ',
    routeLabel: '/water',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูลสถานการณ์น้ำ จ.ศรีสะเกษ',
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
    showDoaeEmblem: false,
    licenseBadges: ['THAI OPEN GOV DATA', 'PUBLIC API'],
    licenseTitle: 'ข้อมูลเปิดภาครัฐด้านทรัพยากรน้ำ (สสน. ThaiWater & กรมชลประทาน)',
    licenseMeta: {
      licenseType: 'บริการข้อมูลเปิดภาครัฐสาธารณะ (Thai Open Government Data / Public API)',
      owner: 'สถาบันสารสนเทศทรัพยากรน้ำ (องค์การมหาชน) (สสน.) และกรมชลประทาน (RID)',
      usageTerms: 'อนุญาตให้นำข้อมูลสถิติและค่าตรวจวัดไปใช้เพื่อการติดตาม วิเคราะห์ และเผยแพร่เพื่อประโยชน์สาธารณะ โดยอ้างอิงชื่อหน่วยงานเจ้าของข้อมูลตามจริง',
      attributionNotice: 'แหล่งข้อมูล: คลังข้อมูลน้ำแห่งชาติ สถาบันสารสนเทศทรัพยากรน้ำ (องค์การมหาชน) (สสน.) และกรมชลประทาน (RID)'
    },
    linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
    icon: 'store',
    moduleName: 'ราคาสินค้าเกษตร (สศก. / NABC)',
    routeLabel: '/market',
    modalTitle: 'ข้อมูลและใบอนุญาต',
    scopeTitle: 'ขอบเขตและมาตรฐานข้อมูลราคาสินค้าเกษตร',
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
    showDoaeEmblem: false,
    licenseBadges: ['THAI OPEN GOV DATA', 'PUBLIC API'],
    licenseTitle: 'ข้อมูลเปิดภาครัฐด้านเศรษฐกิจการเกษตร (สศก. & NABC)',
    licenseMeta: {
      licenseType: 'บัญชีข้อมูลเปิดภาครัฐ (Thai Open Government Data Catalog & Open API)',
      owner: 'สำนักงานเศรษฐกิจการเกษตร (สศก.) และศูนย์ข้อมูลเกษตรแห่งชาติ (NABC) กระทรวงเกษตรและสหกรณ์',
      usageTerms: 'อนุญาตให้นำข้อมูลไปใช้ประโยชน์ในการติดตามภาวะตลาด การวางแผนการผลิต และการเผยแพร่สาธารณะ โดยระบุแหล่งที่มาของข้อมูล',
      attributionNotice: 'แหล่งข้อมูล: สำนักงานเศรษฐกิจการเกษตร (สศก.) และศูนย์ข้อมูลเกษตรแห่งชาติ (NABC) กระทรวงเกษตรและสหกรณ์'
    },
    linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
    icon: 'code',
    moduleName: 'ซอฟต์แวร์โอเพนซอร์สที่ใช้พัฒนา',
    routeLabel: 'Open-Source Stack',
    modalTitle: 'ใบอนุญาตซอฟต์แวร์โอเพนซอร์ส',
    scopeTitle: 'องค์ประกอบซอฟต์แวร์โอเพนซอร์สหลักของแพลตฟอร์ม',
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
    showDoaeEmblem: false,
    licenseBadges: ['MIT', 'APACHE-2.0', 'ISC'],
    licenseTitle: 'Open-Source Software Licenses (MIT / Apache-2.0 / ISC)',
    licenseMeta: {
      licenseType: 'สัญญาอนุญาตซอฟต์แวร์โอเพนซอร์สแบบ Permissive (MIT, Apache License 2.0, ISC)',
      owner: 'ผู้พัฒนาและชุมชนโอเพนซอร์สของแต่ละไลบรารี (React, Apache ECharts, Tailwind Labs, Lucide, ExcelJS)',
      usageTerms: 'อนุญาตให้ใช้งานและเผยแพร่ในระบบสารสนเทศภาครัฐได้โดยคงประกาศลิขสิทธิ์และสัญญาอนุญาตต้นฉบับของไลบรารีแต่ละชุด',
      attributionNotice: 'Built with React (MIT), Apache ECharts (Apache-2.0), Tailwind CSS (MIT), Lucide Icons (ISC), and ExcelJS (MIT)'
    },
    linksHeading: 'เอกสารและลิงก์อ้างอิง',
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
