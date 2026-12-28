'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { assetPath } from './site-path';

// รูปทั้งหมดของหน้า — ไฟล์ใน /assets/placeholder/ เป็นภาพชั่วคราว รอเปลี่ยนเป็นภาพจริง
const images = {
  hero: '/assets/the-grand-palace-of-bangkok-thailand-2026-09-23-12-44-44-utc.jpg',
  taiding: '/assets/thai-port.webp',
  engmaGroup: '/assets/team.webp',
  pain: '/assets/bangkok-downtown-thailand-in-urban-city-in-asia-2026-10-05-20-10-14-utc.jpg',
  resources: '/assets/factory.webp',
  localResources: '/assets/bangkok-downtown-thailand-in-urban-city-in-asia-2026-10-05-20-09-03-utc.jpg',
  team: '/assets/teamwork-collaboration-success-at-manufacturing-wo-2026-09-24-04-38-50-utc.jpg',
  compliance: '/assets/legal.webp',
  process: '/assets/process-office.webp',
  closing: '/assets/closing.webp',
};

type Service = {
  key: string;
  group: 'outsourcing' | 'business' | 'talent';
  no: string;
  title: string;
  en: string;
  image: string;
  intro: string;
  challenges: string[];
  capabilities: string[];
  value: string[];
};

type Locale = 'th' | 'zh' | 'en';

const localeChangeEvent = 'engma-locale-change';

function getLocaleSnapshot(): Locale {
  const savedLocale = window.localStorage.getItem('site-locale');
  return savedLocale === 'th' || savedLocale === 'zh' || savedLocale === 'en' ? savedLocale : 'th';
}

function getServerLocaleSnapshot(): Locale {
  return 'th';
}

function subscribeToLocale(listener: () => void) {
  window.addEventListener(localeChangeEvent, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(localeChangeEvent, listener);
    window.removeEventListener('storage', listener);
  };
}

function saveLocale(locale: Locale) {
  window.localStorage.setItem('site-locale', locale);
  window.dispatchEvent(new Event(localeChangeEvent));
}

