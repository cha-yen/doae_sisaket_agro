export const APP_VERSION = 'v2.38.0';

export const PAGE_ATTRIBUTION = {
  overview: {
    modalTitle: 'เกี่ยวกับระบบ',
    card1: {
      icon: 'info',
      title: 'ข้อมูลแพลตฟอร์มและวัตถุประสงค์',
      items: [
        {
          label: 'ชื่อระบบ',
          text: 'ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ (DOAE Sisaket Agro Data Center)'
        },
        {
          label: 'หน่วยงานดูแล',
          text: 'กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'
        },
        {
          label: 'วัตถุประสงค์',
          text: 'รวบรวม วิเคราะห์ และนำเสนอข้อมูลการเกษตร สภาพอากาศ และสิ่งแวดล้อมระดับจังหวัด ครบทั้ง 22 อำเภอ เพื่อสนับสนุนการวางแผนยุทธศาสตร์และการตัดสินใจเชิงนโยบาย'
        },
        {
          label: 'การคุ้มครองข้อมูล (PDPA)',
          text: 'เผยแพร่เฉพาะข้อมูลสถิติและตัวชี้วัดระดับอำเภอ โดยไม่เปิดเผยข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562'
        }
      ]
    },
    card2: {
      icon: 'shield',
      title: 'หน่วยงานต้นสังกัดและซอฟต์แวร์โอเพนซอร์ส',
      badge: {
        src: '/doae_logo.png',
        alt: 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร',
        href: 'https://sisaket.doae.go.th',
        title: 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร',
        kind: 'emblem'
      },
      items: [
        {
          label: 'Open-Source Software',
          text: 'พัฒนาด้วย React (MIT), Apache ECharts (Apache-2.0), Tailwind CSS (MIT), Lucide Icons (ISC) และ ExcelJS (MIT)'
        },
        {
          label: 'ข้อมูลอ้างอิงรายโมดูล',
          text: 'สามารถตรวจสอบแหล่งที่มาและสัญญาอนุญาตข้อมูลของแต่ละด้านได้จากเมนู "ข้อมูลและแหล่งอ้างอิง" ภายในหน้าระบบย่อยนั้นๆ'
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
    }
  },
  crops: {
    modalTitle: 'ข้อมูลและแหล่งอ้างอิง',
    card1: {
      icon: 'sprout',
      title: 'ขอบเขตข้อมูลพืชเศรษฐกิจ 12 ชนิด',
      items: [
        {
          label: 'ขอบเขตพืชเศรษฐกิจ',
          text: 'ติดตามพืชเศรษฐกิจสำคัญ 12 ชนิด (5 กลุ่มสินค้า: ข้าว, พืชผัก, พืชไร่, ไม้ผล, ไม้ยืนต้น) ครอบคลุมทั้ง 22 อำเภอของจังหวัดศรีสะเกษ'
        },
        {
          label: 'รอบการจัดเก็บข้อมูล',
          text: 'เปิดรับข้อมูลทุกวันที่ 1 – 25 ของทุกเดือน (ตัดยอดทุกวันที่ 25 เวลา 23:59 น.) และแสดงผลหน่วยมาตรฐาน ไร่ / ครัวเรือน'
        },
        {
          label: 'ชุดข้อมูลที่นำมาวิเคราะห์',
          text: 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ทบก.) และข้อมูลสำรวจการเพาะปลูกเพื่อการเปรียบเทียบเชิงพื้นที่'
        }
      ]
    },
    card2: {
      icon: 'shield',
      title: 'แหล่งที่มาของข้อมูลและมาตรฐานการเปิดเผย',
      badge: {
        src: '/doae_logo.png',
        alt: 'กรมส่งเสริมการเกษตร',
        href: 'https://sisaket.doae.go.th',
        title: 'ข้อมูลราชการกรมส่งเสริมการเกษตร',
        kind: 'emblem'
      },
      items: [
        {
          label: 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร',
          text: 'จัดทำและรวบรวมโดย กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ'
        },
        {
          label: 'ข้อมูลสำรวจการเพาะปลูก',
          text: 'อ้างอิงจากชุดข้อมูลรายงานสถานการณ์เพาะปลูกของ กลุ่มส่งเสริมและพัฒนาการผลิต สำนักงานเกษตรจังหวัดศรีสะเกษ'
        }
      ],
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
    }
  },
  weather: {
    modalTitle: 'ข้อมูลและแหล่งอ้างอิง',
    card1: {
      icon: 'cloud',
      title: 'ขอบเขตข้อมูลสภาพอากาศและพยากรณ์ 22 อำเภอ',
      items: [
        {
          label: 'ขอบเขตการติดตาม',
          text: 'อุณหภูมิ ความชื้นสัมพัทธ์ ความเร็วลม โอกาสและปริมาณน้ำฝน รายชั่วโมง 24 ชม. และพยากรณ์ล่วงหน้า 7 วัน ครบทั้ง 22 อำเภอ'
        },
        {
          label: 'พิกัดอ้างอิง',
          text: 'ประมวลผลจากพิกัดภูมิศาสตร์ศูนย์กลางรายอำเภอของจังหวัดศรีสะเกษ พร้อมรหัสสภาพอากาศมาตรฐาน WMO'
        },
        {
          label: 'ข้อจำกัดการใช้งาน',
          text: 'เป็นข้อมูลประมาณการจากแบบจำลองอุตุนิยมวิทยาเชิงพื้นที่ ใช้ประกอบการวางแผนและติดตามสถานการณ์การเกษตรเบื้องต้น'
        }
      ]
    },
    card2: {
      icon: 'shield',
      title: 'ใบอนุญาตข้อมูลเปิดและแหล่งอ้างอิง (Open Data License)',
      badge: {
        src: '/licenses/cc-by-4.0.svg',
        alt: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
        href: 'https://creativecommons.org/licenses/by/4.0/',
        title: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
        kind: 'cc'
      },
      items: [
        {
          label: 'ผู้ให้บริการข้อมูล',
          text: 'Open-Meteo Weather Forecast API โดยบูรณาการแบบจำลองสภาพอากาศสากล ECMWF, NOAA GFS และ DWD ICON'
        },
        {
          label: 'เงื่อนไขการใช้งาน',
          text: 'เผยแพร่ภายใต้สัญญาอนุญาต Creative Commons Attribution 4.0 International (CC BY 4.0) สำหรับการใช้งานที่ไม่ใช่เชิงพาณิชย์'
        }
      ],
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
    }
  },
  environment: {
    modalTitle: 'ข้อมูลและแหล่งอ้างอิง',
    card1: {
      icon: 'wind',
      title: 'ขอบเขตข้อมูลคุณภาพอากาศและฝุ่น PM2.5',
      items: [
        {
          label: 'ขอบเขตการติดตาม',
          text: 'ค่าฝุ่นละอองขนาดเล็ก PM2.5, PM10 และดัชนี US AQI รายชั่วโมง 48 ชั่วโมง ครบทั้ง 22 อำเภอของจังหวัดศรีสะเกษ'
        },
        {
          label: 'เกณฑ์มาตรฐานอ้างอิง',
          text: 'ประเมินระดับผลกระทบตามเกณฑ์มาตรฐานฝุ่นละออง PM2.5 เฉลี่ย 24 ชั่วโมงของกรมควบคุมมลพิษ ประเทศไทย ที่ 37.5 µg/m³ แบ่งเป็น 5 ระดับสี'
        },
        {
          label: 'ข้อจำกัดการใช้งาน',
          text: 'เป็นข้อมูลจากแบบจำลองชั้นบรรยากาศระดับภูมิภาค ควรใช้ประกอบร่วมกับประกาศแจ้งเตือนจากสถานีตรวจวัดภาคพื้นดิน'
        }
      ]
    },
    card2: {
      icon: 'shield',
      title: 'ใบอนุญาตข้อมูลเปิดและเกณฑ์มาตรฐานอ้างอิง',
      badge: {
        src: '/licenses/cc-by-4.0.svg',
        alt: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
        href: 'https://creativecommons.org/licenses/by/4.0/',
        title: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
        kind: 'cc'
      },
      items: [
        {
          label: 'ผู้ให้บริการข้อมูล (Open-Meteo)',
          text: 'Open-Meteo Air Quality API อ้างอิงชุดข้อมูล Copernicus CAMS Global Atmospheric Composition ภายใต้สัญญาอนุญาต CC BY 4.0'
        },
        {
          label: 'ผู้ให้บริการข้อมูล (GISTDA)',
          text: 'สำนักงานพัฒนาเทคโนโลยีอวกาศและภูมิสารสนเทศ (GISTDA เช็คฝุ่น) ให้ข้อมูลฝุ่น PM2.5 รายชั่วโมงและเฉลี่ย 24 ชม. ครบทั้ง 22 อำเภอของ จ.ศรีสะเกษ'
        },
        {
          label: 'เกณฑ์คุณภาพอากาศไทย',
          text: 'กรมควบคุมมลพิษ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม (ค่ามาตรฐาน PM2.5 เฉลี่ย 24 ชม. ไม่เกิน 37.5 µg/m³)'
        }
      ],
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
    }
  },
  water: {
    modalTitle: 'ข้อมูลและแหล่งอ้างอิง',
    card1: {
      icon: 'droplets',
      title: 'ขอบเขตข้อมูลสถานการณ์น้ำและอ่างเก็บน้ำ จ.ศรีสะเกษ',
      items: [
        {
          label: 'อ่างเก็บน้ำขนาดกลาง',
          text: 'ติดตามปริมาณน้ำเก็บกัก ความจุปกติ ร้อยละความจุ และอัตราการไหลเข้า-ระบายออกของอ่างเก็บน้ำในจังหวัดศรีสะเกษ'
        },
        {
          label: 'ระดับน้ำลำน้ำและฝนสะสม',
          text: 'ติดตามสถานีโทรมาตรวัดระดับน้ำในแม่น้ำมูล ห้วยสำราญ ห้วยขะยุง และสถานีวัดปริมาณฝนสะสม 24 ชั่วโมงรายอำเภอ/ตำบล'
        },
        {
          label: 'วัตถุประสงค์การใช้งาน',
          text: 'ใช้ประกอบการวางแผนบริหารจัดการน้ำเพื่อการเกษตร การเฝ้าระวังอุทกภัยและภัยแล้งในระดับพื้นที่'
        }
      ]
    },
    card2: {
      icon: 'shield',
      title: 'หน่วยงานเจ้าของข้อมูลเปิดและแหล่งอ้างอิง',
      badge: {
        src: '/doae_logo.png',
        alt: 'ข้อมูลเปิดภาครัฐด้านทรัพยากรน้ำ (สสน. และ กรมชลประทาน)',
        href: 'https://www.thaiwater.net/',
        title: 'คลังข้อมูลน้ำแห่งชาติ (สสน.) & กรมชลประทาน (RID)',
        kind: 'emblem'
      },
      items: [
        {
          label: 'คลังข้อมูลน้ำแห่งชาติ (สสน.)',
          text: 'สถาบันสารสนเทศทรัพยากรน้ำ (องค์การมหาชน) ให้บริการ Open Data API ข้อมูลอ่างเก็บน้ำ ระดับน้ำลำน้ำ และปริมาณฝนสะสม 24 ชม.'
        },
        {
          label: 'กรมชลประทาน (RID)',
          text: 'ข้อมูลปริมาณน้ำไหลเข้า-ระบายออก และความจุอ่างเก็บน้ำรายวันจากระบบฐานข้อมูลอ่างเก็บน้ำสาธารณะ'
        }
      ],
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
    }
  },
  market: {
    modalTitle: 'ข้อมูลและแหล่งอ้างอิง',
    card1: {
      icon: 'store',
      title: 'ขอบเขตข้อมูลราคาสินค้าเกษตรและบัญชีข้อมูล สศก.',
      items: [
        {
          label: 'ราคาสินค้าเกษตรอ้างอิง',
          text: 'ติดตามราคาตลาดกลางและราคาที่เกษตรกรขายได้จริง (รายวัน รายสัปดาห์ และรายเดือน) สำหรับพืชเศรษฐกิจสำคัญของจังหวัดศรีสะเกษ'
        },
        {
          label: 'บัญชีข้อมูลเปิด สศก.',
          text: 'เชื่อมโยงบัญชีชุดข้อมูลราคาสินค้าเกษตรจากสำนักงานเศรษฐกิจการเกษตร เพื่อค้นหาและเข้าถึงข้อมูลต้นทางได้โดยตรง'
        },
        {
          label: 'ข้อจำกัดการใช้งาน',
          text: 'ราคาที่แสดงเป็นราคาอ้างอิงจากตลาดกลางและแหล่งรับซื้อในเครือข่าย สศก. / NABC ราคาซื้อขายหน้าไร่อาจแตกต่างตามเกรดและพื้นที่'
        }
      ]
    },
    card2: {
      icon: 'shield',
      title: 'หน่วยงานเจ้าของข้อมูลเปิดและแหล่งอ้างอิง',
      badge: {
        src: '/doae_logo.png',
        alt: 'สำนักงานเศรษฐกิจการเกษตร และศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)',
        href: 'https://catalog.oae.go.th/',
        title: 'สำนักงานเศรษฐกิจการเกษตร (สศก.) & NABC',
        kind: 'emblem'
      },
      items: [
        {
          label: 'สำนักงานเศรษฐกิจการเกษตร (สศก.)',
          text: 'ระบบบัญชีข้อมูลเปิดภาครัฐ (OAE Data Catalog) กระทรวงเกษตรและสหกรณ์'
        },
        {
          label: 'ศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)',
          text: 'ให้บริการข้อมูลราคาสินค้าเกษตรรายวัน รายสัปดาห์ และรายเดือนในรูปแบบ JSON Open API'
        }
      ],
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
    }
  }
};
