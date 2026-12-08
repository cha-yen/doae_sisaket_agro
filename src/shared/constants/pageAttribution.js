export const APP_VERSION = 'v2.37.0';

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
        title: 'สำนักงานเกษตรจังหวัดศรีสะเกษ',
        subtitle: 'กรมส่งเสริมการเกษตร กระทรวงเกษตรและสหกรณ์',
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
      links: [
        {
          label: 'เว็บไซต์สำนักงานเกษตรจังหวัดศรีสะเกษ',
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
        subtitle: 'เผยแพร่เฉพาะข้อมูลสถิติภาพรวมระดับอำเภอตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562',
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
      links: [
        {
          label: 'เอกสารอ้างอิงข้อมูลสำรวจการเพาะปลูก',
          href: 'https://tinyurl.com/ssk-crop'
        },
        {
          label: 'สำนักงานเกษตรจังหวัดศรีสะเกษ',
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
        subtitle: 'อนุญาตให้ใช้และเผยแพร่ได้โดยอ้างอิงแหล่งที่มา · คลิกที่ป้ายเพื่อตรวจสอบใบอนุญาต',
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
      links: [
        {
          label: 'ใบอนุญาต CC BY 4.0',
          href: 'https://creativecommons.org/licenses/by/4.0/'
        },
        {
          label: 'Open-Meteo Licence',
          href: 'https://open-meteo.com/en/licence'
        },
        {
          label: 'ข้อกำหนดการใช้งาน (Terms)',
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
        subtitle: 'Open-Meteo Air Quality API · Copernicus Atmosphere Monitoring Service (CAMS)',
        kind: 'cc'
      },
      items: [
        {
          label: 'ผู้ให้บริการข้อมูล',
          text: 'Open-Meteo Air Quality API อ้างอิงชุดข้อมูล Copernicus CAMS Global Atmospheric Composition ภายใต้สัญญาอนุญาต CC BY 4.0'
        },
        {
          label: 'เกณฑ์คุณภาพอากาศไทย',
          text: 'กรมควบคุมมลพิษ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม (ค่ามาตรฐาน PM2.5 เฉลี่ย 24 ชม. ไม่เกิน 37.5 µg/m³)'
        }
      ],
      links: [
        {
          label: 'ใบอนุญาต CC BY 4.0',
          href: 'https://creativecommons.org/licenses/by/4.0/'
        },
        {
          label: 'Open-Meteo Air Quality API',
          href: 'https://open-meteo.com/en/docs/air-quality-api'
        },
        {
          label: 'Open-Meteo Licence',
          href: 'https://open-meteo.com/en/licence'
        },
        {
          label: 'กรมควบคุมมลพิษ (PCD)',
          href: 'https://www.pcd.go.th/'
        }
      ]
    }
  }
};