const translations: Record<Exclude<Locale, 'th'>, Record<string, string>> = {
  en: {
    'เกี่ยวกับเรา': 'About us',
    'บริการ': 'Services',
    'อุตสาหกรรม': 'Industries',
    'จุดแข็ง': 'Why Engma',
    'ขั้นตอน': 'Our process',
    'ติดต่อเรา': 'Contact',
    'ร่วมงานกับเรา': 'Careers',
    'บริการ HR ครบวงจร': 'End-to-end HR services',
    'สำหรับ': 'for ',
    'ธุรกิจจีนในไทย': 'Chinese businesses in Thailand',
    'สรรหาบุคลากร เอาต์ซอร์สไลน์ผลิต งานเงินเดือนและประกันสังคม วีซ่า และที่ปรึกษาการลงทุน': 'Recruitment, production outsourcing, payroll and social security, visas, and investment consulting.',
    'ครบในที่เดียว โดยทีมร่วมทุนจีน–ไทย ที่เข้าใจทั้งกฎหมายและวัฒนธรรมของสองประเทศ': 'All in one place, delivered by a China–Thailand joint-venture team that understands both countries’ laws and cultures.',
    'สำรวจบริการ': 'Explore services',
    'รู้จัก Engma Thailand': 'Discover Engma Thailand',
    'ความเชี่ยวชาญ': 'Expertise',
    'ด้าน': 'combined',
    'เชื่อมกับพลังท้องถิ่นไทย': 'with Thailand’s local strengths',
    'รู้จักสองผู้ถือหุ้น': 'Meet our shareholders',
    'บริหารกระบวนการธุรกิจ': 'Business Process Outsourcing',
    'รับบริหารไลน์การผลิตแทนทั้งหมด ตั้งแต่สรรหา ฝึกอบรม จนถึงบริหารหน้างาน และรับผิดชอบต่อผลผลิต': 'We manage entire production lines—from recruitment and training to on-site operations—and take responsibility for output.',
    'ช่วงเริ่มผลิตขาดคนจำนวนมาก สรรหาเองไม่ทัน': 'Large headcount gaps at launch make in-house recruitment too slow.',
    'วัฒนธรรมจีน–ไทยต่างกัน พนักงานลาออกสูง': 'Differences between Chinese and Thai workplace cultures contribute to high turnover.',
    'กฎหมายแรงงานไทยเข้มงวด ความเสี่ยงสูง': 'Strict Thai labor laws create significant compliance risk.',
    'บริหารทั้งไลน์และรับผิดชอบผลการผลิต': 'Manage the full production line and take accountability for output.',
    'ส่งทีมบริหารสองภาษาจีน–ไทยเข้าวางมาตรฐาน': 'Deploy a bilingual Chinese–Thai management team to establish operating standards.',
    'Engma (Thailand) เป็นนายจ้าง แยกความเสี่ยงด้านแรงงานออกจากลูกค้า': 'Engma (Thailand) acts as the employer, separating employment risks from the client.',
    'ทีมหลักโฟกัส R&D และการขยายตลาด': 'Free core teams to focus on R&D and market expansion.',
    'รองรับกำลังคนที่ขึ้นลงช่วงเร่งการผลิต ส่งมอบได้สม่ำเสมอ': 'Scale staffing up or down during production peaks while maintaining reliable delivery.',
    'คิดค่าบริการตามผลลัพธ์ ต้นทุนคนผูกกับผลผลิต': 'Tie service fees and labor costs to delivered output.',
    'เอาต์ซอร์สตามตำแหน่ง': 'Position-based Outsourcing',
    'ดูแลพนักงานบลูคอลลาร์แทนบริษัท พร้อมบริการด้านการจ้างงานที่หน้างาน': 'We employ and manage blue-collar workers on your behalf, including on-site employment support.',
    'จ้างบลูคอลลาร์เอง โครงสร้างคนใหญ่ ต้นทุนบริหารสูง': 'Directly employing blue-collar workers creates a large organization and high management costs.',
    'ช่องทางสรรหาในไทยกระจัดกระจาย หาคนจำนวนมากยาก': 'Fragmented recruitment channels in Thailand make large-scale hiring difficult.',
    'คำสั่งซื้อขึ้นลงตามฤดูกาล คนว่างงานในช่วงซบ': 'Seasonal demand leaves staff underutilized during downturns.',
    'Engma (Thailand) รับหน้าที่นายจ้าง': 'Engma (Thailand) serves as the employer of record.',
    'ระดมคนผ่านช่องทางจีน–ไทย และดูแลงานบุคคลแทน': 'Mobilize talent through Chinese and Thai networks and manage HR on your behalf.',
    'ทีมมืออาชีพดูแลอุบัติเหตุจากงานและข้อพิพาทแรงงาน ปรับจำนวนคนได้ยืดหยุ่น': 'A professional team handles workplace accidents and labor disputes while staffing levels remain flexible.',
    'โครงสร้างคนกระชับ HR โฟกัสการพัฒนาองค์กรและกลยุทธ์คน': 'Keep the organization lean so HR can focus on organizational development and people strategy.',
    'รอบสรรหาสั้นลง แผนผลิตไม่ติดปัญหาขาดคน': 'Shorten hiring cycles and keep production plans on track.',
    'โอนความเสี่ยงการจ้างงาน เพิ่มความยืดหยุ่น โครงสร้างต้นทุนดีขึ้น': 'Transfer employment risks, improve flexibility, and optimize costs.',
    'บุคลากรเทคนิคมืออาชีพ': 'Professional Technical Staffing',
    'บริการเอาต์ซอร์สบุคลากรสายเทคนิคและวิชาชีพ ผ่านเครือข่ายบุคลากรจีน–ไทย': 'Outsource technical and professional staff through our Chinese–Thai talent network.',
    'ต้องการช่างและวิศวกรมาก แต่คนในไทยมีไม่พอ': 'Demand for technicians and engineers exceeds local supply.',
    'สรรหาตำแหน่งเทคนิคใช้เวลานาน กระทบแผนโครงการ': 'Long technical hiring cycles put project schedules at risk.',
    'ความคาดหวังค่าจ้างของคนเก่งสูงกว่างบ เสี่ยงเสียคนสำคัญ': 'Top candidates’ salary expectations exceed budgets, putting key talent at risk.',
    'ใช้เครือข่ายบุคลากรจีน–ไทยจับคู่ผู้สมัครได้รวดเร็ว': 'Match candidates quickly through our Chinese–Thai talent network.',
    'เทียบค่าจ้างกับตลาด เจรจา และออกแบบแพ็กเกจตามบริบทไทย': 'Benchmark market pay, negotiate, and design packages for the Thai market.',
    'ส่งผู้ประสานงานโครงการเทคนิคสองภาษา เชื่อมทีมข้ามประเทศ': 'Provide bilingual technical project coordinators to connect cross-border teams.',
    'ลดเวลาหาคนตำแหน่งเทคนิคจากหลายเดือนเหลือหลักสัปดาห์': 'Reduce technical hiring from months to weeks.',
    'ไม่ต้องจ้างช่างระดับสูงจำนวนมากเอง ลดต้นทุนและความเสี่ยง': 'Avoid building a large in-house senior technical team, reducing cost and risk.',
    'คนเก่งบรรจุเป็นพนักงานได้ก่อน ลดต้นทุนการลองผิดลองถูก': 'Convert top performers to permanent employees first, reducing trial-and-error hiring costs.',
    'บริหารงานบุคคลครบวงจร': 'End-to-end HR Outsourcing',
    'รับดูแลงานบุคคลแทน ทั้งคำนวณเงินเดือน ยื่นและจ่ายประกันสังคม และงานบุคคลที่ต้องถูกต้องตามกฎหมายไทย': 'We manage HR operations, including payroll, social security filings and payments, and other work requiring compliance with Thai law.',
    'ไม่คุ้นกฎหมายแรงงานไทย ไม่ชัดเรื่องคำนวณเงินเดือน ประกันสังคม และภาษี': 'Unfamiliarity with Thai labor law makes payroll, social security, and tax calculations uncertain.',
    'ความพึงพอใจพนักงานต่ำ ความเสี่ยงด้านการจ้างงานสูง': 'Low employee satisfaction increases employment risk.',
    'ไม่มีประสบการณ์รับตรวจแรงงานและประกันสังคม ถูกปรับโดยไม่ทันตั้งตัว': 'Limited experience with labor and social security inspections can lead to unexpected penalties.',
    'ดูแลเงินเดือน ประกันสังคม และภาษีครบทุกขั้นตอนตามกฎหมาย': 'Manage every payroll, social security, and tax step in compliance with the law.',
    'จัดทำสัญญาและข้อบังคับตามกฎหมายไทย': 'Prepare employment contracts and policies that comply with Thai law.',
    'วางขั้นตอนคำนวณและอนุมัติค่าล่วงเวลา วันลา และค่าชดเชย': 'Set clear processes for calculating and approving overtime, leave, and severance.',
    'งานยื่นเงินเดือนและประกันสังคมไม่ผิดพลาด': 'Accurate payroll and social security submissions.',
    'สัญญาและระเบียบถูกกฎหมาย ข้อร้องเรียนและการลาออกลดลง': 'Compliant contracts and policies help reduce complaints and turnover.',
    'HR หลุดจากงานเอกสาร รับตรวจแรงงานได้อย่างมั่นใจ': 'Free HR from paperwork and face labor inspections with confidence.',
    'วีซ่าและใบอนุญาตทำงาน': 'Visa and Work Permit Services',
    'ยื่นขอโควตาวีซ่าทำงานและดูแลครบทุกขั้นตอน รวมถึงวีซ่าผู้ติดตามและการศึกษาของบุตร': 'We manage every step of work-visa quota applications, including dependent visas and education planning for children.',
    'ไม่เข้าใจนโยบายวีซ่าไทย ขั้นตอนขอโควตาซับซ้อน เอกสารเปลี่ยนบ่อย': 'Unfamiliar Thai visa policies, complex quota procedures, and frequently changing document requirements.',
    'วีซ่าล่าช้าและเอกสารยุ่งยาก กระทบโครงการและธุรกิจ': 'Visa delays and complex paperwork disrupt projects and business.',
    'ไม่มีแผนสำหรับครอบครัวผู้ติดตามและการเรียนของบุตร': 'No clear plan for dependents or children’s education.',
    'วางกลยุทธ์และรายการเอกสารตามคุณสมบัติบริษัทและตำแหน่ง': 'Develop an application strategy and document checklist for each company and role.',
    'ดำเนินการโควตาวีซ่าทำงาน ต่ออายุ เปลี่ยนประเภท และขยายเวลาแทน': 'Handle work-visa quotas, renewals, status changes, and extensions.',
    'วางแผนวีซ่าผู้ติดตามและการศึกษาของบุตร': 'Plan dependent visas and children’s education.',
    'ผู้บริหารจากจีนเข้าทำงานตรงเวลามากขึ้น ถูกปฏิเสธน้อยลง': 'Help Chinese executives start work on time and reduce application rejections.',
    'ไม่ต้องมีเจ้าหน้าที่วีซ่าประจำ ต้นทุนบริหารลดลง': 'Reduce administration costs without maintaining an in-house visa specialist.',
    'ครอบครัวลงหลักปักฐานได้ไม่กังวล ผู้บริหารอยู่ครบวาระ': 'Give families peace of mind and help executives complete their assignments.',
    'ที่ปรึกษาการลงทุนและองค์กร': 'Investment and Organization Consulting',
    'ที่ปรึกษาจุดเดียว ตั้งแต่จดทะเบียนบริษัท วีซ่า วางระบบงานบุคคล การบริหารการจ้างงาน จนถึงการกำกับความเสี่ยงตามกฎหมายไทย': 'A single advisory partner for company registration, visas, HR systems, employment management, and Thai legal risk controls.',
    'ขาดภาพรวมเรื่องจดทะเบียน โครงสร้างหุ้น และสิทธิประโยชน์ทางภาษี': 'Limited visibility into company registration, shareholding structures, and tax incentives.',
    'ช่วงเริ่มต้นต้องประสานสำนักงานกฎหมาย บัญชี และหน่วยงานรัฐพร้อมกัน': 'At launch, legal firms, accountants, and government agencies all need coordination.',
    'วิธีคิดจีน–ไทยต่างกันมาก ปรับตัวได้ยาก': 'Differences in Chinese and Thai business practices make adaptation difficult.',
    'ที่ปรึกษาจุดเดียวสำหรับธุรกิจจีนที่เข้ามาไทย รวบรวมทรัพยากรทุกฝ่าย': 'One-stop consulting for Chinese businesses entering Thailand, coordinating all required resources.',
    'ช่วยออกแบบระบบค่าตอบแทน ผลงาน และระดับตำแหน่งแบบไทย': 'Design locally appropriate compensation, performance, and job-level systems.',
    'ชี้จุดเสี่ยงทุกสถานการณ์ ให้คำปรึกษาด้านนโยบายและช่วยลงมือจริง': 'Identify risks, advise on policy, and provide hands-on support.',
    'ตั้งต้นธุรกิจได้เร็วขึ้น วางโครงสร้างหุ้นและภาษีไว้ล่วงหน้า': 'Launch faster with shareholding and tax structures planned in advance.',
    'ระบบงานบุคคลไทยเชื่อมกับการบริหารแบบจีนได้ราบรื่น': 'Align Thai HR operations smoothly with Chinese management practices.',
    'ได้สิทธิประโยชน์ BOI ราบรื่น บริหารความเสี่ยงได้จริง': 'Navigate BOI incentives smoothly and manage risks in practice.',
    'สรรหาแบบโครงการ': 'Project-based Recruitment',
    'สรรหาบุคลากรจำนวนมาก พร้อมบริการเฮดฮันต์ผู้บริหารระดับกลาง–สูงและตำแหน่งเทคนิคหลัก ตามความต้องการแต่ละช่วงของธุรกิจ': 'Volume recruitment plus executive search for mid-to-senior leaders and key technical roles, aligned with each stage of business growth.',
    'ไม่มีกระบวนการมาตรฐาน เกณฑ์คัดเลือกจีน–ไทยไม่ตรงกัน': 'Without a standard process, Chinese and Thai teams use inconsistent selection criteria.',
    'บริษัทใหม่ในไทยยังไม่มีแบรนด์นายจ้าง ผู้สมัครตอบรับน้อย': 'New businesses in Thailand lack employer recognition, limiting candidate acceptance.',
    'ใช้ช่องทางจีน–ไทยรองรับการส่งมอบจำนวนมาก': 'Use Chinese and Thai channels to deliver high-volume hiring.',
    'วางกระบวนการสรรหา Job Profile และระบบประเมินเดียวกันทั้งสองฝั่ง': 'Align recruitment processes, job profiles, and assessment systems across both markets.',
    'ใช้แบรนด์นายจ้างท้องถิ่นและเครือข่ายภาครัฐ–ธุรกิจเสริมความน่าสนใจ': 'Strengthen employer appeal through local branding and government and business networks.',
    'ปิดตำแหน่งจำนวนมากได้เร็ว เติมกำลังคนทันเวลา': 'Fill large numbers of roles quickly and staff operations on schedule.',
    'หาคนตำแหน่งสำคัญได้แม่นยำ สร้างทีมบริหารและทีมเทคนิคได้เร็วขึ้น': 'Find key talent accurately and build management and technical teams faster.',
    'แบรนด์นายจ้างในไทยแข็งแรงขึ้น ช่องทางสรรหาระยะยาวคล่องตัว': 'Build a stronger employer brand and more effective long-term hiring channels.',
    'อาชีวศึกษาและหลักสูตรร่วม': 'Vocational Training and School Partnerships',
    'ร่วมกับสถานศึกษาไทยฝึกทักษะเฉพาะทาง เตรียมคนที่ตรงมาตรฐานไลน์ผลิตไว้ล่วงหน้า และส่งต่อให้บริษัทได้ก่อน': 'Partner with Thai schools to train specialized skills, prepare production-ready talent, and connect graduates with employers early.',
    'ทักษะผู้จบการศึกษาไม่ตรงมาตรฐานไลน์ผลิต': 'Graduates’ skills do not meet production-line standards.',
    'ตั้งศูนย์ฝึกเองลงทุนสูง ใช้เวลานาน และขอรับรองในไทยยาก': 'Building an in-house training center is costly, time-consuming, and difficult to certify in Thailand.',
    'กำลังคนทักษะไม่สม่ำเสมอ': 'The supply of skilled workers is inconsistent.',
    'ร่วมสถานศึกษาไทย ประสานการอนุมัติ เปิดห้องเรียนเฉพาะที่ฝังมาตรฐานไลน์ผลิต': 'Coordinate approvals with Thai schools and create specialized classes based on production-line standards.',
    'ทำข้อตกลงส่งตัวกับสถานศึกษา ล็อกกำลังคนตั้งแต่ระหว่างเรียน': 'Agree on graduate placement with schools and secure talent while students are still studying.',
    'จัดแนะแนวในสถานศึกษาและพาเยี่ยมชมโรงงาน ดึงดูดคนเพิ่ม': 'Promote career paths at schools and host factory visits to attract more candidates.',
    'มีแหล่งกำลังคนทักษะที่มั่นคง โดยไม่ต้องลงทุนศูนย์ฝึกเอง': 'Build a reliable skilled-talent pipeline without investing in a training center.',
    'ช่วงพีก ระบบส่งตัวก่อนช่วยให้ได้คนต่อเนื่อง': 'Pre-arranged placements maintain staffing during peak periods.',
    'แบรนด์นายจ้างและความร่วมมือกับสถานศึกษาแน่นแฟ้นขึ้น': 'Strengthen employer reputation and school partnerships.',
    'ทั้งหมด': 'All services',
    '8 บริการใน 3 กลุ่ม ใช้แยกหรือผสมกันได้ ครอบคลุมทั้งห่วงโซ่การจ้างงานของธุรกิจ': 'Eight services across three groups can be used separately or together to cover the full employment lifecycle.',
    'Outsourcing': 'Outsourcing',
    'ส่งงานที่ไม่ใช่ธุรกิจหลักให้ Engma (Thailand) ดูแล หรือให้เราดูแลงานบุคคลและความเสี่ยงของตำแหน่งงาน เพื่อปรับโครงสร้างกำลังคนและต้นทุน — 4 บริการใช้แยกหรือผสมกันได้ ครอบคลุมทั้งห่วงโซ่การจ้างงาน': 'Let Engma (Thailand) manage non-core operations or take on HR and employment risks to optimize workforce structure and costs. Four services can be combined or used individually across the employment lifecycle.',
    'Business Services': 'Business Services',
    'งานสนับสนุนสำหรับธุรกิจจีนที่ตั้งฐานในไทย ปลดล็อกขั้นตอนกฎหมายและเอกสารช่วงตั้งโรงงาน — วีซ่าคู่กับที่ปรึกษา ครอบคลุมก่อน ระหว่าง และหลังเข้ามาทำธุรกิจในไทย': 'Business support for Chinese companies establishing a base in Thailand. Simplify legal and documentation requirements when setting up a factory, with visa and consulting services covering before, during, and after market entry.',
    'Talent Supply Chain': 'Talent Supply Chain',
    'ช่องทางจัดหาบุคลากรท้องถิ่นในไทย ตั้งแต่แรงงานจำนวนมากถึงผู้บริหารระดับสูง — จัดหาจำนวนมากควบคู่การสร้างคนระยะยาว รองรับการเร่งกำลังผลิตและแผนกำลังคน': 'Local talent sourcing in Thailand, from large frontline workforces to senior executives. Combine volume hiring with long-term talent development to support growth and workforce planning.',
    'Engma Group': 'Engma Group',
    'ถ่ายทอดความเชี่ยวชาญด้าน HR และประสบการณ์บริหารโครงการ': 'HR expertise and project-management experience.',
    'Thai Biz Panorama': 'Thai Biz Panorama',
    'ทรัพยากรอุตสาหกรรมท้องถิ่น และความสัมพันธ์ภาครัฐ–ธุรกิจไทย–จีน': 'Local industry resources and Thai–Chinese government and business connections.',
    'ทีมส่งมอบในไทย': 'Thailand Delivery Team',
    'ทีมท้องถิ่นที่ลงมือดูแลงานจริงในพื้นที่': 'Local teams providing hands-on service delivery.',
    'เคารพวัฒนธรรม': 'Cultural Respect',
    'เคารพและสร้างสมดุลความแตกต่างทางวัฒนธรรมจีน–ไทย': 'Respect and balance differences between Chinese and Thai cultures.',
    'ผสานพลังภูมิปัญญาจีน–ไทย ด้วยบริการ HR ที่เชื่อถือได้ เคียงข้างทุกธุรกิจในการปักหลัก เติบโต และก้าวสู่ความสำเร็จในประเทศไทยอย่างมั่นใจและไร้กังวล': 'We combine Chinese and Thai expertise with reliable HR services, standing beside every business as it settles in, grows, and succeeds in Thailand with confidence and peace of mind.',
    'ความเป็นมืออาชีพ': 'Professionalism',
    'ร่วมกันเติบโตอย่างยั่งยืน': 'Mutual and sustainable growth',
    'เคารพความต่างทางวัฒนธรรม': 'Respect for cultural differences',
    'ท่าเรือและเครือข่ายธุรกิจของ Namyong Group': 'Namyong Group port and business network',
    'ผู้ดำเนินงานเชิงลึกด้านความสัมพันธ์ภาครัฐ–ธุรกิจไทย–จีน องค์กรสื่อสารครบวงจรในเครือ Namyong Group ที่เน้นงานสื่อ ประชาสัมพันธ์ และกิจกรรมวัฒนธรรม–การศึกษา': 'A specialist in Thai–Chinese government and business relations, and a full-service communications organization within Namyong Group, focusing on media, public relations, and cultural and educational programs.',
    'ผู้จัดทำนิตยสารเศรษฐกิจการค้ารายเดือนสองภาษาไทย–จีน 《东盟博览》': 'Publisher of the bilingual Thai–Chinese monthly trade magazine 《东盟博览》.',
    'ประสานงานกับหน่วยงานภาครัฐได้ เป็นสะพานเชื่อมสู่ประเทศไทย': 'Coordinates with government agencies and serves as a bridge to Thailand.',
    'เชื่อมต่อหอการค้า สมาคม และทรัพยากรภาคอุตสาหกรรม': 'Connects businesses with chambers of commerce, associations, and industry resources.',
    'ก่อตั้ง': 'Founded',
    'ท่าเรือ RoRo ในเอเชีย': 'RoRo port in Asia',
    'คันส่งออกต่อปี': 'vehicles exported annually',
    'อุตสาหกรรมที่ Engma ให้บริการ': 'Industries served by Engma',
    'ผู้ให้บริการด้านทรัพยากรบุคคลชั้นนำของจีน ครอบคลุมการให้บริการแก่ภาคอุตสาหกรรมการผลิต ภาคบริการ ธุรกิจอินเทอร์เน็ต เทคโนโลยีสารสนเทศ (IT) ธุรกิจการเงิน และรัฐวิสาหกิจ': 'A leading Chinese HR services provider serving manufacturing, services, internet businesses, information technology (IT), finance, and state-owned enterprises.',
    'เป็นบริษัทจีนแห่งแรกที่ได้รับสถานะสมาชิกองค์กรระดับโลกของ World Employment Confederation (WEC)': 'The first Chinese company to become a global corporate member of the World Employment Confederation (WEC).',
    'ได้รับการจัดอันดับให้อยู่ใน TOP 10 แบรนด์ผู้ให้บริการด้านทรัพยากรบุคคลชั้นนำของจีนอย่างต่อเนื่องหลายปี': 'Ranked among China’s Top 10 leading HR service brands for many consecutive years.',
    'มีลูกค้าองค์กรกว่า 5,700 แห่ง': 'Serving more than 5,700 corporate clients.',
    'เมืองในจีน': 'cities in China',
    'ลูกค้าองค์กร': 'enterprise clients',
    'ENGMA GROUP AT A GLANCE': 'ENGMA GROUP AT A GLANCE',
    'ความเชื่อมั่น': 'Trust',
    'ที่วัดผลได้': 'you can measure',
    'ข้อมูล ณ มกราคม 2026': 'Data as of January 2026',
    'ทีมบริหารมืออาชีพ': 'professional managers',
    'บุคลากรที่ฝึกอบรมและจัดหาต่อปี': 'people trained and placed annually',
    'คนที่ฝึกอบรมและจัดหางานสะสม': 'cumulative training and job placements',
    'พนักงานที่ส่งตัวไปประจำ': 'employees assigned to client sites',
    'รางวัลระดับประเทศ': 'national awards',
    'แบรนด์บริการ HR จีน ปี 2026': 'Chinese HR service brands, 2026',
    'รายได้กลุ่มต่อปี (หยวน)': 'annual group revenue (CNY)',
    'ภาษีที่กลุ่มจ่ายต่อปี (หยวน)': 'annual group tax paid (CNY)',
    'กรุงเทพมหานคร ศูนย์กลางธุรกิจของประเทศไทย': 'Bangkok, Thailand’s business hub',
    '5 CHALLENGES IN THAILAND': '5 CHALLENGES IN THAILAND',
    '5 โจทย์ยาก': 'Five key challenges',
    'ของธุรกิจจีนในไทย': 'for Chinese businesses in Thailand',
    'ตั้งต้นธุรกิจในไทยยาก': 'Starting a business in Thailand is difficult',
    'ไม่คุ้นนโยบาย กฎหมาย และระบบวีซ่าของไทย ช่วงเริ่มต้นจึงติดขั้นตอนเอกสารมาก': 'Unfamiliarity with Thai policies, laws, and visa systems creates paperwork bottlenecks at launch.',
    'สรรหาคนยาก': 'Hiring is difficult',
    'ช่องทางจำกัด ต้องการคนจำนวนมากในเวลาสั้น ขณะที่แรงงานทักษะมีไม่พอ': 'Limited channels and urgent high-volume needs collide with a shortage of skilled workers.',
    'บริหารไลน์ผลิตยาก': 'Production-line management is challenging',
    'งานที่ไม่ใช่ธุรกิจหลักกินเวลา ขาดประสบการณ์จ้างงานในไทย ไลน์ผลิตไม่เสถียร': 'Non-core tasks consume time, local employment experience is limited, and production lines become unstable.',
    'คุมความเสี่ยงด้านกฎหมายยาก': 'Legal risk is difficult to manage',
    'ไม่คุ้นกฎหมายแรงงานและแนวปฏิบัติระหว่างนายจ้าง–ลูกจ้างไทย จึงมีความเสี่ยงแฝง': 'Unfamiliarity with Thai labor law and employer–employee practices creates hidden risks.',
    'ผสานวัฒนธรรมยาก': 'Bridging cultures is difficult',
    'ระบบงาน ตรรกะธุรกิจ และวัฒนธรรมต่างกัน รูปแบบบริหารแบบจีนใช้ไม่ได้ผลเสมอไป': 'Different work systems, business logic, and cultures mean Chinese management approaches may not always work.',
    '02 / WHAT WE DO': '02 / WHAT WE DO',
    '3 กลุ่มบริการ': 'Three service groups',
    'แก้โจทย์ธุรกิจครบวงจร': 'for end-to-end business solutions',
    'ตั้งแต่การสรรหาและจ้างงาน ไปจนถึงบริหารไลน์ผลิต วีซ่า ที่ปรึกษา และการสร้างกำลังคนระยะยาว': 'From recruitment and employment to production-line management, visas, consulting, and long-term workforce development.',
    'กลุ่มบริการ': 'Service categories',
    'SERVICE': 'SERVICE',
    'โจทย์ธุรกิจ': 'Business challenges',
    'สิ่งที่เราทำ': 'What we do',
    'คุณค่าที่ได้รับ': 'Your benefits',
    'FOCUS SECTORS': 'FOCUS SECTORS',
    '5 อุตสาหกรรม': 'Five industries',
    'ที่เราโฟกัส': 'we focus on',
    'อุตสาหกรรมที่บริษัทจีนเข้ามาลงทุนในไทยมากที่สุด พร้อมบริการหลักที่ตอบโจทย์แต่ละกลุ่ม': 'The sectors attracting the most Chinese investment in Thailand, with services tailored to each.',
    'บริการหลัก': 'Key services',
    'ยานยนต์พลังงานใหม่และชิ้นส่วนยานยนต์': 'New energy vehicles and auto parts',
    'บริษัทจีนเร่งตั้งโรงงานและขยายกำลังผลิตในไทย ต้องการคนมาก และต้องส่งมอบอย่างถูกกฎหมาย': 'Chinese companies are rapidly setting up factories and expanding production in Thailand, creating major hiring needs and compliance demands.',
    'อิเล็กทรอนิกส์อัจฉริยะและเซมิคอนดักเตอร์': 'Smart electronics and semiconductors',
    'ฐานการผลิตย้ายมาไทย ความต้องการสรรหาจำนวนมากและบุคลากรเทคนิคสูงขึ้น': 'Manufacturing is shifting to Thailand, increasing demand for volume hiring and technical talent.',
    'เศรษฐกิจดิจิทัล': 'Digital economy',
    'บริษัทอินเทอร์เน็ตและ AI เร่งขยายฐานในไทย บุคลากรเทคนิคระดับสูงขาดแคลน': 'Internet and AI companies are expanding rapidly in Thailand, where senior technical talent is scarce.',
    'โลจิสติกส์ คลังสินค้า และอีคอมเมิร์ซข้ามพรมแดน': 'Logistics, warehousing, and cross-border e-commerce',
    'การขนส่งข้ามแดนเติบโต ช่วงพีกและช่วงซบต่างกันมาก ต้องการการจ้างงานที่ยืดหยุ่น': 'Cross-border trade is growing, with sharp demand swings that require flexible staffing.',
    'อาหาร เกษตร และเศรษฐกิจชีวภาพ': 'Food, agriculture, and bioeconomy',
    'บริษัทจีนลงทุนตั้งโรงงานในไทยต่อเนื่อง ต้องการเอาต์ซอร์สไลน์ผลิตและบริหารให้ถูกกฎหมาย': 'Chinese companies continue investing in Thai factories and need compliant production outsourcing and management.',
    'ยานยนต์และชิ้นส่วน': 'Automotive and parts',
    'ขนส่งและโลจิสติกส์': 'Transport and logistics',
    'เครื่องจักรกลหนัก': 'Heavy machinery',
    'การสื่อสาร': 'Communications',
    'การแพทย์และสุขภาพ': 'Healthcare and medical',
    'อิเล็กทรอนิกส์และเซมิคอนดักเตอร์': 'Electronics and semiconductors',
    'พลังงาน': 'Energy',
    'IT และอินเทอร์เน็ต': 'IT and internet',
    'อุปกรณ์การผลิต': 'Manufacturing equipment',
    'เคมีภัณฑ์': 'Chemicals',
    'สิ่งแวดล้อม': 'Environment',
    'เกษตรอัจฉริยะ': 'Smart agriculture',
    'ธนาคารและการเงิน': 'Banking and finance',
    'ค้าปลีก': 'Retail',
    'สินค้าอุปโภคบริโภค': 'Consumer goods',
    '03 / WHY US': '03 / WHY US',
    'ความได้เปรียบ': 'The advantage',
    'จากผู้ถือหุ้นสองประเทศ': 'of shareholders in two countries',
    'ประสบการณ์ระดับกลุ่มบริษัทจากจีน ผสานเครือข่ายท้องถิ่นของไทย ให้ทุกการขยายธุรกิจเดินหน้าได้เร็วและปลอดภัยกว่า': 'Chinese group-level experience combined with Thai local networks helps businesses expand faster and more securely.',
    'เมนูหลัก': 'Main navigation',
    'เลือกภาษา': 'Choose language',
    'ภาษา': 'Language',
    'เปิดเมนู': 'Open menu',
    'ENGMA THAILAND · PEOPLE / BUSINESS / BEYOND': 'ENGMA THAILAND · PEOPLE / BUSINESS / BEYOND',
    'ทิวทัศน์กรุงเทพมหานครยามเย็น': 'Bangkok skyline at dusk',
    'สถิติสำคัญ': 'Key figures',
    'ปี': 'years',
    'แสนคน+': 'people',
    'สาขา': 'offices',
    'ล้านคน+': 'million+',
    'นับตั้งแต่ก่อตั้ง ENGMA Group': 'since ENGMA Group was founded',
    'พนักงานที่ปฏิบัติงานประจำต่างประเทศทั่วโลก': 'employees on overseas assignments worldwide',
    'สาขาทั่วโลก': 'offices worldwide',
    'ผู้ผ่านการฝึกอบรมและได้รับการจัดหางานสะสม': 'people trained and placed in total',
    'เลื่อนไปส่วนถัดไป': 'Scroll to the next section',
    'SCROLL TO EXPLORE': 'SCROLL TO EXPLORE',
    '01 / ABOUT ENGMA THAILAND': '01 / ABOUT ENGMA THAILAND',
    'Engma (Thailand) เป็นบริษัทร่วมทุนระหว่าง Engma Group และ Thai Biz Panorama ผู้ให้บริการ HR สำหรับธุรกิจจีนที่ขยายสู่ต่างประเทศโดยเฉพาะ มีรากฐานที่หลอมรวมวัฒนธรรมจีนและไทยไว้ด้วยกัน': 'Engma (Thailand) is a joint venture between Engma Group and Thai Biz Panorama. We specialize in HR services for Chinese businesses expanding overseas, bringing Chinese and Thai cultures together.',
    'ระบบสนับสนุนสี่ด้าน': 'Four pillars of support',
    'OUR MISSION': 'OUR MISSION',
    'OUR VALUES': 'OUR VALUES',
    'THAI SHAREHOLDER': 'THAI SHAREHOLDER',
    'CHINESE SHAREHOLDER': 'CHINESE SHAREHOLDER',
    'ข้อมูลสำคัญของกลุ่ม Engma': 'Engma Group key figures',
    'สำนักงานและทีมปฏิบัติการของ Engma': 'Engma office and operations team',
    'อุตสาหกรรมที่ให้บริการ': 'Industries served',
    'จุดแข็งจากฝั่งไทย': 'Strengths from Thailand',
    'Thai Biz Panorama · Namyong Group': 'Thai Biz Panorama · Namyong Group',
    'Government Access': 'Government Access',
    'เชื่อมภาครัฐ–ธุรกิจโดยตรง': 'Direct government and business connections',
    'เปิดช่องทางประสานภาครัฐ ตีความนโยบาย และสื่อสารกับหน่วยงานกำกับได้ในจุดเดียว': 'Coordinate with government, interpret policy, and communicate with regulators through one point of contact.',
    'Risk Advisory': 'Risk Advisory',
    'มองความเสี่ยงก่อนเกิด': 'Anticipate risks',
    'ระบุความเสี่ยงด้านการจ้างงานล่วงหน้า เลี่ยงปัญหาการบริหารที่ไม่เข้ากับบริบทไทย': 'Identify employment risks early and avoid management approaches that do not fit the Thai context.',
    'Industry Gateway': 'Industry Gateway',
    'เชื่อมอุตสาหกรรมและคนโดยตรง': 'Direct industry and talent connections',
    'ผ่าน Namyong เชื่อมผู้ผลิตรถยนต์โดยตรง ผ่าน Thai Biz Panorama เข้าถึงบุคลากรท้องถิ่น': 'Connect directly with automotive manufacturers through Namyong and access local talent through Thai Biz Panorama.',
    'จุดแข็งจากฝั่งจีน': 'Strengths from China',
    'China Insight': 'China Insight',
    'เข้าใจธุรกิจจีนโดยไม่ต้องแปล': 'Understand Chinese business without translation',
    'สั่งสมประสบการณ์บริการภาคอุตสาหกรรมกว่า 20 ปี เข้าใจความต้องการของบริษัทจีนได้ทันที': 'More than 20 years of industrial service experience means we understand Chinese companies’ needs from the start.',
    'Proven Delivery': 'Proven Delivery',
    'ระบบส่งมอบที่พิสูจน์แล้ว': 'A proven delivery system',
    'กระบวนการมาตรฐานที่ผ่านโครงการจริงจำนวนมาก และปรับตามกฎหมายไทยแล้ว': 'Standardized processes proven across real projects and adapted to Thai law.',
    'Talent Platform': 'Talent Platform',
    'ฐานกำลังที่แข็งแรง': 'A strong talent base',
    'ฐานพนักงานส่งตัว 200,000 คน เสริมด้วยแพลตฟอร์มดิจิทัลของกลุ่ม': 'A pool of 200,000 assigned workers, supported by the group’s digital platform.',
    'โรงงานสมัยใหม่ในประเทศไทย': 'Modern factory in Thailand',
    'TALENT INFRASTRUCTURE · รวมจีน–ไทย': 'TALENT INFRASTRUCTURE · China–Thailand network',
    'ทรัพยากรจีน–ไทย': 'Chinese–Thai talent resources',
    'พร้อมส่งมอบอย่างเสถียร': 'ready for reliable delivery',
    'สถานศึกษาพันธมิตร': 'partner schools',
    'พันธมิตรจัดหาทรัพยากร': 'talent-sourcing partners',
    'ฐานส่งมอบทรัพยากรเฉพาะทาง': 'specialized delivery bases',
    'ข้อมูลพนักงานและเครือข่ายสรรหาตรง': 'worker profiles and direct recruitment network',
    'ทิวทัศน์กรุงเทพมหานครและพระพุทธรูปในเมือง': 'Bangkok cityscape and a Buddha statue',
    'LOCAL NETWORK': 'LOCAL NETWORK',
    'ทรัพยากรท้องถิ่น': 'Local resources',
    'เชื่อมต่อได้รวดเร็ว': 'connected quickly',
    'อาศัยทรัพยากรที่ Thai Biz Panorama และ Namyong Group สั่งสมในไทย ช่วยให้ธุรกิจเข้าใจสภาพแวดล้อมอุตสาหกรรมไทย และเชื่อมต่อนิคมอุตสาหกรรม บริษัท บุคลากร และหน่วยงานบริการที่เกี่ยวข้องตามความต้องการจริง ลดเวลาและต้นทุนในการเริ่มหาทรัพยากรจากศูนย์': 'Drawing on resources built in Thailand by Thai Biz Panorama and Namyong Group, we help businesses understand the local industry and connect with industrial estates, companies, talent, and service providers. This reduces the time and cost of building a network from scratch.',
    'กลุ่มธุรกิจหลากหลายของไทย ก่อตั้งปี 1974 ครอบคลุมขนส่งทางเรือและโลจิสติกส์ การค้า สื่อ การแพทย์ และพลังงาน เป็นเจ้าของท่าเรือ RoRo สำหรับรถยนต์โดยเฉพาะ อันดับ 4 ของโลก อันดับ 2 ของเอเชีย และแห่งเดียวในไทย เป็นศูนย์กลางสำคัญของการส่งออกและความร่วมมือเศรษฐกิจจีน–ไทย': 'A diversified Thai business group founded in 1974, spanning maritime transport and logistics, trade, media, healthcare, and energy. It operates Thailand’s only dedicated automotive RoRo port, ranked fourth worldwide and second in Asia, supporting exports and China–Thailand economic cooperation.',
    '52 ปี': '52 years',
    'ประสบการณ์': 'of experience',
    'กลุ่มธุรกิจหลัก': 'core business groups',
    'รถยนต์ส่งออกต่อปี': 'vehicles exported annually',
    'ทีมงานร่วมมือกันในโรงงาน': 'Team collaborating in a factory',
    'EXPERIENCED TEAM': 'EXPERIENCED TEAM',
    'ทีมงานมากประสบการณ์': 'An experienced team',
    'ลงมือได้จริง': 'that delivers',
    '10–15 ปี': '10–15 years',
    'ทีมบริหารโครงการ': 'Project management team',
    'ประสบการณ์บริหารโครงการเอาต์ซอร์สขนาดใหญ่': 'Experience managing large-scale outsourcing projects.',
    '10–20 ปี': '10–20 years',
    'ทีมที่ปรึกษาผู้เชี่ยวชาญ': 'Expert consulting team',
    'ประสบการณ์บริหารในบริษัท Fortune Global 500 และบริษัทบริการขนาดใหญ่': 'Management experience at Fortune Global 500 companies and major service providers.',
    '100+ คน': '100+ people',
    'ทีมบริการลูกค้า': 'Customer service team',
    'แพลตฟอร์มบริการและคอลเซ็นเตอร์ ดูแลงานบุคคลและงานสนับสนุนครบวงจร': 'A service platform and contact center for end-to-end HR and business support.',
    '1,000+ โครงการ': '1,000+ projects',
    'ทีมวางแผนโครงการ': 'Project planning team',
    'มาจากบริษัท Fortune Global 500 เข้าใจทั้งภาคการผลิตดั้งเดิมและภาคบริการสมัยใหม่': 'Professionals from Fortune Global 500 companies, experienced in both traditional manufacturing and modern services.',
    'CLIENT PORTFOLIO': 'CLIENT PORTFOLIO',
    'บริษัทจดทะเบียน': 'listed companies',
    'ธุรกิจรูปแบบใหม่': 'new-economy businesses',
    'รัฐวิสาหกิจจีน': 'Chinese state-owned enterprises',
    'อื่น ๆ': 'other',
    'การบริหารความเสี่ยงและการปฏิบัติตามกฎหมาย': 'Risk management and legal compliance',
    'CROSS-BORDER COMPLIANCE': 'CROSS-BORDER COMPLIANCE',
    'บริหารความเสี่ยงข้ามพรมแดน': 'Cross-border risk management',
    'ถูกต้องตามกฎหมายสองประเทศ': 'in compliance with both countries’ laws',
    'ผสานความเชี่ยวชาญด้านการบริหารทรัพยากรบุคคลและการควบคุมความเสี่ยงของ Engma กับกฎหมายและประสบการณ์ปฏิบัติงานในไทย ช่วยธุรกิจจีนเชื่อมข้อกำหนดของทั้งสองประเทศ ระบุ ป้องกัน และบริหารความเสี่ยงได้ครบ ตั้งแต่สำนักงานใหญ่ในจีนถึงหน่วยงานในไทย': 'We combine Engma’s HR and risk-control expertise with Thai law and local operating experience. Chinese businesses can align requirements across both countries and identify, prevent, and manage risks from headquarters in China to teams in Thailand.',
    'ผลงานของทีมกฎหมายและควบคุมความเสี่ยง Engma': 'Publications by Engma’s legal and risk-control team',
    'BOOK': 'BOOK',
    'การบริหารแรงงานสัมพันธ์ — หลักการพิจารณาคดีและคดีตัวอย่าง': 'Labor Relations Management — Judicial Rules and Case Studies',
    'การบริหารทรัพยากรบุคคล — รวมกฎหมายและข้อบังคับล่าสุด': 'Human Resource Management — A Compilation of Current Laws and Regulations',
    'THE ENGMA DIFFERENCE': 'THE ENGMA DIFFERENCE',
    'มากกว่าการส่งคน': 'More than supplying people',
    'คือการส่งมอบผลลัพธ์': 'we deliver results',
    'หนึ่งทีมดูแลตั้งแต่กฎหมาย การสรรหา ไปจนถึงการบริหารหน้างาน': 'One team covers legal compliance, recruitment, and on-site operations.',
    'เปรียบเทียบผู้ให้บริการ': 'Service provider comparison',
    'มิติเปรียบเทียบ': 'Comparison',
    'บริษัทจัดหางานไทย': 'Thai recruitment agencies',
    'บริษัท HR จากยุโรปและอเมริกา': 'European and American HR firms',
    'รูปแบบบริการ': 'Service model',
    'เอาต์ซอร์ส + บริการธุรกิจ + ที่ปรึกษา ครบในจุดเดียว': 'Outsourcing, business services, and consulting in one place',
    'ส่งแรงงานบลูคอลลาร์ระดับพื้นฐาน': 'Supply of general blue-collar workers',
    'สรรหาและเฮดฮันต์ไวต์คอลลาร์ระดับสูง': 'Recruitment and executive search for senior white-collar roles',
    'การกำกับความเสี่ยง': 'Risk management',
    'ทีมกฎหมายจีน–ไทยดูแลครบทุกขั้นตอน': 'Chinese–Thai legal team oversees every step',
    'ดูแลกฎหมายแรงงานพื้นฐาน ไม่รองรับความเสี่ยงธุรกิจข้ามประเทศ': 'Basic labor-law support; no cross-border business-risk coverage',
    'ดูแลเฉพาะขั้นตอนสรรหา ไม่รับผิดชอบการจ้างงานในไทย': 'Recruitment only; no responsibility for employment in Thailand',
    'การทำงานจีน–ไทย': 'China–Thailand operations',
    'ทีมร่วมทุนจีน–ไทย ทรัพยากรสองฝั่งทำงานร่วมกันไร้รอยต่อ': 'A China–Thailand joint-venture team connects resources on both sides',
    'ทีมท้องถิ่นล้วน ไม่มีทรัพยากรจีนและประสบการณ์ธุรกิจข้ามประเทศ': 'Local team only, without Chinese resources or cross-border experience',
    'สำนักงานใหญ่ระดับโลก แต่ลงพื้นที่ไทยได้จำกัด': 'Global headquarters, but limited local presence in Thailand',
    'ทรัพยากรอุตสาหกรรม': 'Industry resources',
    'ทุนอุตสาหกรรมเกือบ 50 ปีของฝั่งไทย เชื่อมห่วงโซ่ยานยนต์ ผู้ผลิตรถ คลัสเตอร์ชิ้นส่วน และเครือข่ายภาครัฐ–ธุรกิจ': 'Nearly 50 years of Thai industrial heritage connects automakers, automotive suppliers, and government and business networks.',
    'มีเพียงแรงงานทั่วไปแบบกระจัดกระจาย': 'Fragmented supply of general labor only',
    'ไม่มีทรัพยากรอุตสาหกรรมหลักในไทย': 'No major industry resources in Thailand',
    'การส่งมอบ': 'Delivery',
    'สรรหา ฝึกอบรม บริหารหน้างาน และกำกับความเสี่ยง ครบทั้งห่วงโซ่': 'End-to-end recruitment, training, on-site management, and risk control',
    'ส่งคนอย่างเดียว ไม่บริหารหน้างาน': 'Staffing only, without on-site management',
    'แนะนำประวัติและนัดสัมภาษณ์ ไม่ดูแลระหว่างทำงาน': 'Resume referrals and interviews, with no support during employment',
    'INDUSTRIES WE SERVE': 'INDUSTRIES WE SERVE',
    'ลึกในอุตสาหกรรม': 'Industry expertise',
    'กว้างในโอกาส': 'broader opportunities',
    'ประสบการณ์ดูแลลูกค้าใน 15 อุตสาหกรรม โซลูชันเริ่มจากบริบทจริงของธุรกิจ ไม่ใช่แพ็กเกจสำเร็จรูป': 'Experience across 15 industries. Solutions start with each business’s real context—not a one-size-fits-all package.',
    '04 / HOW WE WORK': '04 / HOW WE WORK',
    '6 ขั้นตอนมาตรฐาน': 'Six proven steps',
    'จากโจทย์สู่ผลลัพธ์': 'from challenge to outcome',
    'ทุกการร่วมงานมีจุดตรวจชัดเจน และการส่งมอบที่คาดการณ์ได้': 'Every engagement has clear checkpoints and predictable delivery.',
    'วิเคราะห์ความต้องการ': 'Assess requirements',
    'ลงพื้นที่ ทำความเข้าใจโครงสร้างคน จุดเสี่ยงด้านกฎหมาย และจังหวะช่วงพีกของการจ้างงาน': 'Visit the site to understand workforce structure, legal risks, and hiring peaks.',
    'ออกแบบโซลูชัน': 'Design the solution',
    'จับคู่บริการ 3 กลุ่ม ออกแบบชุด สรรหา + เอาต์ซอร์ส + ที่ปรึกษา พร้อมใบเสนอราคา': 'Combine services across three groups—recruitment, outsourcing, and consulting—and provide a proposal.',
    'ลงนามสัญญา': 'Sign the agreement',
    'กำหนดขอบเขตบริการ ความรับผิดชอบด้านนายจ้าง และเงื่อนไขความปลอดภัยข้อมูล': 'Define service scope, employer responsibilities, and data-protection terms.',
    'เริ่มส่งมอบ': 'Launch delivery',
    'ทีมเข้าพื้นที่ เชื่อมระบบ จัดคนเข้าทำงาน และตรวจรับตาม Milestone': 'Deploy the team, connect systems, mobilize workers, and validate milestones.',
    'บริหารต่อเนื่อง': 'Manage continuously',
    'ดูแลสรรหา จ่ายเงินเดือน ยื่นประกันสังคมและสวัสดิการตามกฎหมาย และแจ้งเตือนความเสี่ยง': 'Manage recruitment, payroll, statutory social security and benefits, and risk alerts.',
    'ประเมินและพัฒนา': 'Review and improve',
    'ทบทวนผลด้านต้นทุน ประสิทธิภาพ และการปฏิบัติตามกฎหมาย เพื่อปรับแผนต่อเนื่อง': 'Review cost, performance, and compliance to continuously refine the plan.',
    'วัดอรุณราชวรารามราชวรมหาวิหาร กรุงเทพมหานคร': 'Wat Arun, Bangkok',
    'OUR COMMITMENT': 'OUR COMMITMENT',
    'เพื่อสนับสนุนธุรกิจจีนทุกรายที่เข้ามาดำเนินธุรกิจในประเทศไทย': 'Helping every Chinese business entering Thailand',
    'ได้รับบริการด้านทรัพยากรบุคคลที่เชื่อถือได้และไว้วางใจได้': 'access trusted HR services',
    'มืออาชีพ · เติบโตไปด้วยกัน · เคารพความหลากหลายทางวัฒนธรรม': 'Professionalism · Mutual prosperity · Cross-cultural respect',
    'ติดต่อสอบถาม 099 7824724': 'Call +66 99 782 4724',
    'Professionalism · Mutual Prosperity · Cross-cultural Respect': 'Professionalism · Mutual Prosperity · Cross-cultural Respect',
    'ENGMA (THAILAND) COMPANY LIMITED': 'ENGMA (THAILAND) COMPANY LIMITED',
    'TEL 099 7824724': 'TEL +66 99 782 4724',
    '© 2026 ENGMA THAILAND': '© 2026 ENGMA THAILAND',
    'Engma Thailand | บริการทรัพยากรบุคคลจีน-ไทย': 'Engma Thailand | China–Thailand HR Services',
    'พันธมิตรด้านบริการทรัพยากรบุคคลแบบครบวงจร เพื่อสนับสนุนธุรกิจจีนในการลงทุนและเติบโตอย่างยั่งยืนในประเทศไทย': 'Your end-to-end HR partner for Chinese businesses investing and growing in Thailand.',
    '24 ปี': '24 years',
    '2 แสนคน+': '200,000+ people',
    '5 ล้านคน': '5 million people',
  },
  zh: {
    'เกี่ยวกับเรา': '关于我们',
    'บริการ': '服务',
    'อุตสาหกรรม': '行业',
    'จุดแข็ง': '我们的优势',
    'ขั้นตอน': '服务流程',
    'ติดต่อเรา': '联系我们',
    'ร่วมงานกับเรา': '加入我们',
    'บริการ HR ครบวงจร': '一站式人力资源服务',
    'สำหรับ': '助力',
    'ธุรกิจจีนในไทย': '在泰中资企业',
    'สรรหาบุคลากร เอาต์ซอร์สไลน์ผลิต งานเงินเดือนและประกันสังคม วีซ่า และที่ปรึกษาการลงทุน': '涵盖人才招聘、生产线外包、薪资与社保、签证及投资咨询。',
    'ครบในที่เดียว โดยทีมร่วมทุนจีน–ไทย ที่เข้าใจทั้งกฎหมายและวัฒนธรรมของสองประเทศ': '由中泰合资团队一站式交付，深入理解两国法律与文化。',
    'สำรวจบริการ': '了解服务',
    'รู้จัก Engma Thailand': '了解 Engma Thailand',
    'ความเชี่ยวชาญ': '专业能力',
    'ด้าน': '融合',
    'เชื่อมกับพลังท้องถิ่นไทย': '泰国本土力量',
    'รู้จักสองผู้ถือหุ้น': '了解两家股东',
    'บริหารกระบวนการธุรกิจ': '业务流程外包',
    'รับบริหารไลน์การผลิตแทนทั้งหมด ตั้งแต่สรรหา ฝึกอบรม จนถึงบริหารหน้างาน และรับผิดชอบต่อผลผลิต': '全面承接生产线运营，从招聘、培训到现场管理，并对产出负责。',
    'ช่วงเริ่มผลิตขาดคนจำนวนมาก สรรหาเองไม่ทัน': '投产初期用工缺口大，企业自行招聘难以及时补足。',
    'วัฒนธรรมจีน–ไทยต่างกัน พนักงานลาออกสูง': '中泰职场文化差异导致员工流失率高。',
    'กฎหมายแรงงานไทยเข้มงวด ความเสี่ยงสูง': '泰国劳动法规严格，合规风险较高。',
    'บริหารทั้งไลน์และรับผิดชอบผลการผลิต': '管理整条生产线，并对生产结果负责。',
    'ส่งทีมบริหารสองภาษาจีน–ไทยเข้าวางมาตรฐาน': '派遣中泰双语管理团队，建立现场运营标准。',
    'Engma (Thailand) เป็นนายจ้าง แยกความเสี่ยงด้านแรงงานออกจากลูกค้า': '由 Engma (Thailand) 担任雇主，帮助客户隔离用工风险。',
    'ทีมหลักโฟกัส R&D และการขยายตลาด': '让核心团队专注研发与市场拓展。',
    'รองรับกำลังคนที่ขึ้นลงช่วงเร่งการผลิต ส่งมอบได้สม่ำเสมอ': '灵活应对生产旺季用工波动，确保稳定交付。',
    'คิดค่าบริการตามผลลัพธ์ ต้นทุนคนผูกกับผลผลิต': '服务费用与交付结果挂钩，使人力成本对应产出。',
    'เอาต์ซอร์สตามตำแหน่ง': '岗位外包',
    'ดูแลพนักงานบลูคอลลาร์แทนบริษัท พร้อมบริการด้านการจ้างงานที่หน้างาน': '代企业雇用和管理蓝领员工，并提供现场用工支持。',
    'จ้างบลูคอลลาร์เอง โครงสร้างคนใหญ่ ต้นทุนบริหารสูง': '自行雇用蓝领员工会扩大组织规模并增加管理成本。',
    'ช่องทางสรรหาในไทยกระจัดกระจาย หาคนจำนวนมากยาก': '泰国招聘渠道分散，大批量招工困难。',
    'คำสั่งซื้อขึ้นลงตามฤดูกาล คนว่างงานในช่วงซบ': '订单有淡旺季，业务低谷期容易出现人员闲置。',
    'Engma (Thailand) รับหน้าที่นายจ้าง': '由 Engma (Thailand) 担任雇主。',
    'ระดมคนผ่านช่องทางจีน–ไทย และดูแลงานบุคคลแทน': '通过中泰渠道快速组织人才，并代为管理人事事务。',
    'ทีมมืออาชีพดูแลอุบัติเหตุจากงานและข้อพิพาทแรงงาน ปรับจำนวนคนได้ยืดหยุ่น': '专业团队处理工伤事故和劳动争议，并灵活调整用工人数。',
    'โครงสร้างคนกระชับ HR โฟกัสการพัฒนาองค์กรและกลยุทธ์คน': '保持精简组织，让人力资源团队专注组织发展与人才战略。',
    'รอบสรรหาสั้นลง แผนผลิตไม่ติดปัญหาขาดคน': '缩短招聘周期，避免生产计划因缺工受阻。',
    'โอนความเสี่ยงการจ้างงาน เพิ่มความยืดหยุ่น โครงสร้างต้นทุนดีขึ้น': '转移用工风险、提升灵活性并优化成本结构。',
    'บุคลากรเทคนิคมืออาชีพ': '专业技术人才外包',
    'บริการเอาต์ซอร์สบุคลากรสายเทคนิคและวิชาชีพ ผ่านเครือข่ายบุคลากรจีน–ไทย': '通过中泰人才网络提供技术及专业人员外包服务。',
    'ต้องการช่างและวิศวกรมาก แต่คนในไทยมีไม่พอ': '技工和工程师需求旺盛，但泰国本地人才供给不足。',
    'สรรหาตำแหน่งเทคนิคใช้เวลานาน กระทบแผนโครงการ': '技术岗位招聘周期长，影响项目进度。',
    'ความคาดหวังค่าจ้างของคนเก่งสูงกว่างบ เสี่ยงเสียคนสำคัญ': '优秀人才薪酬期望超出预算，关键人才可能流失。',
    'ใช้เครือข่ายบุคลากรจีน–ไทยจับคู่ผู้สมัครได้รวดเร็ว': '利用中泰人才网络快速匹配候选人。',
    'เทียบค่าจ้างกับตลาด เจรจา และออกแบบแพ็กเกจตามบริบทไทย': '对标市场薪酬、协助谈判，并结合泰国情况设计薪酬方案。',
    'ส่งผู้ประสานงานโครงการเทคนิคสองภาษา เชื่อมทีมข้ามประเทศ': '安排双语技术项目协调员，连接跨国团队。',
    'ลดเวลาหาคนตำแหน่งเทคนิคจากหลายเดือนเหลือหลักสัปดาห์': '将技术岗位招聘周期从数月缩短至数周。',
    'ไม่ต้องจ้างช่างระดับสูงจำนวนมากเอง ลดต้นทุนและความเสี่ยง': '无需自行大量聘用高级技工，降低成本与风险。',
    'คนเก่งบรรจุเป็นพนักงานได้ก่อน ลดต้นทุนการลองผิดลองถูก': '优秀人才可优先转为正式员工，降低试错成本。',
    'บริหารงานบุคคลครบวงจร': '人力资源全流程外包',
    'รับดูแลงานบุคคลแทน ทั้งคำนวณเงินเดือน ยื่นและจ่ายประกันสังคม และงานบุคคลที่ต้องถูกต้องตามกฎหมายไทย': '代为管理人事运营，包括薪资计算、社保申报与缴纳，以及其他须符合泰国法律的人事工作。',
    'ไม่คุ้นกฎหมายแรงงานไทย ไม่ชัดเรื่องคำนวณเงินเดือน ประกันสังคม และภาษี': '不熟悉泰国劳动法，难以准确处理薪资、社保和税务计算。',
    'ความพึงพอใจพนักงานต่ำ ความเสี่ยงด้านการจ้างงานสูง': '员工满意度低，用工风险高。',
    'ไม่มีประสบการณ์รับตรวจแรงงานและประกันสังคม ถูกปรับโดยไม่ทันตั้งตัว': '缺乏应对劳动和社保检查的经验，可能面临意外罚款。',
    'ดูแลเงินเดือน ประกันสังคม และภาษีครบทุกขั้นตอนตามกฎหมาย': '依法处理薪资、社保和税务的每个环节。',
    'จัดทำสัญญาและข้อบังคับตามกฎหมายไทย': '依据泰国法律制定劳动合同和规章制度。',
    'วางขั้นตอนคำนวณและอนุมัติค่าล่วงเวลา วันลา และค่าชดเชย': '规范加班费、休假和补偿金的计算与审批流程。',
    'งานยื่นเงินเดือนและประกันสังคมไม่ผิดพลาด': '确保薪资和社保申报准确无误。',
    'สัญญาและระเบียบถูกกฎหมาย ข้อร้องเรียนและการลาออกลดลง': '合同与制度符合法规，减少投诉和离职。',
    'HR หลุดจากงานเอกสาร รับตรวจแรงงานได้อย่างมั่นใจ': '让人力资源团队摆脱文书负担，从容应对劳动检查。',
    'วีซ่าและใบอนุญาตทำงาน': '签证与工作许可服务',
    'ยื่นขอโควตาวีซ่าทำงานและดูแลครบทุกขั้นตอน รวมถึงวีซ่าผู้ติดตามและการศึกษาของบุตร': '全程办理工作签证配额申请，并协助办理家属签证及子女教育规划。',
    'ไม่เข้าใจนโยบายวีซ่าไทย ขั้นตอนขอโควตาซับซ้อน เอกสารเปลี่ยนบ่อย': '不熟悉泰国签证政策，配额申请流程复杂，所需材料经常变化。',
    'วีซ่าล่าช้าและเอกสารยุ่งยาก กระทบโครงการและธุรกิจ': '签证延误、材料繁琐，影响项目与业务进度。',
    'ไม่มีแผนสำหรับครอบครัวผู้ติดตามและการเรียนของบุตร': '缺少家属签证及子女就学规划。',
    'วางกลยุทธ์และรายการเอกสารตามคุณสมบัติบริษัทและตำแหน่ง': '根据企业及岗位条件制定申请策略和材料清单。',
    'ดำเนินการโควตาวีซ่าทำงาน ต่ออายุ เปลี่ยนประเภท และขยายเวลาแทน': '代办工作签证配额、续签、类型变更和延期。',
    'วางแผนวีซ่าผู้ติดตามและการศึกษาของบุตร': '规划家属签证及子女教育。',
    'ผู้บริหารจากจีนเข้าทำงานตรงเวลามากขึ้น ถูกปฏิเสธน้อยลง': '帮助中国管理人员按时到岗，降低申请被拒风险。',
    'ไม่ต้องมีเจ้าหน้าที่วีซ่าประจำ ต้นทุนบริหารลดลง': '无需配置专职签证人员，降低管理成本。',
    'ครอบครัวลงหลักปักฐานได้ไม่กังวล ผู้บริหารอยู่ครบวาระ': '让家属安心安居，支持管理人员完成任期。',
    'ที่ปรึกษาการลงทุนและองค์กร': '投资与组织咨询',
    'ที่ปรึกษาจุดเดียว ตั้งแต่จดทะเบียนบริษัท วีซ่า วางระบบงานบุคคล การบริหารการจ้างงาน จนถึงการกำกับความเสี่ยงตามกฎหมายไทย': '提供一站式咨询，涵盖公司注册、签证、人力资源体系、用工管理及泰国法律风险管控。',
    'ขาดภาพรวมเรื่องจดทะเบียน โครงสร้างหุ้น และสิทธิประโยชน์ทางภาษี': '对公司注册、股权结构和税收优惠缺乏整体了解。',
    'ช่วงเริ่มต้นต้องประสานสำนักงานกฎหมาย บัญชี และหน่วยงานรัฐพร้อมกัน': '初创阶段需要同时协调律师事务所、会计机构和政府部门。',
    'วิธีคิดจีน–ไทยต่างกันมาก ปรับตัวได้ยาก': '中泰商业思维差异较大，适应不易。',
    'ที่ปรึกษาจุดเดียวสำหรับธุรกิจจีนที่เข้ามาไทย รวบรวมทรัพยากรทุกฝ่าย': '为进入泰国的中资企业提供一站式咨询，统筹各方资源。',
    'ช่วยออกแบบระบบค่าตอบแทน ผลงาน และระดับตำแหน่งแบบไทย': '协助设计符合泰国市场的薪酬、绩效和职级体系。',
    'ชี้จุดเสี่ยงทุกสถานการณ์ ให้คำปรึกษาด้านนโยบายและช่วยลงมือจริง': '识别各类风险，提供政策建议并协助落地执行。',
    'ตั้งต้นธุรกิจได้เร็วขึ้น วางโครงสร้างหุ้นและภาษีไว้ล่วงหน้า': '加快业务落地，提前规划股权与税务结构。',
    'ระบบงานบุคคลไทยเชื่อมกับการบริหารแบบจีนได้ราบรื่น': '让泰国人事体系与中式管理方式顺畅衔接。',
    'ได้สิทธิประโยชน์ BOI ราบรื่น บริหารความเสี่ยงได้จริง': '顺利对接 BOI 优惠政策，切实管控风险。',
    'สรรหาแบบโครงการ': '项目制招聘',
    'สรรหาบุคลากรจำนวนมาก พร้อมบริการเฮดฮันต์ผู้บริหารระดับกลาง–สูงและตำแหน่งเทคนิคหลัก ตามความต้องการแต่ละช่วงของธุรกิจ': '根据企业不同发展阶段，提供大批量招聘、中高层管理人员猎聘及关键技术岗位招聘。',
    'ไม่มีกระบวนการมาตรฐาน เกณฑ์คัดเลือกจีน–ไทยไม่ตรงกัน': '缺少标准化流程，中泰双方的选拔标准不一致。',
    'บริษัทใหม่ในไทยยังไม่มีแบรนด์นายจ้าง ผู้สมัครตอบรับน้อย': '新进入泰国的企业雇主品牌知名度低，候选人接受率不高。',
    'ใช้ช่องทางจีน–ไทยรองรับการส่งมอบจำนวนมาก': '通过中泰招聘渠道支持大批量人才交付。',
    'วางกระบวนการสรรหา Job Profile และระบบประเมินเดียวกันทั้งสองฝั่ง': '统一中泰双方的招聘流程、岗位说明和评估体系。',
    'ใช้แบรนด์นายจ้างท้องถิ่นและเครือข่ายภาครัฐ–ธุรกิจเสริมความน่าสนใจ': '借助本地雇主品牌及政商网络提升企业吸引力。',
    'ปิดตำแหน่งจำนวนมากได้เร็ว เติมกำลังคนทันเวลา': '快速完成大批量岗位招聘，及时补充人手。',
    'หาคนตำแหน่งสำคัญได้แม่นยำ สร้างทีมบริหารและทีมเทคนิคได้เร็วขึ้น': '精准招聘关键岗位，更快组建管理和技术团队。',
    'แบรนด์นายจ้างในไทยแข็งแรงขึ้น ช่องทางสรรหาระยะยาวคล่องตัว': '提升在泰雇主品牌，建立高效的长期招聘渠道。',
    'อาชีวศึกษาและหลักสูตรร่วม': '职业教育与校企合作',
    'ร่วมกับสถานศึกษาไทยฝึกทักษะเฉพาะทาง เตรียมคนที่ตรงมาตรฐานไลน์ผลิตไว้ล่วงหน้า และส่งต่อให้บริษัทได้ก่อน': '与泰国院校合作开展专业技能培训，提前培养符合生产线标准的人才并对接企业。',
    'ทักษะผู้จบการศึกษาไม่ตรงมาตรฐานไลน์ผลิต': '毕业生技能不符合生产线标准。',
    'ตั้งศูนย์ฝึกเองลงทุนสูง ใช้เวลานาน และขอรับรองในไทยยาก': '自建培训中心投入高、周期长，在泰国申请认证也较困难。',
    'กำลังคนทักษะไม่สม่ำเสมอ': '技能人才供给不稳定。',
    'ร่วมสถานศึกษาไทย ประสานการอนุมัติ เปิดห้องเรียนเฉพาะที่ฝังมาตรฐานไลน์ผลิต': '与泰国院校协作并办理审批，开设融入生产线标准的定向课程。',
    'ทำข้อตกลงส่งตัวกับสถานศึกษา ล็อกกำลังคนตั้งแต่ระหว่างเรียน': '与院校签订人才输送协议，在学生在校期间提前锁定人才。',
    'จัดแนะแนวในสถานศึกษาและพาเยี่ยมชมโรงงาน ดึงดูดคนเพิ่ม': '在院校开展职业宣讲并组织工厂参观，吸引更多人才。',
    'มีแหล่งกำลังคนทักษะที่มั่นคง โดยไม่ต้องลงทุนศูนย์ฝึกเอง': '无需自建培训中心，即可建立稳定的技能人才来源。',
    'ช่วงพีก ระบบส่งตัวก่อนช่วยให้ได้คนต่อเนื่อง': '通过提前输送安排，保障旺季人员持续到位。',
    'แบรนด์นายจ้างและความร่วมมือกับสถานศึกษาแน่นแฟ้นขึ้น': '提升雇主品牌，并深化与院校的合作。',
    'ทั้งหมด': '全部服务',
    '8 บริการใน 3 กลุ่ม ใช้แยกหรือผสมกันได้ ครอบคลุมทั้งห่วงโซ่การจ้างงานของธุรกิจ': '八项服务分属三大类别，可单独或组合使用，覆盖企业用工全流程。',
    'Outsourcing': '外包服务',
    'ส่งงานที่ไม่ใช่ธุรกิจหลักให้ Engma (Thailand) ดูแล หรือให้เราดูแลงานบุคคลและความเสี่ยงของตำแหน่งงาน เพื่อปรับโครงสร้างกำลังคนและต้นทุน — 4 บริการใช้แยกหรือผสมกันได้ ครอบคลุมทั้งห่วงโซ่การจ้างงาน': '将非核心业务交由 Engma (Thailand) 管理，或委托我们承担人事事务及岗位用工风险，优化人员结构与成本。四项服务可单独或组合使用，覆盖用工全流程。',
    'Business Services': '商务服务',
    'งานสนับสนุนสำหรับธุรกิจจีนที่ตั้งฐานในไทย ปลดล็อกขั้นตอนกฎหมายและเอกสารช่วงตั้งโรงงาน — วีซ่าคู่กับที่ปรึกษา ครอบคลุมก่อน ระหว่าง และหลังเข้ามาทำธุรกิจในไทย': '为在泰落地的中资企业提供支持，简化设厂阶段的法律和文件流程。签证与咨询服务贯穿进入泰国市场前、中、后各阶段。',
    'Talent Supply Chain': '人才供应链',
    'ช่องทางจัดหาบุคลากรท้องถิ่นในไทย ตั้งแต่แรงงานจำนวนมากถึงผู้บริหารระดับสูง — จัดหาจำนวนมากควบคู่การสร้างคนระยะยาว รองรับการเร่งกำลังผลิตและแผนกำลังคน': '在泰国建立本地人才渠道，覆盖大批量一线员工至高级管理人员。结合批量招聘与长期人才培养，支持产能扩张和人力规划。',
    'Engma Group': 'Engma Group',
    'ถ่ายทอดความเชี่ยวชาญด้าน HR และประสบการณ์บริหารโครงการ': '输出人力资源专业能力与项目管理经验。',
    'Thai Biz Panorama': 'Thai Biz Panorama',
    'ทรัพยากรอุตสาหกรรมท้องถิ่น และความสัมพันธ์ภาครัฐ–ธุรกิจไทย–จีน': '拥有本地产业资源及中泰政商关系网络。',
    'ทีมส่งมอบในไทย': '泰国交付团队',
    'ทีมท้องถิ่นที่ลงมือดูแลงานจริงในพื้นที่': '由本地团队在现场执行并管理服务。',
    'เคารพวัฒนธรรม': '尊重文化',
    'เคารพและสร้างสมดุลความแตกต่างทางวัฒนธรรมจีน–ไทย': '尊重并平衡中泰文化差异。',
    'ผสานพลังภูมิปัญญาจีน–ไทย ด้วยบริการ HR ที่เชื่อถือได้ เคียงข้างทุกธุรกิจในการปักหลัก เติบโต และก้าวสู่ความสำเร็จในประเทศไทยอย่างมั่นใจและไร้กังวล': '融合中泰智慧，以值得信赖的人力资源服务，陪伴每一家企业在泰国扎根、成长，安心自信地迈向成功。',
    'ความเป็นมืออาชีพ': '专业精神',
    'ร่วมกันเติบโตอย่างยั่งยืน': '共同可持续发展',
    'เคารพความต่างทางวัฒนธรรม': '尊重文化差异',
    'ท่าเรือและเครือข่ายธุรกิจของ Namyong Group': 'Namyong Group 港口及商业网络',
    'ผู้ดำเนินงานเชิงลึกด้านความสัมพันธ์ภาครัฐ–ธุรกิจไทย–จีน องค์กรสื่อสารครบวงจรในเครือ Namyong Group ที่เน้นงานสื่อ ประชาสัมพันธ์ และกิจกรรมวัฒนธรรม–การศึกษา': '深耕中泰政商关系，是 Namyong Group 旗下的综合传播机构，专注媒体、公关及文化教育活动。',
    'ผู้จัดทำนิตยสารเศรษฐกิจการค้ารายเดือนสองภาษาไทย–จีน 《东盟博览》': '出版泰中双语经贸月刊《东盟博览》。',
    'ประสานงานกับหน่วยงานภาครัฐได้ เป็นสะพานเชื่อมสู่ประเทศไทย': '能够协调政府部门，搭建连接泰国的桥梁。',
    'เชื่อมต่อหอการค้า สมาคม และทรัพยากรภาคอุตสาหกรรม': '连接商会、协会及产业资源。',
    'ก่อตั้ง': '成立',
    'ท่าเรือ RoRo ในเอเชีย': '亚洲滚装船港口',
    'คันส่งออกต่อปี': '年出口车辆',
    'อุตสาหกรรมที่ Engma ให้บริการ': 'Engma 服务的行业',
    'ผู้ให้บริการด้านทรัพยากรบุคคลชั้นนำของจีน ครอบคลุมการให้บริการแก่ภาคอุตสาหกรรมการผลิต ภาคบริการ ธุรกิจอินเทอร์เน็ต เทคโนโลยีสารสนเทศ (IT) ธุรกิจการเงิน และรัฐวิสาหกิจ': '中国领先的人力资源服务商，服务范围涵盖制造业、服务业、互联网、信息技术（IT）、金融及国有企业。',
    'เป็นบริษัทจีนแห่งแรกที่ได้รับสถานะสมาชิกองค์กรระดับโลกของ World Employment Confederation (WEC)': '首家获得世界就业联合会（WEC）全球企业会员资格的中国企业。',
    'ได้รับการจัดอันดับให้อยู่ใน TOP 10 แบรนด์ผู้ให้บริการด้านทรัพยากรบุคคลชั้นนำของจีนอย่างต่อเนื่องหลายปี': '连续多年跻身中国人力资源服务领先品牌前十。',
    'มีลูกค้าองค์กรกว่า 5,700 แห่ง': '服务企业客户超过 5,700 家。',
    'เมืองในจีน': '个中国城市',
    'ลูกค้าองค์กร': '家企业客户',
    'ข้อมูลสำคัญของกลุ่ม Engma': 'Engma 集团关键数据',
    'BPO': '业务流程外包',
    'Job Outsourcing': '岗位外包',
    'Headhunting': '猎头服务',
    'Visa': '签证服务',
    'Consulting': '咨询服务',
    'Staffing': '技术人才外包',
    'HRO': '人力资源外包',
    'RPO': '项目制招聘',
    'Top 8': '前八',
    '250,000': '25万',
    '5M': '500万',
    '200,000+': '20万+',
    '10.2B': '102亿',
    '427M': '4.27亿',
    '1.5M+': '150万+',
    '200K': '20万',
    'สำนักงานและทีมปฏิบัติการของ Engma': 'Engma 办公室与运营团队',
    'อุตสาหกรรมที่ให้บริการ': '服务行业',
    'ENGMA GROUP AT A GLANCE': 'ENGMA 集团概览',
    'ความเชื่อมั่น': '值得信赖',
    'ที่วัดผลได้': '且有据可证',
    'ข้อมูล ณ มกราคม 2026': '数据截至 2026 年 1 月',
    'ทีมบริหารมืออาชีพ': '名专业管理人员',
    'บุคลากรที่ฝึกอบรมและจัดหาต่อปี': '年度培训及推荐人才人数',
    'คนที่ฝึกอบรมและจัดหางานสะสม': '累计培训及就业人数',
    'พนักงานที่ส่งตัวไปประจำ': '派驻员工人数',
    'รางวัลระดับประเทศ': '项国家级奖项',
    'แบรนด์บริการ HR จีน ปี 2026': '2026 年中国人力资源服务品牌',
    'รายได้กลุ่มต่อปี (หยวน)': '集团年收入（人民币）',
    'ภาษีที่กลุ่มจ่ายต่อปี (หยวน)': '集团年纳税额（人民币）',
    'กรุงเทพมหานคร ศูนย์กลางธุรกิจของประเทศไทย': '曼谷，泰国的商业中心',
    '5 CHALLENGES IN THAILAND': '在泰经营的五大挑战',
    '5 โจทย์ยาก': '五大难题',
    'ของธุรกิจจีนในไทย': '困扰在泰中资企业',
    'ตั้งต้นธุรกิจในไทยยาก': '在泰落地不易',
    'ไม่คุ้นนโยบาย กฎหมาย และระบบวีซ่าของไทย ช่วงเริ่มต้นจึงติดขั้นตอนเอกสารมาก': '不熟悉泰国政策、法律和签证制度，初期容易受文件流程拖累。',
    'สรรหาคนยาก': '招聘困难',
    'ช่องทางจำกัด ต้องการคนจำนวนมากในเวลาสั้น ขณะที่แรงงานทักษะมีไม่พอ': '招聘渠道有限、短期用工需求大，而技能人才供给不足。',
    'บริหารไลน์ผลิตยาก': '生产线管理困难',
    'งานที่ไม่ใช่ธุรกิจหลักกินเวลา ขาดประสบการณ์จ้างงานในไทย ไลน์ผลิตไม่เสถียร': '非核心事务耗时，缺乏泰国用工经验，生产线运营不稳定。',
    'คุมความเสี่ยงด้านกฎหมายยาก': '法律风险管控困难',
    'ไม่คุ้นกฎหมายแรงงานและแนวปฏิบัติระหว่างนายจ้าง–ลูกจ้างไทย จึงมีความเสี่ยงแฝง': '不熟悉泰国劳动法规及劳资惯例，容易产生隐性风险。',
    'ผสานวัฒนธรรมยาก': '文化融合不易',
    'ระบบงาน ตรรกะธุรกิจ และวัฒนธรรมต่างกัน รูปแบบบริหารแบบจีนใช้ไม่ได้ผลเสมอไป': '工作制度、商业逻辑和文化各不相同，中式管理未必总能奏效。',
    '02 / WHAT WE DO': '02 / 我们的服务',
    '3 กลุ่มบริการ': '三大服务类别',
    'แก้โจทย์ธุรกิจครบวงจร': '全面解决企业需求',
    'ตั้งแต่การสรรหาและจ้างงาน ไปจนถึงบริหารไลน์ผลิต วีซ่า ที่ปรึกษา และการสร้างกำลังคนระยะยาว': '服务涵盖招聘用工、生产线管理、签证咨询及长期人才培养。',
    'กลุ่มบริการ': '服务类别',
    'SERVICE': '服务项目',
    'โจทย์ธุรกิจ': '企业难题',
    'สิ่งที่เราทำ': '解决方案',
    'คุณค่าที่ได้รับ': '客户价值',
    'FOCUS SECTORS': '重点行业',
    '5 อุตสาหกรรม': '五大行业',
    'ที่เราโฟกัส': '重点关注',
    'อุตสาหกรรมที่บริษัทจีนเข้ามาลงทุนในไทยมากที่สุด พร้อมบริการหลักที่ตอบโจทย์แต่ละกลุ่ม': '聚焦中国企业在泰投资最活跃的行业，并提供相应的核心服务。',
    'บริการหลัก': '核心服务',
    'ยานยนต์พลังงานใหม่และชิ้นส่วนยานยนต์': '新能源汽车及汽车零部件',
    'บริษัทจีนเร่งตั้งโรงงานและขยายกำลังผลิตในไทย ต้องการคนมาก และต้องส่งมอบอย่างถูกกฎหมาย': '中国企业加快在泰建厂和扩产，用工需求旺盛，也必须合规交付。',
    'อิเล็กทรอนิกส์อัจฉริยะและเซมิคอนดักเตอร์': '智能电子与半导体',
    'ฐานการผลิตย้ายมาไทย ความต้องการสรรหาจำนวนมากและบุคลากรเทคนิคสูงขึ้น': '生产基地转移至泰国，带动大批量招聘和技术人才需求增长。',
    'เศรษฐกิจดิจิทัล': '数字经济',
    'บริษัทอินเทอร์เน็ตและ AI เร่งขยายฐานในไทย บุคลากรเทคนิคระดับสูงขาดแคลน': '互联网和 AI 企业加速拓展泰国市场，高端技术人才紧缺。',
    'โลจิสติกส์ คลังสินค้า และอีคอมเมิร์ซข้ามพรมแดน': '物流、仓储与跨境电商',
    'การขนส่งข้ามแดนเติบโต ช่วงพีกและช่วงซบต่างกันมาก ต้องการการจ้างงานที่ยืดหยุ่น': '跨境运输持续增长，业务旺淡季差异明显，需要灵活用工。',
    'อาหาร เกษตร และเศรษฐกิจชีวภาพ': '食品、农业与生物经济',
    'บริษัทจีนลงทุนตั้งโรงงานในไทยต่อเนื่อง ต้องการเอาต์ซอร์สไลน์ผลิตและบริหารให้ถูกกฎหมาย': '中国企业持续在泰投资建厂，需要合规的生产线外包与管理服务。',
    'ยานยนต์และชิ้นส่วน': '汽车及零部件',
    'ขนส่งและโลจิสติกส์': '运输与物流',
    'เครื่องจักรกลหนัก': '重型机械',
    'การสื่อสาร': '通信',
    'การแพทย์และสุขภาพ': '医疗与健康',
    'อิเล็กทรอนิกส์และเซมิคอนดักเตอร์': '电子与半导体',
    'พลังงาน': '能源',
    'IT และอินเทอร์เน็ต': 'IT 与互联网',
    'อุปกรณ์การผลิต': '生产设备',
    'เคมีภัณฑ์': '化工',
    'สิ่งแวดล้อม': '环保',
    'เกษตรอัจฉริยะ': '智慧农业',
    'ธนาคารและการเงิน': '银行与金融',
    'ค้าปลีก': '零售',
    'สินค้าอุปโภคบริโภค': '消费品',
    '03 / WHY US': '03 / 我们的优势',
    'ความได้เปรียบ': '双边股东带来的',
    'จากผู้ถือหุ้นสองประเทศ': '独特优势',
    'ประสบการณ์ระดับกลุ่มบริษัทจากจีน ผสานเครือข่ายท้องถิ่นของไทย ให้ทุกการขยายธุรกิจเดินหน้าได้เร็วและปลอดภัยกว่า': '融合中国集团级经验与泰国本地网络，助力企业更快、更稳地拓展业务。',
    'เมนูหลัก': '主导航',
    'เลือกภาษา': '选择语言',
    'ภาษา': '语言',
    'เปิดเมนู': '打开菜单',
    'ENGMA THAILAND · PEOPLE / BUSINESS / BEYOND': 'ENGMA THAILAND · 人才 / 商业 / 超越',
    'ทิวทัศน์กรุงเทพมหานครยามเย็น': '黄昏时分的曼谷城市景观',
    'สถิติสำคัญ': '关键数据',
    'ปี': '年',
    'แสนคน+': '万人以上',
    'สาขา': '个分支机构',
    'ล้านคน+': '万人以上',
    'นับตั้งแต่ก่อตั้ง ENGMA Group': 'ENGMA Group 成立至今',
    'พนักงานที่ปฏิบัติงานประจำต่างประเทศทั่วโลก': '全球海外派驻员工',
    'สาขาทั่วโลก': '全球分支机构',
    'ผู้ผ่านการฝึกอบรมและได้รับการจัดหางานสะสม': '累计培训及安置就业人数',
    'เลื่อนไปส่วนถัดไป': '滚动至下一部分',
    'SCROLL TO EXPLORE': '向下滚动，了解更多',
    '01 / ABOUT ENGMA THAILAND': '01 / 关于 ENGMA THAILAND',
    'Engma (Thailand) เป็นบริษัทร่วมทุนระหว่าง Engma Group และ Thai Biz Panorama ผู้ให้บริการ HR สำหรับธุรกิจจีนที่ขยายสู่ต่างประเทศโดยเฉพาะ มีรากฐานที่หลอมรวมวัฒนธรรมจีนและไทยไว้ด้วยกัน': 'Engma (Thailand) 是 Engma Group 与 Thai Biz Panorama 的合资企业，专为拓展海外业务的中国企业提供人力资源服务，融合中泰文化与经验。',
    'ระบบสนับสนุนสี่ด้าน': '四大支撑体系',
    'OUR MISSION': '我们的使命',
    'OUR VALUES': '我们的价值观',
    'THAI SHAREHOLDER': '泰方股东',
    'CHINESE SHAREHOLDER': '中方股东',
    'จุดแข็งจากฝั่งไทย': '泰方优势',
    'Thai Biz Panorama · Namyong Group': 'Thai Biz Panorama · Namyong Group',
    'Government Access': '政务资源',
    'เชื่อมภาครัฐ–ธุรกิจโดยตรง': '直连政府与企业',
    'เปิดช่องทางประสานภาครัฐ ตีความนโยบาย และสื่อสารกับหน่วยงานกำกับได้ในจุดเดียว': '一站式对接政府部门、解读政策并与监管机构沟通。',
    'Risk Advisory': '风险咨询',
    'มองความเสี่ยงก่อนเกิด': '提前识别风险',
    'ระบุความเสี่ยงด้านการจ้างงานล่วงหน้า เลี่ยงปัญหาการบริหารที่ไม่เข้ากับบริบทไทย': '提前识别用工风险，避免采用不适合泰国环境的管理方式。',
    'Industry Gateway': '产业通道',
    'เชื่อมอุตสาหกรรมและคนโดยตรง': '直连产业与人才',
    'ผ่าน Namyong เชื่อมผู้ผลิตรถยนต์โดยตรง ผ่าน Thai Biz Panorama เข้าถึงบุคลากรท้องถิ่น': '通过 Namyong 对接汽车制造商，通过 Thai Biz Panorama 获取本地人才。',
    'จุดแข็งจากฝั่งจีน': '中方优势',
    'China Insight': '洞察中国企业',
    'เข้าใจธุรกิจจีนโดยไม่ต้องแปล': '深入理解中国企业',
    'สั่งสมประสบการณ์บริการภาคอุตสาหกรรมกว่า 20 ปี เข้าใจความต้องการของบริษัทจีนได้ทันที': '深耕产业服务二十余年，能够快速理解中国企业的需求。',
    'Proven Delivery': '成熟交付体系',
    'ระบบส่งมอบที่พิสูจน์แล้ว': '经过验证的交付体系',
    'กระบวนการมาตรฐานที่ผ่านโครงการจริงจำนวนมาก และปรับตามกฎหมายไทยแล้ว': '标准化流程经过大量项目验证，并已适配泰国法律。',
    'Talent Platform': '人才平台',
    'ฐานกำลังที่แข็งแรง': '强大的人才储备',
    'ฐานพนักงานส่งตัว 200,000 คน เสริมด้วยแพลตฟอร์มดิจิทัลของกลุ่ม': '拥有 20 万名派驻员工储备，并由集团数字化平台提供支持。',
    'โรงงานสมัยใหม่ในประเทศไทย': '泰国现代化工厂',
    'TALENT INFRASTRUCTURE · รวมจีน–ไทย': '人才基础设施 · 中泰协同',
    'ทรัพยากรจีน–ไทย': '中泰人才资源',
    'พร้อมส่งมอบอย่างเสถียร': '稳定交付',
    'สถานศึกษาพันธมิตร': '所合作院校',
    'พันธมิตรจัดหาทรัพยากร': '家人才合作伙伴',
    'ฐานส่งมอบทรัพยากรเฉพาะทาง': '个专业人才交付基地',
    'ข้อมูลพนักงานและเครือข่ายสรรหาตรง': '员工数据库及直聘网络',
    'ทิวทัศน์กรุงเทพมหานครและพระพุทธรูปในเมือง': '曼谷城市景观与市内佛像',
    'LOCAL NETWORK': '本地网络',
    'ทรัพยากรท้องถิ่น': '本地资源',
    'เชื่อมต่อได้รวดเร็ว': '快速连接',
    'อาศัยทรัพยากรที่ Thai Biz Panorama และ Namyong Group สั่งสมในไทย ช่วยให้ธุรกิจเข้าใจสภาพแวดล้อมอุตสาหกรรมไทย และเชื่อมต่อนิคมอุตสาหกรรม บริษัท บุคลากร และหน่วยงานบริการที่เกี่ยวข้องตามความต้องการจริง ลดเวลาและต้นทุนในการเริ่มหาทรัพยากรจากศูนย์': '依托 Thai Biz Panorama 与 Namyong Group 在泰国积累的资源，帮助企业了解当地产业环境，并按需对接工业园区、企业、人才及相关服务机构，减少从零开始拓展资源所需的时间与成本。',
    'กลุ่มธุรกิจหลากหลายของไทย ก่อตั้งปี 1974 ครอบคลุมขนส่งทางเรือและโลจิสติกส์ การค้า สื่อ การแพทย์ และพลังงาน เป็นเจ้าของท่าเรือ RoRo สำหรับรถยนต์โดยเฉพาะ อันดับ 4 ของโลก อันดับ 2 ของเอเชีย และแห่งเดียวในไทย เป็นศูนย์กลางสำคัญของการส่งออกและความร่วมมือเศรษฐกิจจีน–ไทย': 'Namyong Group 创立于 1974 年，是泰国多元化企业集团，业务涵盖海运物流、贸易、媒体、医疗和能源。集团拥有泰国唯一的汽车专用滚装船港口，排名全球第四、亚洲第二，是汽车出口及中泰经贸合作的重要枢纽。',
    '52 ปี': '52 年',
    'ประสบการณ์': '经验',
    'กลุ่มธุรกิจหลัก': '大类业务',
    'รถยนต์ส่งออกต่อปี': '年出口汽车',
    'ทีมงานร่วมมือกันในโรงงาน': '工厂团队协作',
    'EXPERIENCED TEAM': '团队实力',
    'ทีมงานมากประสบการณ์': '经验丰富的团队',
    'ลงมือได้จริง': '执行力强',
    '10–15 ปี': '10–15 年',
    'ทีมบริหารโครงการ': '项目管理团队',
    'ประสบการณ์บริหารโครงการเอาต์ซอร์สขนาดใหญ่': '拥有大型外包项目管理经验。',
    '10–20 ปี': '10–20 年',
    'ทีมที่ปรึกษาผู้เชี่ยวชาญ': '专家顾问团队',
    'ประสบการณ์บริหารในบริษัท Fortune Global 500 และบริษัทบริการขนาดใหญ่': '具备《财富》世界 500 强企业及大型服务公司的管理经验。',
    '100+ คน': '100+ 人',
    'ทีมบริการลูกค้า': '客户服务团队',
    'แพลตฟอร์มบริการและคอลเซ็นเตอร์ ดูแลงานบุคคลและงานสนับสนุนครบวงจร': '依托服务平台与联络中心，提供全面的人事及运营支持。',
    '1,000+ โครงการ': '1,000+ 个项目',
    'ทีมวางแผนโครงการ': '项目规划团队',
    'มาจากบริษัท Fortune Global 500 เข้าใจทั้งภาคการผลิตดั้งเดิมและภาคบริการสมัยใหม่': '团队成员来自《财富》世界 500 强企业，熟悉传统制造业与现代服务业。',
    'CLIENT PORTFOLIO': '客户组合',
    'บริษัทจดทะเบียน': '上市公司',
    'Fortune Global 500': '《财富》世界 500 强',
    'ธุรกิจรูปแบบใหม่': '新经济企业',
    'รัฐวิสาหกิจจีน': '中国国有企业',
    'อื่น ๆ': '其他',
    'การบริหารความเสี่ยงและการปฏิบัติตามกฎหมาย': '风险管理与合规',
    'CROSS-BORDER COMPLIANCE': '跨境合规',
    'บริหารความเสี่ยงข้ามพรมแดน': '跨境风险管理',
    'ถูกต้องตามกฎหมายสองประเทศ': '符合两国法律要求',
    'ผสานความเชี่ยวชาญด้านการบริหารทรัพยากรบุคคลและการควบคุมความเสี่ยงของ Engma กับกฎหมายและประสบการณ์ปฏิบัติงานในไทย ช่วยธุรกิจจีนเชื่อมข้อกำหนดของทั้งสองประเทศ ระบุ ป้องกัน และบริหารความเสี่ยงได้ครบ ตั้งแต่สำนักงานใหญ่ในจีนถึงหน่วยงานในไทย': '结合 Engma 的人力资源与风险管控专长，以及泰国法律和本地运营经验，协助中国企业衔接两国要求，从中国总部到泰国团队全面识别、预防和管理风险。',
    'ผลงานของทีมกฎหมายและควบคุมความเสี่ยง Engma': 'Engma 法律与风险管控团队著作',
    'BOOK': '著作',
    'การบริหารแรงงานสัมพันธ์ — หลักการพิจารณาคดีและคดีตัวอย่าง': '《劳动关系管理——审判规则与指导案例》',
    'การบริหารทรัพยากรบุคคล — รวมกฎหมายและข้อบังคับล่าสุด': '《人力资源管理——最新法律法规汇编》',
    'THE ENGMA DIFFERENCE': 'ENGMA 的优势',
    'มากกว่าการส่งคน': '不止于人才派遣',
    'คือการส่งมอบผลลัพธ์': '更注重交付成果',
    'หนึ่งทีมดูแลตั้งแต่กฎหมาย การสรรหา ไปจนถึงการบริหารหน้างาน': '一支团队覆盖法律合规、人才招聘和现场管理。',
    'เปรียบเทียบผู้ให้บริการ': '服务商对比',
    'มิติเปรียบเทียบ': '对比维度',
    'บริษัทจัดหางานไทย': '泰国招聘公司',
    'บริษัท HR จากยุโรปและอเมริกา': '欧美人力资源公司',
    'รูปแบบบริการ': '服务模式',
    'เอาต์ซอร์ส + บริการธุรกิจ + ที่ปรึกษา ครบในจุดเดียว': '外包 + 商务服务 + 咨询，一站式服务',
    'ส่งแรงงานบลูคอลลาร์ระดับพื้นฐาน': '提供基础蓝领工人',
    'สรรหาและเฮดฮันต์ไวต์คอลลาร์ระดับสูง': '招聘及中高端白领猎聘',
    'การกำกับความเสี่ยง': '风险管控',
    'ทีมกฎหมายจีน–ไทยดูแลครบทุกขั้นตอน': '中泰法律团队全程跟进',
    'ดูแลกฎหมายแรงงานพื้นฐาน ไม่รองรับความเสี่ยงธุรกิจข้ามประเทศ': '仅提供基础劳动法支持，不覆盖跨境经营风险',
    'ดูแลเฉพาะขั้นตอนสรรหา ไม่รับผิดชอบการจ้างงานในไทย': '仅负责招聘流程，不承担在泰用工责任',
    'การทำงานจีน–ไทย': '中泰协同',
    'ทีมร่วมทุนจีน–ไทย ทรัพยากรสองฝั่งทำงานร่วมกันไร้รอยต่อ': '中泰合资团队，整合两地资源无缝协作',
    'ทีมท้องถิ่นล้วน ไม่มีทรัพยากรจีนและประสบการณ์ธุรกิจข้ามประเทศ': '纯本地团队，缺少中国资源及跨境业务经验',
    'สำนักงานใหญ่ระดับโลก แต่ลงพื้นที่ไทยได้จำกัด': '虽有全球总部，但在泰国的本地支持有限',
    'ทรัพยากรอุตสาหกรรม': '产业资源',
    'ทุนอุตสาหกรรมเกือบ 50 ปีของฝั่งไทย เชื่อมห่วงโซ่ยานยนต์ ผู้ผลิตรถ คลัสเตอร์ชิ้นส่วน และเครือข่ายภาครัฐ–ธุรกิจ': '依托泰方近 50 年产业积累，连接汽车产业链、整车厂、零部件集群及政商网络。',
    'มีเพียงแรงงานทั่วไปแบบกระจัดกระจาย': '仅有零散的普通劳动力资源',
    'ไม่มีทรัพยากรอุตสาหกรรมหลักในไทย': '缺少泰国本地核心产业资源',
    'การส่งมอบ': '交付能力',
    'สรรหา ฝึกอบรม บริหารหน้างาน และกำกับความเสี่ยง ครบทั้งห่วงโซ่': '覆盖招聘、培训、现场管理和风险管控全链条',
    'ส่งคนอย่างเดียว ไม่บริหารหน้างาน': '仅提供人员，不负责现场管理',
    'แนะนำประวัติและนัดสัมภาษณ์ ไม่ดูแลระหว่างทำงาน': '仅推荐简历并安排面试，不提供在职管理',
    'INDUSTRIES WE SERVE': '服务行业',
    'ลึกในอุตสาหกรรม': '深耕行业',
    'กว้างในโอกาส': '拓展机遇',
    'ประสบการณ์ดูแลลูกค้าใน 15 อุตสาหกรรม โซลูชันเริ่มจากบริบทจริงของธุรกิจ ไม่ใช่แพ็กเกจสำเร็จรูป': '服务覆盖 15 个行业。解决方案立足企业实际情况，而非套用固定模板。',
    '04 / HOW WE WORK': '04 / 服务流程',
    '6 ขั้นตอนมาตรฐาน': '六步标准流程',
    'จากโจทย์สู่ผลลัพธ์': '从需求到成果',
    'ทุกการร่วมงานมีจุดตรวจชัดเจน และการส่งมอบที่คาดการณ์ได้': '每个合作阶段都有明确检查点，确保交付可预期。',
    'วิเคราะห์ความต้องการ': '需求分析',
    'ลงพื้นที่ ทำความเข้าใจโครงสร้างคน จุดเสี่ยงด้านกฎหมาย และจังหวะช่วงพีกของการจ้างงาน': '实地了解人员结构、法律风险及用工旺季安排。',
    'ออกแบบโซลูชัน': '设计解决方案',
    'จับคู่บริการ 3 กลุ่ม ออกแบบชุด สรรหา + เอาต์ซอร์ส + ที่ปรึกษา พร้อมใบเสนอราคา': '组合三大类服务，设计招聘、外包与咨询方案并提供报价。',
    'ลงนามสัญญา': '签署合同',
    'กำหนดขอบเขตบริการ ความรับผิดชอบด้านนายจ้าง และเงื่อนไขความปลอดภัยข้อมูล': '明确服务范围、雇主责任及数据安全条款。',
    'เริ่มส่งมอบ': '启动交付',
    'ทีมเข้าพื้นที่ เชื่อมระบบ จัดคนเข้าทำงาน และตรวจรับตาม Milestone': '团队进驻、连接系统、安排人员到岗，并按里程碑验收。',
    'บริหารต่อเนื่อง': '持续运营',
    'ดูแลสรรหา จ่ายเงินเดือน ยื่นประกันสังคมและสวัสดิการตามกฎหมาย และแจ้งเตือนความเสี่ยง': '持续管理招聘、薪资、法定社保与福利，并及时提示风险。',
    'ประเมินและพัฒนา': '评估与优化',
    'ทบทวนผลด้านต้นทุน ประสิทธิภาพ และการปฏิบัติตามกฎหมาย เพื่อปรับแผนต่อเนื่อง': '复盘成本、效率及合规表现，持续优化方案。',
    'วัดอรุณราชวรารามราชวรมหาวิหาร กรุงเทพมหานคร': '曼谷郑王庙',
    'OUR COMMITMENT': '我们的承诺',
    'เพื่อสนับสนุนธุรกิจจีนทุกรายที่เข้ามาดำเนินธุรกิจในประเทศไทย': '为所有在泰国开展业务的中国企业提供支持与服务。',
    'ได้รับบริการด้านทรัพยากรบุคคลที่เชื่อถือได้และไว้วางใจได้': '获得可靠且值得信赖的人力资源服务。',
    'มืออาชีพ · เติบโตไปด้วยกัน · เคารพความหลากหลายทางวัฒนธรรม': '专业 · 共同成长 · 尊重多元文化',
    'ติดต่อสอบถาม 099 7824724': '咨询电话：+66 99 782 4724',
    'Professionalism · Mutual Prosperity · Cross-cultural Respect': '专业 · 共同繁荣 · 尊重多元文化',
    'ENGMA (THAILAND) COMPANY LIMITED': 'ENGMA (THAILAND) COMPANY LIMITED',
    'TEL 099 7824724': '电话 +66 99 782 4724',
    '© 2026 ENGMA THAILAND': '© 2026 ENGMA THAILAND',
    'Engma Thailand | บริการทรัพยากรบุคคลจีน-ไทย': 'Engma Thailand | 中泰人力资源服务',
    'พันธมิตรด้านบริการทรัพยากรบุคคลแบบครบวงจร เพื่อสนับสนุนธุรกิจจีนในการลงทุนและเติบโตอย่างยั่งยืนในประเทศไทย': '为中国企业在泰国投资与可持续发展提供一站式人力资源服务的合作伙伴。',
    '24 ปี': '24 年',
    '2 แสนคน+': '20 万人以上',
    '5 ล้านคน': '500 万人',
  },
};const services: Service[] = [
  {
    key: 'bpo', group: 'outsourcing', no: '01', title: 'บริหารกระบวนการธุรกิจ', en: 'BPO', image: '/assets/bpo.webp',
    intro: 'รับบริหารไลน์การผลิตแทนทั้งหมด ตั้งแต่สรรหา ฝึกอบรม จนถึงบริหารหน้างาน และรับผิดชอบต่อผลผลิต',
    challenges: ['ช่วงเริ่มผลิตขาดคนจำนวนมาก สรรหาเองไม่ทัน', 'วัฒนธรรมจีน–ไทยต่างกัน พนักงานลาออกสูง', 'กฎหมายแรงงานไทยเข้มงวด ความเสี่ยงสูง'],
    capabilities: ['บริหารทั้งไลน์และรับผิดชอบผลการผลิต', 'ส่งทีมบริหารสองภาษาจีน–ไทยเข้าวางมาตรฐาน', 'Engma (Thailand) เป็นนายจ้าง แยกความเสี่ยงด้านแรงงานออกจากลูกค้า'],
    value: ['ทีมหลักโฟกัส R&D และการขยายตลาด', 'รองรับกำลังคนที่ขึ้นลงช่วงเร่งการผลิต ส่งมอบได้สม่ำเสมอ', 'คิดค่าบริการตามผลลัพธ์ ต้นทุนคนผูกกับผลผลิต'],
  },
  {
    key: 'job', group: 'outsourcing', no: '02', title: 'เอาต์ซอร์สตามตำแหน่ง', en: 'JOB OUTSOURCING', image: '/assets/outsourcing.webp',
    intro: 'ดูแลพนักงานบลูคอลลาร์แทนบริษัท พร้อมบริการด้านการจ้างงานที่หน้างาน',
    challenges: ['จ้างบลูคอลลาร์เอง โครงสร้างคนใหญ่ ต้นทุนบริหารสูง', 'ช่องทางสรรหาในไทยกระจัดกระจาย หาคนจำนวนมากยาก', 'คำสั่งซื้อขึ้นลงตามฤดูกาล คนว่างงานในช่วงซบ'],
    capabilities: ['Engma (Thailand) รับหน้าที่นายจ้าง', 'ระดมคนผ่านช่องทางจีน–ไทย และดูแลงานบุคคลแทน', 'ทีมมืออาชีพดูแลอุบัติเหตุจากงานและข้อพิพาทแรงงาน ปรับจำนวนคนได้ยืดหยุ่น'],
    value: ['โครงสร้างคนกระชับ HR โฟกัสการพัฒนาองค์กรและกลยุทธ์คน', 'รอบสรรหาสั้นลง แผนผลิตไม่ติดปัญหาขาดคน', 'โอนความเสี่ยงการจ้างงาน เพิ่มความยืดหยุ่น โครงสร้างต้นทุนดีขึ้น'],
  },
  {
    key: 'staffing', group: 'outsourcing', no: '03', title: 'บุคลากรเทคนิคมืออาชีพ', en: 'STAFFING', image: '/assets/staffing.webp',
    intro: 'บริการเอาต์ซอร์สบุคลากรสายเทคนิคและวิชาชีพ ผ่านเครือข่ายบุคลากรจีน–ไทย',
    challenges: ['ต้องการช่างและวิศวกรมาก แต่คนในไทยมีไม่พอ', 'สรรหาตำแหน่งเทคนิคใช้เวลานาน กระทบแผนโครงการ', 'ความคาดหวังค่าจ้างของคนเก่งสูงกว่างบ เสี่ยงเสียคนสำคัญ'],
    capabilities: ['ใช้เครือข่ายบุคลากรจีน–ไทยจับคู่ผู้สมัครได้รวดเร็ว', 'เทียบค่าจ้างกับตลาด เจรจา และออกแบบแพ็กเกจตามบริบทไทย', 'ส่งผู้ประสานงานโครงการเทคนิคสองภาษา เชื่อมทีมข้ามประเทศ'],
    value: ['ลดเวลาหาคนตำแหน่งเทคนิคจากหลายเดือนเหลือหลักสัปดาห์', 'ไม่ต้องจ้างช่างระดับสูงจำนวนมากเอง ลดต้นทุนและความเสี่ยง', 'คนเก่งบรรจุเป็นพนักงานได้ก่อน ลดต้นทุนการลองผิดลองถูก'],
  },
  {
    key: 'hro', group: 'outsourcing', no: '04', title: 'บริหารงานบุคคลครบวงจร', en: 'HRO', image: '/assets/hro.webp',
    intro: 'รับดูแลงานบุคคลแทน ทั้งคำนวณเงินเดือน ยื่นและจ่ายประกันสังคม และงานบุคคลที่ต้องถูกต้องตามกฎหมายไทย',
    challenges: ['ไม่คุ้นกฎหมายแรงงานไทย ไม่ชัดเรื่องคำนวณเงินเดือน ประกันสังคม และภาษี', 'ความพึงพอใจพนักงานต่ำ ความเสี่ยงด้านการจ้างงานสูง', 'ไม่มีประสบการณ์รับตรวจแรงงานและประกันสังคม ถูกปรับโดยไม่ทันตั้งตัว'],
    capabilities: ['ดูแลเงินเดือน ประกันสังคม และภาษีครบทุกขั้นตอนตามกฎหมาย', 'จัดทำสัญญาและข้อบังคับตามกฎหมายไทย', 'วางขั้นตอนคำนวณและอนุมัติค่าล่วงเวลา วันลา และค่าชดเชย'],
    value: ['งานยื่นเงินเดือนและประกันสังคมไม่ผิดพลาด', 'สัญญาและระเบียบถูกกฎหมาย ข้อร้องเรียนและการลาออกลดลง', 'HR หลุดจากงานเอกสาร รับตรวจแรงงานได้อย่างมั่นใจ'],
  },
  {
    key: 'visa', group: 'business', no: '05', title: 'วีซ่าและใบอนุญาตทำงาน', en: 'VISA SERVICE', image: '/assets/visa.webp',
    intro: 'ยื่นขอโควตาวีซ่าทำงานและดูแลครบทุกขั้นตอน รวมถึงวีซ่าผู้ติดตามและการศึกษาของบุตร',
    challenges: ['ไม่เข้าใจนโยบายวีซ่าไทย ขั้นตอนขอโควตาซับซ้อน เอกสารเปลี่ยนบ่อย', 'วีซ่าล่าช้าและเอกสารยุ่งยาก กระทบโครงการและธุรกิจ', 'ไม่มีแผนสำหรับครอบครัวผู้ติดตามและการเรียนของบุตร'],
    capabilities: ['วางกลยุทธ์และรายการเอกสารตามคุณสมบัติบริษัทและตำแหน่ง', 'ดำเนินการโควตาวีซ่าทำงาน ต่ออายุ เปลี่ยนประเภท และขยายเวลาแทน', 'วางแผนวีซ่าผู้ติดตามและการศึกษาของบุตร'],
    value: ['ผู้บริหารจากจีนเข้าทำงานตรงเวลามากขึ้น ถูกปฏิเสธน้อยลง', 'ไม่ต้องมีเจ้าหน้าที่วีซ่าประจำ ต้นทุนบริหารลดลง', 'ครอบครัวลงหลักปักฐานได้ไม่กังวล ผู้บริหารอยู่ครบวาระ'],
  },
  {
    key: 'consulting', group: 'business', no: '06', title: 'ที่ปรึกษาการลงทุนและองค์กร', en: 'CONSULTING', image: '/assets/consulting.webp',
    intro: 'ที่ปรึกษาจุดเดียว ตั้งแต่จดทะเบียนบริษัท วีซ่า วางระบบงานบุคคล การบริหารการจ้างงาน จนถึงการกำกับความเสี่ยงตามกฎหมายไทย',
    challenges: ['ขาดภาพรวมเรื่องจดทะเบียน โครงสร้างหุ้น และสิทธิประโยชน์ทางภาษี', 'ช่วงเริ่มต้นต้องประสานสำนักงานกฎหมาย บัญชี และหน่วยงานรัฐพร้อมกัน', 'วิธีคิดจีน–ไทยต่างกันมาก ปรับตัวได้ยาก'],
    capabilities: ['ที่ปรึกษาจุดเดียวสำหรับธุรกิจจีนที่เข้ามาไทย รวบรวมทรัพยากรทุกฝ่าย', 'ช่วยออกแบบระบบค่าตอบแทน ผลงาน และระดับตำแหน่งแบบไทย', 'ชี้จุดเสี่ยงทุกสถานการณ์ ให้คำปรึกษาด้านนโยบายและช่วยลงมือจริง'],
    value: ['ตั้งต้นธุรกิจได้เร็วขึ้น วางโครงสร้างหุ้นและภาษีไว้ล่วงหน้า', 'ระบบงานบุคคลไทยเชื่อมกับการบริหารแบบจีนได้ราบรื่น', 'ได้สิทธิประโยชน์ BOI ราบรื่น บริหารความเสี่ยงได้จริง'],
  },
  {
    key: 'rpo', group: 'talent', no: '07', title: 'สรรหาแบบโครงการ', en: 'RPO', image: '/assets/rpo.webp',
    intro: 'สรรหาบุคลากรจำนวนมาก พร้อมบริการเฮดฮันต์ผู้บริหารระดับกลาง–สูงและตำแหน่งเทคนิคหลัก ตามความต้องการแต่ละช่วงของธุรกิจ',
    challenges: ['ช่องทางสรรหาในไทยกระจัดกระจาย หาคนจำนวนมากยาก', 'ไม่มีกระบวนการมาตรฐาน เกณฑ์คัดเลือกจีน–ไทยไม่ตรงกัน', 'บริษัทใหม่ในไทยยังไม่มีแบรนด์นายจ้าง ผู้สมัครตอบรับน้อย'],
    capabilities: ['ใช้ช่องทางจีน–ไทยรองรับการส่งมอบจำนวนมาก', 'วางกระบวนการสรรหา Job Profile และระบบประเมินเดียวกันทั้งสองฝั่ง', 'ใช้แบรนด์นายจ้างท้องถิ่นและเครือข่ายภาครัฐ–ธุรกิจเสริมความน่าสนใจ'],
    value: ['ปิดตำแหน่งจำนวนมากได้เร็ว เติมกำลังคนทันเวลา', 'หาคนตำแหน่งสำคัญได้แม่นยำ สร้างทีมบริหารและทีมเทคนิคได้เร็วขึ้น', 'แบรนด์นายจ้างในไทยแข็งแรงขึ้น ช่องทางสรรหาระยะยาวคล่องตัว'],
  },
  {
    key: 'education', group: 'talent', no: '08', title: 'อาชีวศึกษาและหลักสูตรร่วม', en: 'VOCATIONAL + SCHOOL', image: '/assets/education.webp',
    intro: 'ร่วมกับสถานศึกษาไทยฝึกทักษะเฉพาะทาง เตรียมคนที่ตรงมาตรฐานไลน์ผลิตไว้ล่วงหน้า และส่งต่อให้บริษัทได้ก่อน',
    challenges: ['ทักษะผู้จบการศึกษาไม่ตรงมาตรฐานไลน์ผลิต', 'ตั้งศูนย์ฝึกเองลงทุนสูง ใช้เวลานาน และขอรับรองในไทยยาก', 'กำลังคนทักษะไม่สม่ำเสมอ'],
    capabilities: ['ร่วมสถานศึกษาไทย ประสานการอนุมัติ เปิดห้องเรียนเฉพาะที่ฝังมาตรฐานไลน์ผลิต', 'ทำข้อตกลงส่งตัวกับสถานศึกษา ล็อกกำลังคนตั้งแต่ระหว่างเรียน', 'จัดแนะแนวในสถานศึกษาและพาเยี่ยมชมโรงงาน ดึงดูดคนเพิ่ม'],
    value: ['มีแหล่งกำลังคนทักษะที่มั่นคง โดยไม่ต้องลงทุนศูนย์ฝึกเอง', 'ช่วงพีก ระบบส่งตัวก่อนช่วยให้ได้คนต่อเนื่อง', 'แบรนด์นายจ้างและความร่วมมือกับสถานศึกษาแน่นแฟ้นขึ้น'],
  },
];

const groups = [
  { key: 'all', no: '00', label: 'ทั้งหมด', intro: '8 บริการใน 3 กลุ่ม ใช้แยกหรือผสมกันได้ ครอบคลุมทั้งห่วงโซ่การจ้างงานของธุรกิจ' },
  { key: 'outsourcing', no: '01', label: 'Outsourcing', intro: 'ส่งงานที่ไม่ใช่ธุรกิจหลักให้ Engma (Thailand) ดูแล หรือให้เราดูแลงานบุคคลและความเสี่ยงของตำแหน่งงาน เพื่อปรับโครงสร้างกำลังคนและต้นทุน — 4 บริการใช้แยกหรือผสมกันได้ ครอบคลุมทั้งห่วงโซ่การจ้างงาน' },
  { key: 'business', no: '02', label: 'Business Services', intro: 'งานสนับสนุนสำหรับธุรกิจจีนที่ตั้งฐานในไทย ปลดล็อกขั้นตอนกฎหมายและเอกสารช่วงตั้งโรงงาน — วีซ่าคู่กับที่ปรึกษา ครอบคลุมก่อน ระหว่าง และหลังเข้ามาทำธุรกิจในไทย' },
  { key: 'talent', no: '03', label: 'Talent Supply Chain', intro: 'ช่องทางจัดหาบุคลากรท้องถิ่นในไทย ตั้งแต่แรงงานจำนวนมากถึงผู้บริหารระดับสูง — จัดหาจำนวนมากควบคู่การสร้างคนระยะยาว รองรับการเร่งกำลังผลิตและแผนกำลังคน' },
];

const pillars = [
  ['01', 'Engma Group', 'ถ่ายทอดความเชี่ยวชาญด้าน HR และประสบการณ์บริหารโครงการ'],
  ['02', 'Thai Biz Panorama', 'ทรัพยากรอุตสาหกรรมท้องถิ่น และความสัมพันธ์ภาครัฐ–ธุรกิจไทย–จีน'],
  ['03', 'ทีมส่งมอบในไทย', 'ทีมท้องถิ่นที่ลงมือดูแลงานจริงในพื้นที่'],
  ['04', 'เคารพวัฒนธรรม', 'เคารพและสร้างสมดุลความแตกต่างทางวัฒนธรรมจีน–ไทย'],
];

const painPoints = [
  ['ตั้งต้นธุรกิจในไทยยาก', 'ไม่คุ้นนโยบาย กฎหมาย และระบบวีซ่าของไทย ช่วงเริ่มต้นจึงติดขั้นตอนเอกสารมาก'],
  ['สรรหาคนยาก', 'ช่องทางจำกัด ต้องการคนจำนวนมากในเวลาสั้น ขณะที่แรงงานทักษะมีไม่พอ'],
  ['บริหารไลน์ผลิตยาก', 'งานที่ไม่ใช่ธุรกิจหลักกินเวลา ขาดประสบการณ์จ้างงานในไทย ไลน์ผลิตไม่เสถียร'],
  ['คุมความเสี่ยงด้านกฎหมายยาก', 'ไม่คุ้นกฎหมายแรงงานและแนวปฏิบัติระหว่างนายจ้าง–ลูกจ้างไทย จึงมีความเสี่ยงแฝง'],
  ['ผสานวัฒนธรรมยาก', 'ระบบงาน ตรรกะธุรกิจ และวัฒนธรรมต่างกัน รูปแบบบริหารแบบจีนใช้ไม่ได้ผลเสมอไป'],
];

const focusSectors = [
  ['ยานยนต์พลังงานใหม่และชิ้นส่วนยานยนต์', 'บริษัทจีนเร่งตั้งโรงงานและขยายกำลังผลิตในไทย ต้องการคนมาก และต้องส่งมอบอย่างถูกกฎหมาย', ['BPO', 'Job Outsourcing']],
  ['อิเล็กทรอนิกส์อัจฉริยะและเซมิคอนดักเตอร์', 'ฐานการผลิตย้ายมาไทย ความต้องการสรรหาจำนวนมากและบุคลากรเทคนิคสูงขึ้น', ['Job Outsourcing', 'Staffing', 'RPO']],
  ['เศรษฐกิจดิจิทัล', 'บริษัทอินเทอร์เน็ตและ AI เร่งขยายฐานในไทย บุคลากรเทคนิคระดับสูงขาดแคลน', ['RPO', 'Headhunting', 'Visa']],
  ['โลจิสติกส์ คลังสินค้า และอีคอมเมิร์ซข้ามพรมแดน', 'การขนส่งข้ามแดนเติบโต ช่วงพีกและช่วงซบต่างกันมาก ต้องการการจ้างงานที่ยืดหยุ่น', ['BPO', 'RPO', 'Consulting']],
  ['อาหาร เกษตร และเศรษฐกิจชีวภาพ', 'บริษัทจีนลงทุนตั้งโรงงานในไทยต่อเนื่อง ต้องการเอาต์ซอร์สไลน์ผลิตและบริหารให้ถูกกฎหมาย', ['BPO', 'Job Outsourcing', 'HRO']],
] as const;

const industries = ['ยานยนต์และชิ้นส่วน', 'ขนส่งและโลจิสติกส์', 'เครื่องจักรกลหนัก', 'การสื่อสาร', 'การแพทย์และสุขภาพ', 'อิเล็กทรอนิกส์และเซมิคอนดักเตอร์', 'พลังงาน', 'IT และอินเทอร์เน็ต', 'อุปกรณ์การผลิต', 'เคมีภัณฑ์', 'สิ่งแวดล้อม', 'เกษตรอัจฉริยะ', 'ธนาคารและการเงิน', 'ค้าปลีก', 'สินค้าอุปโภคบริโภค'];

const advantageSides = [
  {
    mark: 'TH', title: 'จุดแข็งจากฝั่งไทย', partner: 'Thai Biz Panorama · Namyong Group',
    items: [
      ['01', 'Government Access', 'เชื่อมภาครัฐ–ธุรกิจโดยตรง', 'เปิดช่องทางประสานภาครัฐ ตีความนโยบาย และสื่อสารกับหน่วยงานกำกับได้ในจุดเดียว'],
      ['02', 'Risk Advisory', 'มองความเสี่ยงก่อนเกิด', 'ระบุความเสี่ยงด้านการจ้างงานล่วงหน้า เลี่ยงปัญหาการบริหารที่ไม่เข้ากับบริบทไทย'],
      ['03', 'Industry Gateway', 'เชื่อมอุตสาหกรรมและคนโดยตรง', 'ผ่าน Namyong เชื่อมผู้ผลิตรถยนต์โดยตรง ผ่าน Thai Biz Panorama เข้าถึงบุคลากรท้องถิ่น'],
    ],
  },
  {
    mark: 'CN', title: 'จุดแข็งจากฝั่งจีน', partner: 'Engma Group',
    items: [
      ['01', 'China Insight', 'เข้าใจธุรกิจจีนโดยไม่ต้องแปล', 'สั่งสมประสบการณ์บริการภาคอุตสาหกรรมกว่า 20 ปี เข้าใจความต้องการของบริษัทจีนได้ทันที'],
      ['02', 'Proven Delivery', 'ระบบส่งมอบที่พิสูจน์แล้ว', 'กระบวนการมาตรฐานที่ผ่านโครงการจริงจำนวนมาก และปรับตามกฎหมายไทยแล้ว'],
      ['03', 'Talent Platform', 'ฐานกำลังที่แข็งแรง', 'ฐานพนักงานส่งตัว 200,000 คน เสริมด้วยแพลตฟอร์มดิจิทัลของกลุ่ม'],
    ],
  },
];

const teamStats = [
  ['10–15 ปี', 'ทีมบริหารโครงการ', 'ประสบการณ์บริหารโครงการเอาต์ซอร์สขนาดใหญ่'],
  ['10–20 ปี', 'ทีมที่ปรึกษาผู้เชี่ยวชาญ', 'ประสบการณ์บริหารในบริษัท Fortune Global 500 และบริษัทบริการขนาดใหญ่'],
  ['100+ คน', 'ทีมบริการลูกค้า', 'แพลตฟอร์มบริการและคอลเซ็นเตอร์ ดูแลงานบุคคลและงานสนับสนุนครบวงจร'],
  ['1,000+ โครงการ', 'ทีมวางแผนโครงการ', 'มาจากบริษัท Fortune Global 500 เข้าใจทั้งภาคการผลิตดั้งเดิมและภาคบริการสมัยใหม่'],
];

const clientMix = [
  ['30%', 'บริษัทจดทะเบียน'], ['25%', 'Fortune Global 500'], ['20%', 'ธุรกิจรูปแบบใหม่'], ['15%', 'รัฐวิสาหกิจจีน'], ['10%', 'อื่น ๆ'],
];

const processSteps = [
  ['01', 'วิเคราะห์ความต้องการ', 'ลงพื้นที่ ทำความเข้าใจโครงสร้างคน จุดเสี่ยงด้านกฎหมาย และจังหวะช่วงพีกของการจ้างงาน'],
  ['02', 'ออกแบบโซลูชัน', 'จับคู่บริการ 3 กลุ่ม ออกแบบชุด สรรหา + เอาต์ซอร์ส + ที่ปรึกษา พร้อมใบเสนอราคา'],
  ['03', 'ลงนามสัญญา', 'กำหนดขอบเขตบริการ ความรับผิดชอบด้านนายจ้าง และเงื่อนไขความปลอดภัยข้อมูล'],
  ['04', 'เริ่มส่งมอบ', 'ทีมเข้าพื้นที่ เชื่อมระบบ จัดคนเข้าทำงาน และตรวจรับตาม Milestone'],
  ['05', 'บริหารต่อเนื่อง', 'ดูแลสรรหา จ่ายเงินเดือน ยื่นประกันสังคมและสวัสดิการตามกฎหมาย และแจ้งเตือนความเสี่ยง'],
  ['06', 'ประเมินและพัฒนา', 'ทบทวนผลด้านต้นทุน ประสิทธิภาพ และการปฏิบัติตามกฎหมาย เพื่อปรับแผนต่อเนื่อง'],
];

// หน่วย "แสน/ล้าน" ของไทยไม่ตรงกับหน่วยของอังกฤษและจีน ตัวเลขใน hero จึงต้องเปลี่ยนตามภาษา
const heroFigures: Record<Locale, { workforce: string; participants: string }> = {
  th: { workforce: '2', participants: '5' },
  en: { workforce: '200K+', participants: '5' },
  zh: { workforce: '20', participants: '500' },
};

export default function Home() {
  const locale = useSyncExternalStore(subscribeToLocale, getLocaleSnapshot, getServerLocaleSnapshot);
  const [activeGroup, setActiveGroup] = useState('all');
  const [activeService, setActiveService] = useState('bpo');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

  const t = useMemo(
    () => (text: string) => {
      if (locale === 'th') return text;
      const translated = translations[locale][text];
      if (translated) return translated;
      if (/[\u0E00-\u0E7F]/.test(text)) throw new Error(`Missing ${locale} translation: ${text}`);
      return text;
    },
    [locale],
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t('Engma Thailand | บริการทรัพยากรบุคคลจีน-ไทย');
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute('content', t('พันธมิตรด้านบริการทรัพยากรบุคคลแบบครบวงจร เพื่อสนับสนุนธุรกิจจีนในการลงทุนและเติบโตอย่างยั่งยืนในประเทศไทย'));
  }, [locale, t]);

  const visibleServices = useMemo(
    () => activeGroup === 'all' ? services : services.filter((service) => service.group === activeGroup),
    [activeGroup],
  );
  const selected = services.find((service) => service.key === activeService) ?? services[0];
  const selectedGroup = groups.find((group) => group.key === activeGroup) ?? groups[0];

  const chooseGroup = (key: string) => {
    setActiveGroup(key);
    const first = key === 'all' ? services[0] : services.find((service) => service.group === key);
    if (first) setActiveService(first.key);
  };

  return (
    <main>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="brand" href="#top" aria-label="Engma Thailand home">
          <img src={assetPath('/assets/engma-thailand-logo.png')} alt="Engma Thailand" />
        </a>
        <nav className={menuOpen ? 'is-open' : ''} aria-label={t('เมนูหลัก')}>
          <a href="#about" onClick={() => setMenuOpen(false)}>{t('เกี่ยวกับเรา')}</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>{t('บริการ')}</a>
          <a href="#sectors" onClick={() => setMenuOpen(false)}>{t('อุตสาหกรรม')}</a>
          <a href="#advantages" onClick={() => setMenuOpen(false)}>{t('จุดแข็ง')}</a>
          <a href="#process" onClick={() => setMenuOpen(false)}>{t('ขั้นตอน')}</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>{t('ติดต่อเรา')}</a>
        </nav>
        <div className="header-actions">
          <div className="language-switcher">
            <button className="language-toggle" type="button" aria-label={t('เลือกภาษา')} aria-expanded={languageMenuOpen} aria-controls="language-menu" onClick={() => setLanguageMenuOpen(!languageMenuOpen)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></svg>
              <span>{locale.toUpperCase()}</span>
            </button>
            {languageMenuOpen && (
              <div className="language-menu" id="language-menu" aria-label={t('ภาษา')}>
                {([['th', 'ไทย'], ['zh', '中文'], ['en', 'English']] as const).map(([code, label]) => (
                  <button type="button" key={code} aria-current={locale === code ? 'true' : undefined} onClick={() => { saveLocale(code); setLanguageMenuOpen(false); }}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <a className="header-cta" href={assetPath('/job.html')}>{t('ร่วมงานกับเรา')} <span>↗</span></a>
        </div>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={t('เปิดเมนู')} aria-expanded={menuOpen}>
          <span /><span />
        </button>
      </header>

      <section className="hero" id="top">
        <img className="hero-image" src={assetPath(images.hero)} alt={t('ทิวทัศน์กรุงเทพมหานครยามเย็น')} />
        <div className="hero-shade" />
        <div className="hero-grid" />
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="hero-content">
          <p className="eyebrow"><span /> {t('ENGMA THAILAND · PEOPLE / BUSINESS / BEYOND')}</p>
          <h1>{t('บริการ HR ครบวงจร')}<br />{t('สำหรับ')}<span>{t('ธุรกิจจีนในไทย')}</span></h1>
          <p className="hero-copy">{t('สรรหาบุคลากร เอาต์ซอร์สไลน์ผลิต งานเงินเดือนและประกันสังคม วีซ่า และที่ปรึกษาการลงทุน')}<br />{t('ครบในที่เดียว โดยทีมร่วมทุนจีน–ไทย ที่เข้าใจทั้งกฎหมายและวัฒนธรรมของสองประเทศ')}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#services">{t('สำรวจบริการ')} <span>↓</span></a>
            <a className="button button-ghost" href="#about"><i className="play">▶</i> {t('รู้จัก Engma Thailand')}</a>
          </div>
        </div>
        <div className="hero-rail" aria-label={t('สถิติสำคัญ')}>
          <div><strong>24<span>{t('ปี')}</span></strong><small>{t('นับตั้งแต่ก่อตั้ง ENGMA Group')}</small></div>
          <div><strong>{heroFigures[locale].workforce}<span>{t('แสนคน+')}</span></strong><small>{t('พนักงานที่ปฏิบัติงานประจำต่างประเทศทั่วโลก')}</small></div>
          <div><strong>280<span className="plus">+</span><span>{t('สาขา')}</span></strong><small>{t('สาขาทั่วโลก')}</small></div>
          <div><strong>{heroFigures[locale].participants}<span>{t('ล้านคน+')}</span></strong><small>{t('ผู้ผ่านการฝึกอบรมและได้รับการจัดหางานสะสม')}</small></div>
        </div>
        <a className="scroll-cue" href="#about" aria-label={t('เลื่อนไปส่วนถัดไป')}><span /> {t('SCROLL TO EXPLORE')}</a>
      </section>

      <section className="intro section" id="about">
        <div className="section-heading">
          <p className="section-kicker">{t('01 / ABOUT ENGMA THAILAND')}</p>
          <h2 className="intro-title" data-locale={locale}>
            <span>{t('ความเชี่ยวชาญ')}</span>
            <span className="intro-title-emphasis">{t('ด้าน')}</span>
            <span>{t('เชื่อมกับพลังท้องถิ่นไทย')}</span>
          </h2>
        </div>
        <div className="intro-copy">
          <p className="lead">{t('Engma (Thailand) เป็นบริษัทร่วมทุนระหว่าง Engma Group และ Thai Biz Panorama ผู้ให้บริการ HR สำหรับธุรกิจจีนที่ขยายสู่ต่างประเทศโดยเฉพาะ มีรากฐานที่หลอมรวมวัฒนธรรมจีนและไทยไว้ด้วยกัน')}</p>
          <a className="text-link" href="#shareholders">{t('รู้จักสองผู้ถือหุ้น')} <span>↘</span></a>
        </div>
      </section>

      <section className="pillars section" aria-label={t('ระบบสนับสนุนสี่ด้าน')}>
        <div className="pillars-grid">
          {pillars.map(([no, title, copy]) => (
            <article key={no}><span>{no}</span><h3>{t(title)}</h3><p>{t(copy)}</p></article>
          ))}
        </div>
        <div className="mission">
          <div>
            <small>{t('OUR MISSION')}</small>
            <blockquote>{t('ผสานพลังภูมิปัญญาจีน–ไทย ด้วยบริการ HR ที่เชื่อถือได้ เคียงข้างทุกธุรกิจในการปักหลัก เติบโต และก้าวสู่ความสำเร็จในประเทศไทยอย่างมั่นใจและไร้กังวล')}</blockquote>
          </div>
          <div>
            <small>{t('OUR VALUES')}</small>
            <ul>
              <li><b>01</b>{t('ความเป็นมืออาชีพ')}</li>
              <li><b>02</b>{t('ร่วมกันเติบโตอย่างยั่งยืน')}</li>
              <li><b>03</b>{t('เคารพความต่างทางวัฒนธรรม')}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="shareholders" id="shareholders">
        <article className="shareholder-card shareholder-thai">
          <img src={assetPath(images.taiding)} alt={t('ท่าเรือและเครือข่ายธุรกิจของ Namyong Group')} />
          <div className="card-overlay" />
          <div className="shareholder-content">
            <p>{t('THAI SHAREHOLDER')}</p>
            <h3>Thai Biz Panorama</h3>
            <p className="description">{t('ผู้ดำเนินงานเชิงลึกด้านความสัมพันธ์ภาครัฐ–ธุรกิจไทย–จีน องค์กรสื่อสารครบวงจรในเครือ Namyong Group ที่เน้นงานสื่อ ประชาสัมพันธ์ และกิจกรรมวัฒนธรรม–การศึกษา')}</p>
            <ul className="shareholder-points">
              <li>{t('ผู้จัดทำนิตยสารเศรษฐกิจการค้ารายเดือนสองภาษาไทย–จีน 《东盟博览》')}</li>
              <li>{t('ประสานงานกับหน่วยงานภาครัฐได้ เป็นสะพานเชื่อมสู่ประเทศไทย')}</li>
              <li>{t('เชื่อมต่อหอการค้า สมาคม และทรัพยากรภาคอุตสาหกรรม')}</li>
            </ul>
            <div className="micro-stats"><span><b>2016</b>{t('ก่อตั้ง')}</span><span><b>1974</b>Namyong Group</span><span><b>#2</b>{t('ท่าเรือ RoRo ในเอเชีย')}</span><span><b>{t('1.5M+')}</b>{t('คันส่งออกต่อปี')}</span></div>
          </div>
        </article>
        <article className="shareholder-card shareholder-china">
          <img src={assetPath(images.engmaGroup)} alt={t('อุตสาหกรรมที่ Engma ให้บริการ')} />
          <div className="card-overlay" />
          <div className="shareholder-content">
            <p>{t('CHINESE SHAREHOLDER')}</p>
            <h3>Engma Group</h3>
            <p className="description">{t('ผู้ให้บริการด้านทรัพยากรบุคคลชั้นนำของจีน ครอบคลุมการให้บริการแก่ภาคอุตสาหกรรมการผลิต ภาคบริการ ธุรกิจอินเทอร์เน็ต เทคโนโลยีสารสนเทศ (IT) ธุรกิจการเงิน และรัฐวิสาหกิจ')}</p>
            <ul className="shareholder-points">
              <li>{t('เป็นบริษัทจีนแห่งแรกที่ได้รับสถานะสมาชิกองค์กรระดับโลกของ World Employment Confederation (WEC)')}</li>
              <li>{t('ได้รับการจัดอันดับให้อยู่ใน TOP 10 แบรนด์ผู้ให้บริการด้านทรัพยากรบุคคลชั้นนำของจีนอย่างต่อเนื่องหลายปี')}</li>
              <li>{t('มีลูกค้าองค์กรกว่า 5,700 แห่ง')}</li>
            </ul>
            <div className="micro-stats"><span><b>2002</b>{t('ก่อตั้ง')}</span><span><b>90+</b>{t('เมืองในจีน')}</span><span><b>240+</b>{t('สาขา')}</span><span><b>5,700+</b>{t('ลูกค้าองค์กร')}</span></div>
          </div>
        </article>
      </section>

      <section className="numbers section" aria-label={t('ข้อมูลสำคัญของกลุ่ม Engma')}>
        <div className="numbers-title"><p className="section-kicker">{t('ENGMA GROUP AT A GLANCE')}</p><h2>{t('ความเชื่อมั่น')}<br />{t('ที่วัดผลได้')}</h2><small>{t('ข้อมูล ณ มกราคม 2026')}</small></div>
        {[
          ['1,200+', 'ทีมบริหารมืออาชีพ'], ['250,000', 'บุคลากรที่ฝึกอบรมและจัดหาต่อปี'], ['5M', 'คนที่ฝึกอบรมและจัดหางานสะสม'],
          ['200,000+', 'พนักงานที่ส่งตัวไปประจำ'], ['5,700+', 'ลูกค้าองค์กร'], ['30+', 'รางวัลระดับประเทศ'],
          ['Top 8', 'แบรนด์บริการ HR จีน ปี 2026'], ['10.2B', 'รายได้กลุ่มต่อปี (หยวน)'], ['427M', 'ภาษีที่กลุ่มจ่ายต่อปี (หยวน)'],
        ].map(([value, label]) => <div className="number-item" key={label}><strong>{t(value)}</strong><span>{t(label)}</span></div>)}
      </section>

      <section className="pain-section">
        <div className="pain-photo"><img src={assetPath(images.pain)} alt={t('กรุงเทพมหานคร ศูนย์กลางธุรกิจของประเทศไทย')} /></div>
        <div className="pain-content">
          <p className="section-kicker light">{t('5 CHALLENGES IN THAILAND')}</p>
          <h2>{t('5 โจทย์ยาก')}<br />{t('ของธุรกิจจีนในไทย')}</h2>
          <div className="pain-list">
            {painPoints.map(([title, copy], index) => (
              <div key={title}><b>0{index + 1}</b><span><strong>{t(title)}</strong><small>{t(copy)}</small></span><i>↗</i></div>
            ))}
          </div>
        </div>
      </section>

      <section className="services section" id="services">
        <div className="section-heading services-heading">
          <div><p className="section-kicker">{t('02 / WHAT WE DO')}</p><h2>{t('3 กลุ่มบริการ')}<br />{t('แก้โจทย์ธุรกิจครบวงจร')}</h2></div>
          <p>{t('ตั้งแต่การสรรหาและจ้างงาน ไปจนถึงบริหารไลน์ผลิต วีซ่า ที่ปรึกษา และการสร้างกำลังคนระยะยาว')}</p>
        </div>
        <div className="group-tabs" role="tablist" aria-label={t('กลุ่มบริการ')}>
          {groups.map((group) => (
            <button key={group.key} role="tab" aria-selected={activeGroup === group.key} className={activeGroup === group.key ? 'active' : ''} onClick={() => chooseGroup(group.key)}>
              <small>{group.no}</small>{t(group.label)}
            </button>
          ))}
        </div>
        <p className="group-intro">{t(selectedGroup.intro)}</p>
        <div className="service-explorer">
          <div className="service-nav">
            {visibleServices.map((service) => (
              <button key={service.key} className={activeService === service.key ? 'active' : ''} onClick={() => setActiveService(service.key)}>
                <span>{service.no}</span><div><b>{t(service.title)}</b><small>{service.en}</small></div><i>↗</i>
              </button>
            ))}
          </div>
          <article className="service-feature" key={selected.key}>
            <div className="service-visual"><img src={assetPath(selected.image)} alt={t(selected.title)} /><span>{selected.en}</span></div>
            <div className="service-detail">
              <p className="detail-no">{t('SERVICE')} / {selected.no}</p>
              <h3>{t(selected.title)}</h3>
              <p className="service-intro">{t(selected.intro)}</p>
              <div className="detail-columns">
                <div><b>{t('โจทย์ธุรกิจ')}</b>{selected.challenges.map((item) => <span key={item}>— {t(item)}</span>)}</div>
                <div><b>{t('สิ่งที่เราทำ')}</b>{selected.capabilities.map((item) => <span key={item}>— {t(item)}</span>)}</div>
                <div><b>{t('คุณค่าที่ได้รับ')}</b>{selected.value.map((item) => <span key={item}>— {t(item)}</span>)}</div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="focus section" id="sectors">
        <div className="section-heading">
          <div><p className="section-kicker">{t('FOCUS SECTORS')}</p><h2>{t('5 อุตสาหกรรม')}<br />{t('ที่เราโฟกัส')}</h2></div>
          <p>{t('อุตสาหกรรมที่บริษัทจีนเข้ามาลงทุนในไทยมากที่สุด พร้อมบริการหลักที่ตอบโจทย์แต่ละกลุ่ม')}</p>
        </div>
        <div className="focus-grid">
          {focusSectors.map(([title, trend, products], index) => (
            <article key={title}>
              <span>0{index + 1}</span>
              <h3>{t(title)}</h3>
              <p>{t(trend)}</p>
              <small>{t('บริการหลัก')}</small>
              <ul>{products.map((product) => <li key={product}>{t(product)}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="advantages section" id="advantages">
        <div className="section-heading advantages-heading">
          <div><p className="section-kicker">{t('03 / WHY US')}</p><h2>{t('ความได้เปรียบ')}<br />{t('จากผู้ถือหุ้นสองประเทศ')}</h2></div>
          <p>{t('ประสบการณ์ระดับกลุ่มบริษัทจากจีน ผสานเครือข่ายท้องถิ่นของไทย ให้ทุกการขยายธุรกิจเดินหน้าได้เร็วและปลอดภัยกว่า')}</p>
        </div>
        {advantageSides.map((side) => (
          <div key={side.mark}>
            <div className="advantage-side"><b>{side.mark}</b><div><span>{t(side.title)}</span><small>{t(side.partner)}</small></div></div>
            <div className="advantages-grid">
              {side.items.map(([no, en, title, copy]) => (
                <article key={no}><span>{no}</span><small>{t(en)}</small><h3>{t(title)}</h3><p>{t(copy)}</p><i>↗</i></article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="resource-band">
        <img src={assetPath(images.resources)} alt={t('โรงงานสมัยใหม่ในประเทศไทย')} />
        <div className="resource-shade" />
        <div className="resource-copy"><p className="section-kicker light">{t('TALENT INFRASTRUCTURE · รวมจีน–ไทย')}</p><h2>{t('ทรัพยากรจีน–ไทย')}<br />{t('พร้อมส่งมอบอย่างเสถียร')}</h2></div>
        <div className="resource-stats">
          {[['200+', 'สถานศึกษาพันธมิตร'], ['100+', 'พันธมิตรจัดหาทรัพยากร'], ['4', 'ฐานส่งมอบทรัพยากรเฉพาะทาง'], ['200K', 'ข้อมูลพนักงานและเครือข่ายสรรหาตรง']].map(([value, label]) => <div key={label}><strong>{t(value)}</strong><span>{t(label)}</span></div>)}
        </div>
      </section>

      <section className="local section">
        <div className="local-image"><img src={assetPath(images.localResources)} alt={t('ทิวทัศน์กรุงเทพมหานครและพระพุทธรูปในเมือง')} /></div>
        <div className="local-copy">
          <p className="section-kicker">{t('LOCAL NETWORK')}</p>
          <h2>{t('ทรัพยากรท้องถิ่น')}<br />{t('เชื่อมต่อได้รวดเร็ว')}</h2>
          <p>{t('อาศัยทรัพยากรที่ Thai Biz Panorama และ Namyong Group สั่งสมในไทย ช่วยให้ธุรกิจเข้าใจสภาพแวดล้อมอุตสาหกรรมไทย และเชื่อมต่อนิคมอุตสาหกรรม บริษัท บุคลากร และหน่วยงานบริการที่เกี่ยวข้องตามความต้องการจริง ลดเวลาและต้นทุนในการเริ่มหาทรัพยากรจากศูนย์')}</p>
          <div className="local-note">
            <b>Namyong Group</b>
            <p>{t('กลุ่มธุรกิจหลากหลายของไทย ก่อตั้งปี 1974 ครอบคลุมขนส่งทางเรือและโลจิสติกส์ การค้า สื่อ การแพทย์ และพลังงาน เป็นเจ้าของท่าเรือ RoRo สำหรับรถยนต์โดยเฉพาะ อันดับ 4 ของโลก อันดับ 2 ของเอเชีย และแห่งเดียวในไทย เป็นศูนย์กลางสำคัญของการส่งออกและความร่วมมือเศรษฐกิจจีน–ไทย')}</p>
            <div className="local-stats"><span><strong>{t('52 ปี')}</strong>{t('ประสบการณ์')}</span><span><strong>5</strong>{t('กลุ่มธุรกิจหลัก')}</span><span><strong>{t('1.5M+')}</strong>{t('รถยนต์ส่งออกต่อปี')}</span></div>
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="team-inner section">
          <div className="team-image"><img src={assetPath(images.team)} alt={t('ทีมงานร่วมมือกันในโรงงาน')} /></div>
          <div className="team-copy">
            <p className="section-kicker light">{t('EXPERIENCED TEAM')}</p>
            <h2>{t('ทีมงานมากประสบการณ์')}<br />{t('ลงมือได้จริง')}</h2>
            <div className="team-list">
              {teamStats.map(([value, title, copy]) => (
                <div key={title}><strong>{t(value)}</strong><p><b>{t(title)}</b><span>{t(copy)}</span></p></div>
              ))}
            </div>
            <div className="client-mix">
              <p className="section-kicker light">{t('CLIENT PORTFOLIO')}</p>
              <div className="client-grid">
                {clientMix.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{t(label)}</span></div>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="expertise section">
        <div className="expertise-image"><img src={assetPath(images.compliance)} alt={t('การบริหารความเสี่ยงและการปฏิบัติตามกฎหมาย')} /><div><span>CN</span><i>×</i><span>TH</span></div></div>
        <div className="expertise-copy"><p className="section-kicker">{t('CROSS-BORDER COMPLIANCE')}</p><h2>{t('บริหารความเสี่ยงข้ามพรมแดน')}<br />{t('ถูกต้องตามกฎหมายสองประเทศ')}</h2><p>{t('ผสานความเชี่ยวชาญด้านการบริหารทรัพยากรบุคคลและการควบคุมความเสี่ยงของ Engma กับกฎหมายและประสบการณ์ปฏิบัติงานในไทย ช่วยธุรกิจจีนเชื่อมข้อกำหนดของทั้งสองประเทศ ระบุ ป้องกัน และบริหารความเสี่ยงได้ครบ ตั้งแต่สำนักงานใหญ่ในจีนถึงหน่วยงานในไทย')}</p>
          <div className="books">
            <small>{t('ผลงานของทีมกฎหมายและควบคุมความเสี่ยง Engma')}</small>
            <div><i>{t('BOOK')}</i><p><b>《劳动关系管理——审判规则与指导案例》</b>{locale !== 'zh' && <span>{t('การบริหารแรงงานสัมพันธ์ — หลักการพิจารณาคดีและคดีตัวอย่าง')}</span>}</p></div>
            <div><i>{t('BOOK')}</i><p><b>《人力资源管理——最新法律法规汇编》</b>{locale !== 'zh' && <span>{t('การบริหารทรัพยากรบุคคล — รวมกฎหมายและข้อบังคับล่าสุด')}</span>}</p></div>
          </div>
        </div>
      </section>

      <section className="comparison section">
        <div className="comparison-head"><div><p className="section-kicker">{t('THE ENGMA DIFFERENCE')}</p><h2>{t('มากกว่าการส่งคน')}<br />{t('คือการส่งมอบผลลัพธ์')}</h2></div><p>{t('หนึ่งทีมดูแลตั้งแต่กฎหมาย การสรรหา ไปจนถึงการบริหารหน้างาน')}</p></div>
        <div className="comparison-table" role="table" aria-label={t('เปรียบเทียบผู้ให้บริการ')}>
          <div className="table-row table-header" role="row"><span>{t('มิติเปรียบเทียบ')}</span><strong>Engma (Thailand)</strong><span>{t('บริษัทจัดหางานไทย')}</span><span>{t('บริษัท HR จากยุโรปและอเมริกา')}</span></div>
          {[
            ['รูปแบบบริการ', 'เอาต์ซอร์ส + บริการธุรกิจ + ที่ปรึกษา ครบในจุดเดียว', 'ส่งแรงงานบลูคอลลาร์ระดับพื้นฐาน', 'สรรหาและเฮดฮันต์ไวต์คอลลาร์ระดับสูง'],
            ['การกำกับความเสี่ยง', 'ทีมกฎหมายจีน–ไทยดูแลครบทุกขั้นตอน', 'ดูแลกฎหมายแรงงานพื้นฐาน ไม่รองรับความเสี่ยงธุรกิจข้ามประเทศ', 'ดูแลเฉพาะขั้นตอนสรรหา ไม่รับผิดชอบการจ้างงานในไทย'],
            ['การทำงานจีน–ไทย', 'ทีมร่วมทุนจีน–ไทย ทรัพยากรสองฝั่งทำงานร่วมกันไร้รอยต่อ', 'ทีมท้องถิ่นล้วน ไม่มีทรัพยากรจีนและประสบการณ์ธุรกิจข้ามประเทศ', 'สำนักงานใหญ่ระดับโลก แต่ลงพื้นที่ไทยได้จำกัด'],
            ['ทรัพยากรอุตสาหกรรม', 'ทุนอุตสาหกรรมเกือบ 50 ปีของฝั่งไทย เชื่อมห่วงโซ่ยานยนต์ ผู้ผลิตรถ คลัสเตอร์ชิ้นส่วน และเครือข่ายภาครัฐ–ธุรกิจ', 'มีเพียงแรงงานทั่วไปแบบกระจัดกระจาย', 'ไม่มีทรัพยากรอุตสาหกรรมหลักในไทย'],
            ['การส่งมอบ', 'สรรหา ฝึกอบรม บริหารหน้างาน และกำกับความเสี่ยง ครบทั้งห่วงโซ่', 'ส่งคนอย่างเดียว ไม่บริหารหน้างาน', 'แนะนำประวัติและนัดสัมภาษณ์ ไม่ดูแลระหว่างทำงาน'],
          ].map((row) => <div className="table-row" role="row" key={row[0]}>{row.map((cell, index) => index === 1 ? <strong key={cell}>{t(cell)}<i>✓</i></strong> : <span key={cell}>{t(cell)}</span>)}</div>)}
        </div>
      </section>

      <section className="industry-section">
        <div className="industry-copy"><p className="section-kicker light">{t('INDUSTRIES WE SERVE')}</p><h2>{t('ลึกในอุตสาหกรรม')}<br />{t('กว้างในโอกาส')}</h2><p>{t('ประสบการณ์ดูแลลูกค้าใน 15 อุตสาหกรรม โซลูชันเริ่มจากบริบทจริงของธุรกิจ ไม่ใช่แพ็กเกจสำเร็จรูป')}</p></div>
        <div className="industry-marquee" aria-label={t('อุตสาหกรรมที่ให้บริการ')}>
          {[...industries, ...industries].map((industry, index) => <span key={`${industry}-${index}`}><i>{String((index % industries.length) + 1).padStart(2, '0')}</i>{t(industry)}</span>)}
        </div>
      </section>

      <section className="process-section" id="process">
        <div className="process-bg"><img src={assetPath(images.process)} alt={t('สำนักงานและทีมปฏิบัติการของ Engma')} /></div>
        <div className="process-content section"><p className="section-kicker light">{t('04 / HOW WE WORK')}</p><div className="process-head"><h2>{t('6 ขั้นตอนมาตรฐาน')}<br />{t('จากโจทย์สู่ผลลัพธ์')}</h2><p>{t('ทุกการร่วมงานมีจุดตรวจชัดเจน และการส่งมอบที่คาดการณ์ได้')}</p></div>
          <div className="process-line">{processSteps.map(([no, title, copy]) => <article key={no}><span>{no}</span><div className="process-dot" /><h3>{t(title)}</h3><p>{t(copy)}</p></article>)}</div>
        </div>
      </section>

      <section className="closing" id="contact">
        <img src={assetPath(images.closing)} alt={t('วัดอรุณราชวรารามราชวรมหาวิหาร กรุงเทพมหานคร')} />
        <div className="closing-shade" />
        <div className="closing-content"><p>{t('OUR COMMITMENT')}</p><h2>{t('เพื่อสนับสนุนธุรกิจจีนทุกรายที่เข้ามาดำเนินธุรกิจในประเทศไทย')}<br />{t('ได้รับบริการด้านทรัพยากรบุคคลที่เชื่อถือได้และไว้วางใจได้')}</h2><p className="closing-values">{t('มืออาชีพ · เติบโตไปด้วยกัน · เคารพความหลากหลายทางวัฒนธรรม')}</p><div><a className="button button-primary" href="tel:+66997824724">{t('ติดต่อสอบถาม 099 7824724')} <span>↗</span></a><a className="button button-ghost" href="mailto:info@engma.co.th">info@engma.co.th</a></div></div>
      </section>

      <footer>
        <div className="footer-brand"><img src={assetPath('/assets/engma-thailand-logo.png')} alt="Engma Thailand" /><p>{t('Professionalism · Mutual Prosperity · Cross-cultural Respect')}</p></div>
        <div className="footer-links"><a href="#about">{t('เกี่ยวกับเรา')}</a><a href="#services">{t('บริการ')}</a><a href="#sectors">{t('อุตสาหกรรม')}</a><a href="#advantages">{t('จุดแข็ง')}</a><a href="#process">{t('ขั้นตอน')}</a><a href="#contact">{t('ติดต่อเรา')}</a></div>
        <div className="footer-end"><span>{t('ENGMA (THAILAND) COMPANY LIMITED')}</span><span><a href="tel:+66997824724">{t('TEL 099 7824724')}</a> · <a href="mailto:info@engma.co.th">info@engma.co.th</a></span><span>{t('© 2026 ENGMA THAILAND')}</span></div>
      </footer>
    </main>
  );
}
