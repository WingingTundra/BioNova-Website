import {registerStudyV5} from './backend/studyV5.ts'
import {matchesScope} from './backend/accessV5.ts'
import {registerExamsV5} from './backend/examsV5.ts'
import {registerPlansV5} from './backend/plansV5.ts'
import {registerAuthV5} from './backend/authV5.ts'
import {AttendanceStore,registerAttendanceV5} from './backend/attendanceV5.ts'
import {registerOperationsV5} from './backend/operationsV5.ts'
import {canSeeNotification} from './backend/notificationAudience.ts'
import {automaticSmsEnabled,captureNotificationSms,createNotificationSmsWorker,registerAutomaticSms} from './backend/notificationSms.ts'
import {registerTeamCms} from './backend/teamCms.ts'
import {registerSms} from './backend/sms.ts'
import {registerAdminActions} from './backend/adminActions.ts'
import {canAdmin,adminRequestDenied,adminScopes} from './src/lib/adminPermissions.ts'
import {normalizeBankDetails} from './src/lib/bankDetails.ts'
import {registerLearning} from './backend/learning.ts'
import {validContactMessage} from './backend/contactValidation.ts'
import {retireStudentMessenger} from './backend/retiredMessenger.ts'
import {squareImageError,squareBytesError,podcastDurationError} from './backend/mediaValidation.ts'
import {sealCore,openCore} from './backend/v3Vault.ts';
import {registerReleaseV3} from './backend/releaseV3.ts';
import {registerPlatformV3} from './backend/platformV3.ts';
import {configureQuestionTaxonomy} from './src/lib/questionBank.ts';
import {researchCoverError, researchCoverBytesError} from './backend/researchImages.ts';
import {researchEditorialError, withResearchAuthor, researchKeywords, researchKeywordError, keywordKey} from './src/lib/researchEditorial.ts';
import {OWNER_EMAIL,randomPassword,validEmail,validPassword,requestIp,bootstrapStaff,migrateV2,migrateChatFiles,registerV2Routes} from './backend/productionV2.ts';
import 'dotenv/config';
import { FullBackups } from './backend/backups.ts';
import { saveUpload, dataUrlUpload, localAsset, validateFileReferences } from './backend/storage.ts';
import { USER_ROLES } from './backend/roles.ts';
import { questionOrgans, normalizeText } from './src/lib/questionBank.ts';
import { subscriptionPlans, collectionScopes, questionAccess, activateQuestionSubscription, QUESTION_SERVICE_PREFIX } from './backend/questionAccess.ts';
import { QuestionStore, QuestionError } from './backend/questionStore.ts';
import { hashPassword, verifyPassword, digestToken, demoMode, safeUser } from './backend/security.ts';
import { clearDemoData } from './backend/demo.ts';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
const INITIAL_DEPARTMENT_RESOURCES = [
  {
    id: 'res-nursing-aortic-coarctation',
    slug: 'aortic-coarctation',
    title: 'کوآرکتاسیون آئورت: راهنمای جامع پاتوفیزیولوژی، ارزیابی بالینی و تدابیر پرستاری',
    subtitle: 'بررسی بالینی بر اساس فصول قلب و عروق کتاب برونر و سودارث (Brunner & Suddarth)',
    summary: 'کوآرکتاسیون آئورت (Coarctation of the Aorta) یکی از نقایص مادرزادی شایع قلبی-عروقی است که با تنگی موضعی مجرای آئورت در نزدیکی لیگامان شریانی مشخص می‌گردد. این راهنما پاتوفیزیولوژی، تظاهرات مشخصه (اختلاف فشار خون اندام فوقانی و تحتانی)، اولویت‌های مراقبت پرستاری و تدابیر قبل و بعد از عمل جراحی/آنژیوپلاستی را تبیین می‌نماید.',
    department: 'nursing',
    bodySystem: 'cardiovascular',
    resourceType: 'disease_education',
    intendedAudience: 'professional',
    readTimeMinutes: 8,
    primarySource: "Brunner & Suddarth's Textbook of Medical-Surgical Nursing (15th Edition), Chapter: Assessment and Management of Patients with Vascular Disorders and Congenital Heart Anomalies.",
    reviewer: 'شورای علمی بایونوا',
    reviewStatus: 'reviewed',
    publicationStatus: 'published',
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-23T12:00:00.000Z',
    tags: ['پرستاری برونر', 'قلب و عروق', 'کوآرکتاسیون آئورت', 'نقص مادرزادی', 'مراقبت ویژه'],
    authorName: 'دپارتمان آموزش پرستاری بالینی بایونوا',
    sections: [
      {
        id: 'sec-1',
        title: '۱. تعریف و پاتوفیزیولوژی (Definition & Pathophysiology)',
        content: 'کوآرکتاسیون آئورت عبارت است از باریک‌شدگی لومن آئورت، معمولاً در محل اتصال قوس آئورت به آئورت نزولی و بلافاصله پس از جدا شدن شریان ساب‌کلاوین چپ (ناحیه جوکستاداکتال / Juxtaductal).\nاین تنگی مکانیکی سد مقاومتی قابل توجهی در برابر خروج خون از بطن چپ ایجاد می‌کند. در نتیجه، افترلود بطن چپ به شدت افزایش یافته و منجر به هیپرتروفی جبرانی بطن چپ (LVH) می‌گردد.',
        keyPoints: [
          'تنگی لومن در مجاورت لیگامان شریانی (محل داکتوس آرتریوزوس جنینی)',
          'افزایش شدید افترلود بطن چپ و بروز هایپرتروفی هم‌مرکز (Concentric LVH)',
          'ایجاد جریان فرعی کولترال از طریق شریان‌های بین‌دنده‌ای که در رادیوگرافی قفسه سینه علامت مشخصه Rib Notching را ایجاد می‌کند'
        ]
      },
      {
        id: 'sec-2',
        title: '۲. تظاهرات بالینی و ارزیابی تشخیصی (Clinical Manifestations & Assessment)',
        content: 'یافته شاخص بالینی در کوآرکتاسیون آئورت، عدم تقارن نبض‌ها و تفاوت معنادار در فشار خون بین اندام‌های فوقانی و تحتانی است:\n• فشار خون در بازوها به طور قابل توجهی بالاتر از فشار خون در ران‌ها و مچ پا است (اختلاف فشار سیستولیک بیش از ۲۰ میلی‌متر جیوه).\n• نبض‌های فمورال و پدال ضعیف، تاخیری یا کاملاً غیرقابل لمس هستند (Femoral-Radial Delay).',
        keyPoints: [
          'قانون طلایی ارزیابی: اندازه‌گیری فشار خون هر چهار اندام در تمام موارد پرفشاری خون مشکوک در جوانان',
          'علامت تاخیر نبض رادیال-فمورال (Radial-Femoral Delay)',
          'نمای کلاسیک عدد ۳ (Figure-of-3 sign) در گرافی قفسه سینه در محل تنگی آئورت'
        ]
      },
      {
        id: 'sec-3',
        title: '۳. تدابیر و فرایند مراقبت پرستاری برونر (Nursing Interventions & Care Process)',
        content: 'بر اساس اصول پرستاری داخلی-جراحی برونر و سودارث، اهداف مراقبتی شامل کاهش بار کاری قلب، پایش دقیق پرفیوژن محیطی و پیشگیری از عوارض همودینامیک است:\n۱. پایش مداوم همودینامیک: اندازه‌گیری دقیق و سریال فشار خون در هر دو دست و دست‌کم یک پا؛ مقایسه مداوم کیفیت نبض‌های محیطی.\n۲. کنترل درد و استرس: کاهش فعالیت‌های فیزیکی که فشار خون سیستمیک را ناگهانی بالا می‌برند.\n۳. مدیریت دارویی: تجویز دقیق داروهای کاهنده بار قلب از جمله بتا-بلوکرها، مهارکننده‌های ACE و در نوزادان، انفوزیون پروستاگلاندین E1 (آلپروستادیل).\n۴. آماده‌سازی قبل از عمل: بررسی دقیق آزمایش‌های انعقادی، سازگاری خونی و رادیولوژی.',
        keyPoints: [
          'پرهیز از اقدامات استرس‌زا که فشار سیستولیک مرکزی را افزایش می‌دهند',
          'مانیتورینگ دقیق افت فشار بعد از مداخله یا بازگشت فشار خون به سطوح بحرانی',
          'ثبت و گزارش فوری هرگونه علائم ایسکمی اندام‌های تحتانی'
        ]
      },
      {
        id: 'sec-4',
        title: '۴. مراقبت‌های پس از جراحی یا آنژیوپلاستی (Post-Procedural Nursing Care)',
        content: 'مداخلات درمانی شامل رزکسیون جراحی با آناستوموز انتها به انتها، پچ آئورتوپلاستی، یا آنژیوپلاستی با بالون همراه با تعبیه استنت در بزرگسالان است:\n• پایش هیپرتانسیون پارادوکسیکال (Paradoxical Hypertension): پس از اصلاح تنگی، فعال‌سازی رفلکس سمپاتیک و سیستم رنین-آنژیوتنسین ممکن است برای چند روز پرفشاری خون شدید ایجاد کند.\n• بررسی سندرم پس از کوآرکتاسیونکتومی (Post-Coarctectomy Syndrome): درد شکم، تب، لکوسیتوز و تندرنس ناشی از بازگشت ناگهانی جریان خون پرفشار به عروق مزانتریک.\n• پایش نبض‌های پا به صورت ساعتی.',
        keyPoints: [
          'پایش هوشیارانه هایپرتانسیون واکنشی (Paradoxical Hypertension)',
          'بررسی علائم حاد شکمی ناشی از آرتریت مزانتریک',
          'استراحت مطلق در بستر پس از آنژیوپلاستی فمورال و بررسی موضع خونریزی یا هماتوم'
        ]
      },
      {
        id: 'sec-5',
        title: '۵. آموزش‌های ترخیص و مراقبت‌های پایدار (Discharge Education)',
        content: '• آموزش شیوه مصرف منظم داروهای ضد فشار خون و عدم قطع ناگهانی آن‌ها.\n• نحوه خودپایشی فشار خون خانگی و ثبت جدول فشار روزانه.\n• آگاهی از علائم هشداردهنده از جمله تاری دید، تنگی نفس، سردرد شدید مقاوم و خستگی ناگهانی.\n• نیاز به پروفیلاکسی آنتی‌بیوتیکی جهت پیشگیری از اندوکاردیت عفونی در پروسیجرهای دندان‌پزشکی طبق آخرین دستورالعمل AHA.',
        keyPoints: [
          'آموزش اندازه‌گیری صحیح فشار خون در منزل',
          'یادآوری پروفیلاکسی آنتی‌بیوتیکی اندوکاردیت قبل از مداخلات دندان‌پزشکی',
          'تاکید بر پیگیری بلندمدت به علت احتمال ریسک تنگی مجدد در طول زمان'
        ]
      }
    ],
    references: [
      {
        id: 'ref-1',
        text: "Brunner & Suddarth's Textbook of Medical-Surgical Nursing, 15th Edition. Wolters Kluwer, 2022. Section: Cardiovascular Disorders.",
        type: 'primary'
      },
      {
        id: 'ref-2',
        text: 'Stout KK, et al. 2018 AHA/ACC Guideline for the Management of Adults With Congenital Heart Disease. Circulation. 2019;139:e698–e800.',
        doi: '10.1161/CIR.0000000000000603',
        type: 'secondary'
      }
    ]
  },
  {
    id: 'res-patient-aortic-coarctation',
    slug: 'aortic-coarctation',
    title: 'کوآرکتاسیون آئورت چیست؟ راهنمای ساده برای بیماران و خانواده‌ها',
    subtitle: 'آشنایی با تنگی شریان اصلی بدن، نشانه‌ها، نحوه درمان و مراقبت‌های ضروری در منزل',
    summary: 'این راهنما به زبان ساده و قابل فهم برای بیماران، والدین و اعضای خانواده توضیح می‌دهد که کوآرکتاسیون آئورت چیست، چه علائمی ایجاد می‌کند، درمان آن چگونه انجام می‌شود و پس از بازگشت به منزل چه مراقبت‌هایی لازم است.',
    department: 'nursing',
    bodySystem: 'cardiovascular',
    resourceType: 'disease_education',
    intendedAudience: 'patient',
    readTimeMinutes: 5,
    primarySource: 'شورای آموزش بیمار و سلامت عمومی بایونوا با همکاری انجمن قلب آمریکا (AHA Patient Education)',
    reviewer: 'دکتر سینا ضیائی (پزشک و پژوهشگر ارشد بایونوا)',
    reviewStatus: 'reviewed',
    publicationStatus: 'published',
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-23T12:00:00.000Z',
    tags: ['آموزش بیمار', 'سلامت قلب', 'کوآرکتاسیون', 'فشار خون', 'مراقبت در منزل'],
    authorName: 'هسته آموزش بیمار و سلامت عمومی بایونوا',
    sections: [
      {
        id: 'p-sec-1',
        title: 'کوآرکتاسیون آئورت به زبان ساده چیست؟',
        content: 'شریان آئورت بزرگ‌ترین رگ خونی بدن است که خون سرشار از اکسیژن را از قلب پمپاژ کرده و به تمام اندام‌های بدن می‌رساند.\nدر کوآرکتاسیون آئورت، بخشی از این رگ مانند یک شلنگ آب که فشرده شده باشد، دچار تنگی و باریکی موضعی است. در نتیجه فشار خون در نیمه بالایی بدن افزایش می‌یابد و خون کمتری به نیمه پایینی بدن می‌رسد.',
        keyPoints: [
          'تنگی موضعی در مسیر اصلی خون‌رسانی بدن از قلب',
          'ایجاد فشار بیشتر در دست‌ها و سر، و کاهش جریان خون در پاها',
          'یک بیماری قابل درمان است که اکثر افراد پس از درمان زندگی کاملاً عادی را ادامه می‌دهند'
        ]
      },
      {
        id: 'p-sec-2',
        title: 'چه علائمی ممکن است در بیمار دیده شود؟',
        content: 'در نوجوانان و بزرگسالان، شایع‌ترین نشانه‌ها عبارتند از:\n• سردردهای مکرر، به‌خصوص هنگام بیدار شدن یا فعالیت\n• خون‌دماغ شدن‌های مکرر (اپیستاکسی)\n• احساس سردی همیشگی در پاها یا درد و گرفتگی عضلات ساق پا هنگام پیاده‌روی (لنگش)\n• تفاوت محسوس در نبض دست‌ها در مقایسه با نبض کشاله ران و پاها',
        keyPoints: [
          'دست‌های گرم همراه با پاهای سرد و زودخسته شونده',
          'سردرد و تپش قلب ناشی از فشار خون بالا در نیمه فوقانی بدن',
          'کشف فشار خون بالا در سنین نوجوانی یا جوانی'
        ]
      },
      {
        id: 'p-sec-3',
        title: 'روش‌های درمان چگونه است؟',
        content: '۱. درمان با آنژیوپلاستی و فنر (استنت): در بسیاری از نوجوانان و بزرگسالان، پزشک فوق‌تخصص قلب با یک لوله باریک (کاتتر) از طریق شریان کشاله ران وارد رگ شده، تنگی را با بالون باز می‌کند و برای جلوگیری از بسته شدن مجدد، یک استنت در محل قرار می‌دهد.\n۲. عمل جراحی ترمیمی: در نوزادان یا مواردی که تنگی پیچیده است، جراح بخش باریک رگ را برداشته و دو سر سالم آئورت را به هم پیوند می‌دهد.',
        keyPoints: [
          'امکان درمان بدون جراحی باز از طریق استنت‌گذاری در بیشتر بیماران',
          'جراحی ترمیمی به عنوان درمان قطعی و ایمن در نوزادان و کودکان',
          'لزوم مصرف دقیق داروهای تجویزی پس از عمل'
        ]
      },
      {
        id: 'p-sec-4',
        title: 'مراقبت‌های لازم در منزل و فعالیت‌های روزمره',
        content: '• اندازه‌گیری منظم فشار خون: طبق دستور پزشک فشار خون خود را در منزل اندازه‌گیری کرده و ثبت کنید.\n• فعالیت‌های بدنی: پیاده‌روی سبک و فعالیت‌های هوازی ملایم بسیار مفید است. از ورزش‌های سنگین ایزومتریک بدون نظر پزشک خودداری کنید.\n• ویزیت‌های دوره‌ای دندان‌پزشکی: قبل از هرگونه مداخله دندان‌پزشکی، دندان‌پزشک را از سابقه قلبی خود مطلع سازید.',
        keyPoints: [
          'ثبت فشار خون روزانه در منزل',
          'پرهیز از ورزش‌های سنگین وزنه‌برداری بدون نظر پزشک',
          'اطلاع‌رسانی به دندان‌پزشک در مورد سابقه بیماری قلبی'
        ]
      },
      {
        id: 'p-sec-5',
        title: 'چه زمانی باید فوراً به اورژانس مراجعه کرد؟ (علائم خطر)',
        content: 'در صورت مشاهده هر یک از علائم زیر، بدون معطلی با اورژانس (۱۱۵) تماس بگیرید یا به نزدیک‌ترین بخش اورژانس بیمارستان مراجعه کنید:\n• احساس درد، فشار شدید یا سوزش در قفسه سینه، گردن یا پشت\n• تنگی نفس ناگهانی یا دشواری در نفس کشیدن\n• افزایش شدید و ناگهانی فشار خون همراه با تاری دید یا سرگیجه شدید\n• خونریزی، تورم ناگهانی یا تغییر رنگ در محل ورود کاتتر در کشاله ران\n• درد شدید و غیرمنتظره در شکم',
        keyPoints: [
          'درد سینه یا تنگی نفس شدید نیازمند اقدام اورژانسی است',
          'سردرد شدید همراه با تاری دید نشانه صعود ناگهانی فشار خون است',
          'شماره اورژانس در ایران: ۱۱۵'
        ]
      }
    ],
    references: [
      {
        id: 'pref-1',
        text: 'American Heart Association (AHA): Coarctation of the Aorta - Patient and Caregiver Information.',
        url: 'https://www.heart.org'
      }
    ]
  },
  {
    id: 'res-nursing-acs-guidelines',
    slug: 'acs-triage-nursing-guideline',
    title: 'گایدلاین بالینی پرستاری در ارزیابی و تریاژ سندرم حاد کرونری (ACS)',
    subtitle: 'پروتکل اقدام سریع در تریاژ اورژانس و بخش مراقبت‌های ویژه بر اساس AHA/ACC 2025',
    summary: 'دستورالعمل گام‌به‌گام پرستاری در برخورد با بیمار دچار درد قفسه سینه، ثبت نوار قلب در کمتر از ۱۰ دقیقه، مانیتورینگ بیومارکرهای قلبی و رژیم درمانی اولیه MONA.',
    department: 'nursing',
    bodySystem: 'cardiovascular',
    resourceType: 'guidelines',
    intendedAudience: 'professional',
    readTimeMinutes: 6,
    primarySource: 'AHA/ACC Clinical Guidelines for Management of Acute Coronary Syndromes',
    reviewer: 'دکتر سینا ضیائی',
    reviewStatus: 'reviewed',
    publicationStatus: 'published',
    createdAt: '2026-10-05T08:00:00.000Z',
    updatedAt: '2026-10-23T11:00:00.000Z',
    tags: ['تریاژ', 'سندرم کرونری', 'نوار قلب', 'پرستاری اورژانس'],
    sections: [
      {
        id: 'acs-1',
        title: 'هدف طلایی: نوار قلب در کمتر از ۱۰ دقیقه',
        content: 'در هر بیماری که با احساس سنگینی یا درد فشارنده در قفسه سینه، تعریق سرد، تنگی نفس یا حالت تهوع بدون علت واضح مراجعه می‌کند، اخذ نوار قلب ۱۲ لید (ECG) ظرف ۱۰ دقیقه اول ورود، اولویت قطعی پرستاری است.',
        keyPoints: ['بررسی فوری صعود قطعه ST (STEMI)', 'آماده‌سازی برای انتقال مستقیم به بخش کت‌لب']
      }
    ],
    references: [
      {
        id: 'ref-acs',
        text: '2025 AHA/ACC Guideline for the Evaluation and Diagnosis of Chest Pain. Circulation. 2025.',
        type: 'primary'
      }
    ]
  },
  {
    id: 'res-med-heart-failure-guideline',
    slug: 'heart-failure-reduced-ef',
    title: 'رویکرد فارماکوتراپی چهارگانه در نارسایی قلبی با کسر تخلیه‌ای کاهش‌یافته (HFrEF)',
    subtitle: 'مرور جامع گایدلاین‌های ESC و ACC در به‌کارگیری استراتژی چهار ستون اصلی درمان (Four Pillars)',
    summary: 'معرفی جامع درمان‌های استاندارد بهبوددهنده بقا در HFrEF شامل مهارکننده‌های SGLT2، ARNI (ساکوبیتریل/والسارتان)، بتا-بلوکرهای شواهدمحور و آنتاگونیست‌های گیرنده مینرالوکورتیکوئید (MRA).',
    department: 'medicine',
    bodySystem: 'cardiology',
    resourceType: 'guidelines',
    intendedAudience: 'professional',
    readTimeMinutes: 7,
    primarySource: '2024 ESC Guidelines for the diagnosis and treatment of acute and chronic heart failure',
    reviewer: 'دکتر سینا ضیائی',
    reviewStatus: 'reviewed',
    publicationStatus: 'published',
    createdAt: '2026-10-10T14:00:00.000Z',
    updatedAt: '2026-10-23T11:00:00.000Z',
    tags: ['نفرولوژی و قلب', 'HFrEF', 'داروهای نوین', 'SGLT2 inhibitors'],
    sections: [
      {
        id: 'hf-1',
        title: 'چهار ستون اصلی درمان بقا (Four Pillar Therapy)',
        content: 'بر خلاف رویکردهای سنتی پلکانی، دستورالعمل‌های نوین توصیه می‌کنند هر چهار دسته دارویی شامل ARNI، بتا-بلوکر، MRA و مهارکننده SGLT2 در سریع‌ترین زمان ممکن آغاز شوند.',
        keyPoints: ['کاهش مرگ‌ومیر قلبی-عروقی و بستری در بیمارستان تا بیش از ۶۰ درصد', 'پایش عملکرد کلیوی و پتاسیم سرم']
      }
    ],
    references: [
      {
        id: 'ref-hf',
        text: 'McDonagh TA, et al. 2023 Focused Update of the 2021 ESC Guidelines. Eur Heart J. 2023.',
        type: 'primary'
      }
    ]
  },
  {
    id: 'res-patient-diabetic-foot',
    slug: 'diabetic-foot-care-guide',
    title: 'مراقبت روزانه از پای دیابتی: اصول محافظت از زخم و سلامت پا',
    subtitle: 'راهنمای کاربردی برای افراد مبتلا به دیابت نوع ۱ و ۲ و مراقبان آنها',
    summary: 'دیابت به مرور زمان می‌تواند حس پاها را کاهش دهد و خون‌رسانی را ضعیف کند. در این راهنما یاد می‌گیرید چگونه با ۵ دقیقه وارسی روزانه، کفش مناسب و بهداشت اصولی، از ایجاد زخم‌های خطرناک پیشگیری نمایید.',
    department: 'nursing',
    bodySystem: 'endocrine',
    resourceType: 'disease_education',
    intendedAudience: 'patient',
    readTimeMinutes: 4,
    primarySource: 'شورای آموزش بیمار و پیشگیری از دیابت بایونوا',
    reviewer: 'دکتر سینا ضیائی',
    reviewStatus: 'reviewed',
    publicationStatus: 'published',
    createdAt: '2026-10-12T09:00:00.000Z',
    updatedAt: '2026-10-23T10:00:00.000Z',
    tags: ['دیابت', 'پای دیابتی', 'پیشگیری از زخم', 'مراقبت خانگی'],
    sections: [
      {
        id: 'dia-1',
        title: 'چرا وارسی هر روزه پا در افراد دیابتی حیاتی است؟',
        content: 'قند خون بالا در طول سال‌ها اعصاب حسی پا را تضعیف می‌کند (نوروپاتی دیابتی). این باعث می‌شود فرد ورود یک سنگ‌ریزه کوچک، تاول یا خراشیدگی را احساس نکند. اگر این خراشیدگی به موقع دیده نشود، می‌تواند به عفونت و زخم عمیق تبدیل شود.',
        keyPoints: ['هر شب با یک آینه کوچک کف پاها و لای انگشتان را بررسی کنید', 'در صورت مشاهده قرمزی، ترشح یا تاول فوراً به پزشک مراجعه کنید']
      }
    ],
    references: [
      {
        id: 'dia-ref',
        text: 'American Diabetes Association (ADA): Standards of Care in Diabetes - Foot Care.',
        url: 'https://diabetes.org'
      }
    ]
  }
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface CourseItem {
  id: string;
  title: string;
  description: string;
  level: string;
  format: string;
  duration: string;
  price: string;
  priceAmount: number;
  seasons: string[];
  deliveryFormat?: 'online' | 'physical' | 'hybrid';
  onlinePlatform?: string;
  onlineAccessUrl?: string;
  onlineLinkReleased?: boolean;
  releaseTimingNotes?: string;
  physicalAddress?: string;
  locationNotes?: string;
  physicalCapacity?: number;
  onlineCapacity?: number;
  sessionFiles?: any[];
  [key: string]: any;
}

export interface OrderItem {
  id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  serviceId?: string;
  serviceTitle: string;
  amount: number;
  status: string;
  note?: string;
  createdAt: string;
  receipt?: any;
  trackingCode?: string;
  discountCode?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  rejectedAt?: string;
  [key: string]: any;
}

export interface DbSchema {
  users: any[];
  adminAllowlist: any[];
  elevationCodes: any[];
  departments: any[];
  team: any[];
  courses: CourseItem[];
  news: any[];
  podcasts: any[];
  notes: any[];
  discountCodes: any[];
  telegramLeads: any[];
  orders: OrderItem[];
  auditLogs: any[];
  apiKeys: any[];
  botConfig: any;
  companyBankDetails: any;
  notifications: any[];
  reviews: any[];
  socialLinks: any[];
  abandonedCheckouts: any[];
  [key: string]: any;
}

// Database Read/Write Helpers with In-Memory Caching & Atomic Disk Write
let dbCache: DbSchema | null = null;
let notificationSmsWorker:ReturnType<typeof createNotificationSmsWorker>|undefined;

const readDb = (): DbSchema => {
  if (dbCache) {
    if (!dbCache.companyBankDetails) {
      dbCache.companyBankDetails = normalizeBankDetails();
    }
    if (!dbCache.notifications) dbCache.notifications = [];
    if (!(dbCache as any).reviews) (dbCache as any).reviews = [];
    if (!(dbCache as any).socialLinks) (dbCache as any).socialLinks = [];
    if (!(dbCache as any).abandonedCheckouts) (dbCache as any).abandonedCheckouts = [];
    if (!(dbCache as any).attendance) (dbCache as any).attendance = [];
    if (!(dbCache as any).certificates) (dbCache as any).certificates = [];
    if (!(dbCache as any).tickets) (dbCache as any).tickets = [];
    if (!(dbCache as any).eventQuestions) (dbCache as any).eventQuestions = [];
    if (!(dbCache as any).adminChat) (dbCache as any).adminChat = [];
    if (!(dbCache as any).dispatchedMessages) (dbCache as any).dispatchedMessages = [];
    if (!(dbCache as any).contactMessages) (dbCache as any).contactMessages = [];
    if (!(dbCache as any).researchArticles) (dbCache as any).researchArticles = [];
    if (!(dbCache as any).siteContent) (dbCache as any).siteContent = {};
    if (!Array.isArray((dbCache as any).departmentResources)) {
      (dbCache as any).departmentResources = [...INITIAL_DEPARTMENT_RESOURCES];
    }
    return structuredClone(dbCache);
  }
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const storedCore=JSON.parse(data);if(storedCore.encryptedV3!==true)throw Error('Unencrypted core is not accepted by v3. Initialize with the v3 entrypoint or import using the offline migration workflow.');
      dbCache = openCore(storedCore);
      if (!dbCache!.companyBankDetails) {
        dbCache!.companyBankDetails = normalizeBankDetails();
      }
      if (!dbCache!.notifications) dbCache!.notifications = [];
      if (!(dbCache as any)!.reviews) (dbCache as any)!.reviews = [];
      if (!(dbCache as any)!.socialLinks) (dbCache as any)!.socialLinks = [];
      if (!(dbCache as any)!.abandonedCheckouts) (dbCache as any)!.abandonedCheckouts = [];
      if (!(dbCache as any)!.attendance) (dbCache as any)!.attendance = [];
      if (!(dbCache as any)!.certificates) (dbCache as any)!.certificates = [];
      if (!(dbCache as any)!.tickets) (dbCache as any)!.tickets = [];
      if (!(dbCache as any)!.eventQuestions) (dbCache as any)!.eventQuestions = [];
      if (!(dbCache as any)!.adminChat) (dbCache as any)!.adminChat = [];
      if (!(dbCache as any)!.dispatchedMessages) (dbCache as any)!.dispatchedMessages = [];
      if (!(dbCache as any)!.contactMessages) (dbCache as any)!.contactMessages = [];
      if (!(dbCache as any)!.researchArticles) (dbCache as any)!.researchArticles = [];
      if (!(dbCache as any)!.siteContent) (dbCache as any)!.siteContent = {};
      if (!Array.isArray((dbCache as any)!.departmentResources)) {
        (dbCache as any)!.departmentResources = [...INITIAL_DEPARTMENT_RESOURCES];
      }
      return structuredClone(dbCache!);
    }
  } catch (err) {
    throw new Error('خواندن پایگاه داده ناموفق بود؛ فایل موجود با دادهٔ نمونه جایگزین نشد.', { cause: err });
  }
  throw Error('Core database is missing. Initialize from release seed or restore a full backup.');
};

const writeDb = (data: DbSchema, options?:{notificationSmsWorker?:boolean}) => {
  try {
    const queued=captureNotificationSms(data,dbCache,process.env,options?.notificationSmsWorker===true);
    const handles=new Set(data.users.map((u:any)=>u.username).filter(Boolean));for(const u of data.users as any[]){if(!u.username){let value;do{value='u'+crypto.randomBytes(8).toString('hex')}while(handles.has(value));u.username=value;handles.add(value)}}
    const logs=new Map<string,any>();for(const log of [...(dbCache?.auditLogs||[]),...(data.auditLogs||[])])logs.set(log.id,log);
    data.auditLogs=[...logs.values()].sort((a,b)=>String(b.timestamp).localeCompare(String(a.timestamp))).slice(0,5000);
    const tempFile = `${DB_FILE}.tmp`;
    const handle=fs.openSync(tempFile,'w',0o600);try{fs.writeFileSync(handle,JSON.stringify(sealCore(data)),'utf-8');fs.fsyncSync(handle)}finally{fs.closeSync(handle)}
    fs.renameSync(tempFile, DB_FILE);
    dbCache=structuredClone(data);
    if(queued)notificationSmsWorker?.kick();
  } catch (err) {
    throw new Error('ذخیرهٔ پایگاه داده ناموفق بود.', { cause: err });
  }
};

const addAuditLog = (action: string, performedBy: string, target: string, req?: Request) => {
  const db = readDb();
  const ip = req ? requestIp(req) : '127.0.0.1';
  const log = {
    id: crypto.randomUUID(),
    action,
    performedBy,
    actorId:(req as any)?.user?.id||null,
    target,
    ip,
    timestamp: new Date().toISOString()
  };
  db.auditLogs.unshift(log);
  // Keep last 300 logs
  if (db.auditLogs.length > 5000) {
    db.auditLogs = db.auditLogs.slice(0, 5000);
  }
  writeDb(db);
};

// Start Express Server
const rememberChatFiles=(db:any)=>{db.privateChatFiles=[...new Set([...(db.privateChatFiles||[]),...(db.adminChat||[]).map((m:any)=>m.attachmentUrl).filter(Boolean)])]};
const researchPublicationError=(article:any)=>researchEditorialError(article)||researchKeywordError(article.tags)||researchCoverError(__dirname,article);

async function startServer() {
  const app = express();app.disable('x-powered-by');
  const PORT = Number(process.env.PORT) || 3000;
  const migrated = readDb();
  let v3Changed=false;for(const u of migrated.users){if(!(u as any).username){(u as any).username='u'+crypto.randomBytes(8).toString('hex');v3Changed=true}}
  if(v3Changed||!JSON.parse(fs.readFileSync(DB_FILE,'utf8')).encryptedV3)writeDb(migrated);
  configureQuestionTaxonomy((migrated as any).questionTaxonomy);
  const questionStore = new QuestionStore(path.join(__dirname, 'data', 'questions.sqlite'));
  const fullBackups=new FullBackups(__dirname,readDb,questionStore.db);
  if(!(migrated as any).productionV2)await fullBackups.create();
  if(migrateV2(migrated))writeDb(migrated);
  if(bootstrapStaff(migrated,__dirname))writeDb(migrated);
  if(migrateChatFiles(migrated,__dirname))writeDb(migrated);
  questionStore.migrate(migrated.questions || [], false);
  if(!questionStore.db.prepare("SELECT value FROM metadata WHERE key='production-v2-cleanup'").get()){
    questionStore.clearDemo('production-v2');
    questionStore.db.prepare("INSERT INTO metadata(key,value) VALUES('production-v2-cleanup',?)").run(new Date().toISOString());
  }
  questionStore.backup();
  const scheduledBackup=()=>fullBackups.daily().catch(e=>console.error('Daily backup failed:',e.message));
  setTimeout(scheduledBackup,30000).unref();setInterval(scheduledBackup,60*60*1000).unref();

  // Retire before middleware that clones the database or parses large uploads.
  retireStudentMessenger(app);

  // Middlewares
  app.use((req,res,next)=>{if(req.path==='/api/health')return next();const ip=requestIp(req);if(((readDb() as any).ipBans||[]).some((v:any)=>v.ip===ip))return res.status(403).json({error:'دسترسی این آدرس مسدود شده است.'});next()});
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Security Headers Middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', `default-src 'self'; script-src ${process.env.NODE_ENV === 'production' ? "'self'" : "'self' 'unsafe-inline'"}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: ws: wss:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'`);
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public/Static directory


  // ─────────────────────────────────────────────
  // RATE LIMITING & ABUSE MITIGATION MIDDLEWARE
  // ─────────────────────────────────────────────
  const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

  const rateLimiter = (prefix: string, maxRequests: number, windowMs: number) => {
    return (req: Request, res: Response, next: NextFunction) => {
      const ip = requestIp(req);
      const key = `${prefix}:${ip}`;
      const now = Date.now();
      const record = rateLimitStore.get(key);

      if (!record || now > record.resetAt) {
        rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
        return next();
      }

      if (record.count >= maxRequests) {
        return res.status(429).json({
          error: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً چند دقیقه بعد مجدداً تلاش فرمایید.'
        });
      }

      record.count++;
      next();
    };
  };

  // Anti-bot honeypot middleware
  const honeypotGuard = (req: Request, res: Response, next: NextFunction) => {
    if (req.body && (req.body.hp_code || req.body._gotcha || req.body.website_url_check)) {
      // Return synthetic success to prevent bot retry loops
      return res.json({ success: true, message: 'درخواست با موفقیت ثبت شد.' });
    }
    next();
  };

  const tokenFrom = (req: Request): string => {
    const bearer = req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]{40,})$/)?.[1];
    if (bearer) return bearer;
    return req.headers.cookie?.split(';').map(x => x.trim()).find(x => x.startsWith('bionova_session_v3='))?.slice('bionova_session_v3='.length) || '';
  };
  const getAuthUser = (req: Request): any | null => {
    const token = tokenFrom(req);
    if (!token) return null;
    const db = readDb();
    const session = (db.sessions || []).find((item: any) => item.tokenHash === digestToken(token) && item.expiresAt > Date.now());
    if (!session) return null;
    const user = db.users.find(item => item.id === session.userId);
    if (!user || user.disabled || ((user as any).temporaryPasswordExpiresAt&&(user as any).temporaryPasswordExpiresAt<Date.now()) || ((user as any).accessLimit==='suspended'&&(!(user as any).limitUntil||(user as any).limitUntil>Date.now())) || !USER_ROLES.includes(user.role as any) || (user.isDemo && !demoMode)) return null;
    return user;
  };
  const createSession = (user: any, res: Response) => {
    const db = readDb();
    const token = crypto.randomBytes(32).toString('base64url');
    db.sessions = (db.sessions || []).filter((item: any) => item.expiresAt > Date.now());
    db.sessions.push({ tokenHash: digestToken(token), userId: user.id, expiresAt: Date.now() + 12 * 60 * 60 * 1000 });
    writeDb(db);
    res.cookie('bionova_session_v3', token, { httpOnly: true, sameSite: 'strict', secure: process.env.COOKIE_SECURE !== 'false' && process.env.NODE_ENV === 'production', maxAge: 12 * 60 * 60 * 1000 });
    return token;
  };

  // RBAC Permission Guards
  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const user = getAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: 'احراز هویت الزامی است. لطفاً ابتدا وارد حساب کاربری شوید.' });
    }
    (req as any).user = user;
    next();
  };

  const requireSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return res.status(403).json({
        error: 'دسترسی غیرمجاز: تنها مدیر کل سامانه (Super Admin) مجاز به انجام این عملیات حساس مدیریتی است.'
      });
    }
    (req as any).user = user;
    next();
  };

  const requireLevel1Admin = (req: Request, res: Response, next: NextFunction) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'superadmin' && user.role !== 'admin')) {
      return res.status(403).json({
        error: 'دسترسی غیرمجاز: تنها مدیران سطح ۱ و مدیر کل سامانه دارای مجوز ویرایش این بخش هستند.'
      });
    }
    (req as any).user = user;
    next();
  };

  const requireStaff = (req: Request, res: Response, next: NextFunction) => {
    const user = getAuthUser(req);
    if (!user || (!['superadmin','admin'].includes(user.role))) {
      return res.status(403).json({
        error: 'دسترسی غیرمجاز: برای دسترسی به این بخش، مجوز پرسنل سازمانی الزامی است.'
      });
    }
    (req as any).user = user;
    next();
  };

  app.use((req: Request, res: Response, next: NextFunction) => {
    const route = req.path;
    if(/\.(?:sqlite(?:-wal|-shm)?|env|bak)$/i.test(route)||/^\/(?:data|runtime|seed|backend|ops|backups)(?:\/|$)/.test(route))return res.sendStatus(404);
    if (['/bionova-website.zip', '/api/download-zip', '/download/bionova-website.zip'].includes(route)) return res.status(404).json({ error: 'فایل در دسترس نیست.' });
    if (!route.startsWith('/api/')) return next();
    const writing = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    if (writing && req.headers.origin) {
      let origin:URL;try{origin=new URL(req.headers.origin)}catch{return res.status(403).json({error:'مبدأ درخواست معتبر نیست.'})}
      if (origin.host !== req.headers.host) return res.status(403).json({ error: 'مبدأ درخواست مجاز نیست.' });
    }
    const user = getAuthUser(req);
    if(user||route.startsWith('/api/auth/'))res.setHeader('Cache-Control','no-store');
    (req as any).user = user;
    if(writing&&route!=='/api/audit/page-view'&&user&&['superadmin','admin'].includes(user.role))res.once('finish',()=>{if(res.statusCode<400)try{addAuditLog('ADMIN_ACTION',user.name,`${req.method} ${route}`,req)}catch(e){console.error('Admin audit persistence failed',e)}});
    const staff = user && ['superadmin','admin'].includes(user.role);
    const authError = () => res.status(user ? 403 : 401).json({ error: user ? 'مجوز این عملیات را ندارید.' : 'ابتدا وارد حساب کاربری شوید.' });
    const allowed = (roles: string[]) => user && roles.includes(user.role);
    const superOnly = (route.startsWith('/api/cms/team')&&writing)||route.startsWith('/api/admin/security') || route.startsWith('/api/admin/staff') || route.startsWith('/api/admin/users') || route.startsWith('/api/bot/api-keys') || route.startsWith('/api/admin/demo');
    if (superOnly && !allowed(['superadmin'])) return authError();
    if (route.startsWith('/api/admin/') && !staff) return authError();
    const finance = route.startsWith('/api/admin/product-orders') || route.startsWith('/api/admin/abandoned-checkouts') || route.startsWith('/api/admin/expenses') || route.startsWith('/api/admin/ledger') || route.startsWith('/api/admin/financial') || /\/api\/orders\/[^/]+\/(verify-receipt|status)$/.test(route) || route === '/api/company/bank-details' && writing;
    if (finance && !(route === '/api/company/bank-details' ? allowed(['superadmin']) : canAdmin(user,'finance'))) return authError();
    if(adminRequestDenied(user,route,req.method))return authError();
    const editorial = route.startsWith('/api/uploads') || (route.startsWith('/api/cms/') || route.startsWith('/api/site/')) && writing || route.startsWith('/api/resources') && writing || route.startsWith('/api/social-links') && writing || route.startsWith('/api/discounts') && writing && route !== '/api/discounts/validate';
    if (editorial && !allowed(['superadmin','admin'])) return authError();
    if (route.startsWith('/api/bot/') && !['/api/bot/leads','/api/bot/courses','/api/bot/webhook'].includes(route) && !allowed(['superadmin'])) return authError();
    if (route === '/api/bot/leads' && req.method === 'GET' && !staff || route.startsWith('/api/bot/leads/') && !staff) return authError();
    if (route === '/api/bot/webhook') {
      const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
      if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) return res.status(403).json({ error: 'وب‌هوک تأیید نشده است.' });
    }
    const ownRoutes = writing && route === '/api/reviews' || writing && /^\/api\/events\/[^/]+\/(questions|waitlist)$/.test(route) || route.startsWith('/api/user/') || route.startsWith('/api/tickets') || route.startsWith('/api/orders') || route.startsWith('/api/audit/') || route === '/api/auth/elevate' || route === '/api/events/waitlist';
    if (ownRoutes && !user) return authError();
    // Bind ownership and message identities to the authenticated session.
    if (user && writing && req.body && typeof req.body === 'object') {
      if (route === '/api/orders' || route === '/api/orders/card-transfer' || route === '/api/tickets' || route === '/api/audit/abandoned-checkout' || /^\/api\/events\/[^/]+\/(questions|waitlist)$/.test(route)) Object.assign(req.body, { userId: user.id, userName: user.name, userEmail: user.email, userPhone: user.phone });
      if (route === '/api/admin/chat') Object.assign(req.body, { senderId: user.id, senderName: user.name, senderRole: user.role });
      if (/^\/api\/tickets\/[^/]+\/reply$/.test(route)) Object.assign(req.body, { senderType: staff ? 'admin' : 'user', senderName: user.name });
    }
    if (route.startsWith('/api/tickets/') && user) {
      const id = route.split('/')[3]; const ticket = (readDb().tickets || []).find((item: any) => item.id === id);
      if (ticket && !staff && ticket.userId !== user.id) return authError();
    }
    if (route.startsWith('/api/orders/') && route !== '/api/orders/card-transfer' && user && !staff) return authError();
    if (route === '/api/notifications' && writing && !staff) return authError();
    if (route.startsWith('/api/reviews/') && writing && !allowed(['superadmin','admin'])) return authError();
    if(user&&(user as any).accessLimit==='readonly'&&(!(user as any).limitUntil||(user as any).limitUntil>Date.now())&&writing&&!['/api/auth/logout','/api/user/password'].includes(route))return res.status(403).json({error:'حساب شما موقتاً فقط امکان مشاهده دارد.'});
    if(user?.mustChangePassword&&writing&&!['/api/user/password','/api/auth/logout'].includes(route))return res.status(403).json({error:'برای ادامه ابتدا رمز اولیه را در حساب کاربری تغییر دهید.',code:'PASSWORD_CHANGE_REQUIRED'});
    next();
  });
  app.use((req: Request, res: Response, next: NextFunction) => {
    let decodedPath:string;try{decodedPath=path.posix.normalize(decodeURIComponent(req.path))}catch{return res.sendStatus(400)}
    if(decodedPath.startsWith('/assets/aistudio/')||decodedPath.startsWith('/public/assets/aistudio/')||decodedPath.endsWith('.psd'))return res.sendStatus(404);
    if (!/^\/(public\/)?assets\/docs\//.test(decodedPath) && !decodedPath.startsWith('/uploads/')) return next();
    const fileName = path.basename(decodedPath);
    const db = readDb(), user = getAuthUser(req);
    if(!['admin','superadmin'].includes(user?.role)){
      const related=questionStore.db.prepare("SELECT payload FROM questions WHERE json_extract(payload,'$.imageUrl')=?").all(decodedPath).map((r:any)=>JSON.parse(r.payload));
      if(related.length){
        const access=questionAccess(db,user),previews=new Set(questionStore.db.prepare("SELECT id FROM questions WHERE deleted=0 AND published=1 AND json_extract(payload,'$.freePreview')=1 ORDER BY id LIMIT 10").all().map((r:any)=>r.id));
        if(!related.some(q=>!q.deletedAt&&q.published&&(previews.has(q.id)||access.scopes.some(scope=>matchesScope(q,scope)))))return res.status(403).json({error:'تصویر سؤال به دسترسی معتبر بانک سؤال نیاز دارد.'});
      }
    }
    const receiptOwners=db.orders.filter((o:any)=>[o.receiptImageUrl,o.receipt?.receiptImageUrl].some(url=>url&&path.basename(url)===fileName));if(receiptOwners.length&&!(user&&(canAdmin(user,'finance')||receiptOwners.some(o=>o.userId===user.id))))return res.status(403).json({error:'رسید پرداخت خصوصی است.'});
    if((db as any).productPrivateFiles?.some((url:string)=>path.basename(url)===fileName)&&!['admin','superadmin'].includes(user?.role))return res.status(403).json({error:'دریافت محصول فقط از مسیر خرید معتبر ممکن است.'});
    if(((db as any).privateChatFiles?.some((url:string)=>path.basename(url)===fileName)||(db as any).adminChat?.some((m:any)=>m.attachmentUrl&&path.basename(m.attachmentUrl)===fileName))&&!['admin','superadmin'].includes(user?.role))return res.status(403).json({error:'پیوست گفتگو فقط برای مدیران قابل دریافت است.'});
    const courses = db.courses.filter((course: any) => (course.sessionFiles || []).some((file: any) => path.basename(file.fileUrl || '') === fileName || file.fileName === fileName) || (course.recordings || []).some((rec:any)=>rec.url&&path.basename(rec.url)===fileName));
    const certificate = (db.certificates || []).find((cert: any) => path.basename(cert.fileUrl || '') === fileName);
    const paid = courses.some((course: any) => !course.isDemo && Number(course.priceAmount) > 0) || certificate && !certificate.isDemo;
    const staff = user && ['superadmin','admin'].includes(user.role);
    if (paid && !staff && !(user && (certificate?.userId === user.id || db.orders.some((order: any) => order.userId === user.id && courses.some(course => course.id === order.serviceId) && ['تأیید و پرداخت شد','تکمیل شده'].includes(order.status))))) return res.status(403).json({ error: 'دریافت این فایل به ثبت‌نام معتبر نیاز دارد.' });
    next();
  });
  app.use((req:Request,res:Response,next:NextFunction)=>{
    if(req.path.startsWith('/api/research/articles')&&req.body&&typeof req.body==='object'){
      if(req.body.statusRequest===undefined)req.body.statusRequest=req.body.status;
      for(const [old,key] of Object.entries({content:'body',coverImage:'coverUrl',imageCaption:'coverCaption',authorName:'author',authorTitle:'authorAffiliation',authorAvatar:'authorAvatarUrl'}))if(req.body[key]===undefined&&req.body[old]!==undefined)req.body[key]=req.body[old];
    }
    if(!['GET','HEAD','OPTIONS'].includes(req.method)&&!req.path.startsWith('/api/uploads')){
      const error=validateFileReferences(__dirname,req.body);if(error)return res.status(400).json({error});
    }
    next();
  });
  app.use((req:Request,res:Response,next:NextFunction)=>req.path.endsWith('.tmp')?res.sendStatus(404):next());
  app.use(express.static(path.resolve(__dirname, 'public')));
  app.use('/api/audit/page-view',rateLimiter('page-view',60,60000));
  app.use('/api/auth/login', rateLimiter('login', 30, 15 * 60 * 1000));
  app.use('/api/auth/register', rateLimiter('register', 15, 15 * 60 * 1000));
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const db = readDb(); const token = tokenFrom(req);
    db.sessions = (db.sessions || []).filter((session: any) => session.tokenHash !== digestToken(token));
    writeDb(db); res.clearCookie('bionova_session_v3'); return res.json({ success: true });
  });
  app.use('/api/user/password',rateLimiter('password-change',10,15*60*1000));
  app.use('/api/user/profile',rateLimiter('profile-change',30,15*60*1000));
  app.use('/api/admin/users', (req:Request,res:Response,next:NextFunction)=>req.path.endsWith('/password')?rateLimiter('password-reset',10,15*60*1000)(req,res,next):next());
  app.use('/api/admin/staff',(req:Request,res:Response,next:NextFunction)=>['GET','HEAD'].includes(req.method)?next():res.status(410).json({error:'حساب‌ها را از پنل مدیران و کاربران مدیریت کنید.'}));
  registerV2Routes(app,{readDb,writeDb,requireAuth,requireSuperAdmin,tokenFrom,digestToken,addAuditLog,__dirname});
  app.post('/api/user/uploads/file',requireAuth,express.raw({type:'application/octet-stream',limit:'10mb'}),(req:Request,res:Response)=>{try{const name=String(req.query.name||'');if(!/\.(png|jpe?g|webp|gif)$/i.test(name))return res.status(400).json({error:'فقط تصویر PNG، JPEG، GIF یا WebP مجاز است.'});if(!Buffer.isBuffer(req.body))return res.sendStatus(400);if(req.query.purpose==='square-cover'){const issue=squareBytesError(req.body);if(issue)return res.status(400).json({error:issue});}if(req.query.purpose==='research-cover'){const error=researchCoverBytesError(req.body);if(error)return res.status(400).json({error});}res.status(201).json(saveUpload(__dirname,name,req.body))}catch(e:any){res.status(400).json({error:e.message})}});
  app.post('/api/uploads/file', express.raw({type:'application/octet-stream',limit:'100mb'}), (req:Request,res:Response)=>{
    try { if(!Buffer.isBuffer(req.body))return res.status(400).json({error:'فایل باینری معتبر لازم است.'});if(req.query.purpose==='square-cover'){const issue=squareBytesError(req.body);if(issue)return res.status(400).json({error:issue});}if(req.query.purpose==='research-cover'){const error=researchCoverBytesError(req.body);if(error)return res.status(400).json({error});}if(req.query.purpose==='admin-chat'&&req.body.length>50*1024*1024)return res.status(400).json({error:'حداکثر حجم پیوست چت ۵۰ مگابایت است.'});const saved=saveUpload(__dirname,String(req.query.name||''),req.body);if(req.query.purpose==='admin-chat'){const db=readDb() as any;rememberChatFiles(db);db.privateChatFiles.push(saved.url);writeDb(db);}res.status(201).json(saved); }
    catch(e:any){res.status(400).json({error:e.message})}
  });
  app.post('/api/uploads', (req:Request,res:Response)=>{
    try { if(typeof req.body.fileName!=='string'||typeof req.body.dataUrl!=='string')return res.status(400).json({error:'فایل معتبر لازم است.'});res.json(dataUrlUpload(__dirname,req.body.fileName,req.body.dataUrl)); }
    catch(e:any){res.status(400).json({error:e.message})}
  });
  app.get('/api/health', (_req: Request,res: Response)=>{ try { questionStore.db.prepare('SELECT 1').get(); res.json({ok:true}); } catch { res.status(503).json({ok:false}); } });
  app.get('/api/app/config', (_req:Request,res:Response)=>res.json({demoMode:false,hasDemoData:false,emailLoginRequired:process.env.EMAIL_LOGIN_REQUIRED==='true'}));

  app.use((error:any,_req:Request,res:Response,next:NextFunction)=>{if(error?.type==='entity.too.large')return res.status(413).json({error:'حجم فایل یا درخواست از سقف مجاز بیشتر است.'});if(error instanceof SyntaxError)return res.status(400).json({error:'ساختار JSON معتبر نیست.'});next(error)});

  // ─────────────────────────────────────────────
  // AUTHENTICATION & PERSONNEL RBAC API
  // ─────────────────────────────────────────────

  registerAuthV5(app,{readDb,writeDb,rateLimiter});
  registerOperationsV5(app,{readDb,writeDb,getAuthUser,root:__dirname,addAuditLog,questionStore});
  const attendanceStore=new AttendanceStore(questionStore.db,readDb);
  registerAttendanceV5(app,{store:attendanceStore,readDb,getAuthUser,rateLimiter});
  // Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const { name, email, password, phone, role, interests, persianFirstName, persianLastName, educationLevel, semester, major, englishFirstName, englishLastName, educationOther } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ error: 'نام، ایمیل و رمز عبور الزامی است.' });
      }

      if (typeof email !== 'string' || typeof password !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 8) return res.status(400).json({ error: 'ایمیل معتبر و رمز حداقل هشت‌کاراکتری الزامی است.' });
      if(!validEmail(email)||!validPassword(password))return res.status(400).json({error:'ایمیل معتبر و رمز ۱۲ تا ۱۲۸ نویسه‌ای با حرف بزرگ انگلیسی A–Z، رقم 0–9 و نشانه ویژه ASCII مانند !@#$% لازم است.'});
      const normalizedEmail = email.trim().toLowerCase();
      const db = readDb();

      if (db.users.some(u => u.email.toLowerCase() === normalizedEmail)) {
        return res.status(400).json({ error: 'این ایمیل قبلاً ثبت نام شده است.' });
      }

      // Check if email is in personnel allowlist
      const allowlistEntry = db.adminAllowlist.find(a => a.email.toLowerCase() === normalizedEmail);
      const isStaff = false;
      const assignedRole = 'student';

      const passwordHash = hashPassword(password);

      const newUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || '',
        role: assignedRole,
        isStaff,
        createdAt: new Date().toISOString(),
        passwordHash,
        interests: interests || [],
        progress: {},
        persianFirstName,
        persianLastName,
        englishFirstName, englishLastName, educationOther,
        educationLevel,
        semester,
        major
      };

      db.users.push(newUser);
      writeDb(db);

      addAuditLog('USER_REGISTER', `${newUser.name} (${newUser.email})`, `نقش اختصاص یافته: ${newUser.role}`, req);

      const { passwordHash: _, ...safeUser } = newUser;
      const token = process.env.EMAIL_LOGIN_REQUIRED==='true'?'':createSession(newUser, res);

      return res.json({ user: safeUser, token, requiresLogin:!token });
    } catch (err: any) {
      return res.status(500).json({ error: 'انجام درخواست ناموفق بود.' });
    }
  });

  // Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'ایمیل و رمز عبور را وارد کنید.' });
      }

      if (typeof email !== 'string' || typeof password !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 8) return res.status(400).json({ error: 'ایمیل معتبر و رمز حداقل هشت‌کاراکتری الزامی است.' });
      const normalizedEmail = email.trim().toLowerCase();
      const db = readDb();
      const user = db.users.find(u => u.email.toLowerCase() === normalizedEmail);

      if (!user || user.disabled || ((user as any).temporaryPasswordExpiresAt&&(user as any).temporaryPasswordExpiresAt<Date.now()) || ((user as any).accessLimit==='suspended'&&(!(user as any).limitUntil||(user as any).limitUntil>Date.now())) || !USER_ROLES.includes(user.role as any) || (user.isDemo && !demoMode) || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: 'ایمیل یا رمز عبور نامعتبر است.' });
      }

      if (!user.passwordHash.startsWith('scrypt$')) { user.passwordHash = hashPassword(password); writeDb(db); }

      Object.assign(user,{lastLoginIp:requestIp(req),lastLoginAt:new Date().toISOString()});writeDb(db);
      addAuditLog('USER_LOGIN', `${user.name} (${user.email})`, `ورود موفقیت‌آمیز به عنوان ${user.role}`, req);

      const { passwordHash: _, ...safeUser } = user;
      const token = createSession(user, res);

      return res.json({ user: safeUser, token });
    } catch (err: any) {
      return res.status(500).json({ error: 'انجام درخواست ناموفق بود.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: Request, res: Response) => res.json({ user: safeUser((req as any).user) }));

  // Super-Admin Elevation with Elevation Code
  app.post('/api/auth/elevate',(_req:Request,res:Response)=>res.status(410).json({error:'تخصیص نقش فقط از پنل مدیر کل انجام می‌شود.'}));

  // ─────────────────────────────────────────────
  // ADMIN & PERSONNEL MANAGEMENT
  // ─────────────────────────────────────────────

  // Overview metrics
  app.get('/api/admin/overview', (req: Request, res: Response) => {
    const db = readDb();
    const metrics = {
      totalUsers: db.users.length,
      totalStaff: db.users.filter(u => u.isStaff || u.role === 'admin' || u.role === 'superadmin').length,
      totalOrders: db.orders.length,
      pendingOrders: db.orders.filter(o => o.status === 'در حال بررسی' || o.status === 'درخواست ثبت شد').length,
      totalRevenue: db.orders.filter(o=>['تأیید و پرداخت شد','تکمیل شده'].includes(o.status)).reduce((sum, o) => sum + (o.amount || 0), 0),
      totalLeads: db.telegramLeads.length,
      publishedNews: ((db as any).researchArticles||[]).filter((a:any)=>a.status==='published').length,
      activeCourses: db.courses.length,
      publishedPodcasts: db.podcasts.length,
      activeNotes: db.notes.length,
      recentAuditLogs: ((req as any).user?.role==='superadmin'?db.auditLogs:db.auditLogs.filter((log:any)=>log.actorId===(req as any).user?.id)).slice(0,10),
      allowlistCount: db.adminAllowlist.length,
      botSyncStatus: db.botConfig.status
    };
    if(!canAdmin(getAuthUser(req),'finance'))delete (metrics as any).totalRevenue;
    return res.json(metrics);
  });

  // Staff and allowlist
  app.get('/api/admin/staff', (req: Request, res: Response) => {
    const db = readDb();
    const staffUsers = db.users
      .filter(u => u.isStaff || u.role === 'admin' || u.role === 'superadmin')
      .map(({ passwordHash, ...safe }) => safe);

    return res.json({
      staffUsers,
      allowlist: db.adminAllowlist,
      elevationCodes: db.elevationCodes
    });
  });

  // Comprehensive Permissions Matrix (Available to Level 1 Admin & Super Admin)
  app.post('/api/admin/staff/allowlist', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const { email, role, notes, requesterEmail } = req.body;
      if (role && !['admin','superadmin'].includes(role)) return res.status(400).json({error:'نقش مدیریتی معتبر نیست.'});
      if (!email) return res.status(400).json({ error: 'ایمیل الزامی است.' });

      const normalizedEmail = email.trim().toLowerCase();
      const db = readDb();

      const existingIndex = db.adminAllowlist.findIndex(a => a.email.toLowerCase() === normalizedEmail);
      if (existingIndex >= 0) {
        db.adminAllowlist[existingIndex] = {
          email: normalizedEmail,
          role: role || 'admin',
          notes: notes || '',
          addedAt: new Date().toISOString(),
          addedBy: requesterEmail || 'مدیر ارشد'
        };
      } else {
        db.adminAllowlist.push({
          email: normalizedEmail,
          role: role || 'admin',
          notes: notes || '',
          addedAt: new Date().toISOString(),
          addedBy: requesterEmail || 'مدیر ارشد'
        });
      }

      // If user already exists, update role immediately
      const targetUser = db.users.find(u => u.email.toLowerCase() === normalizedEmail);
      if (targetUser) {
        targetUser.role = role || 'admin';
        targetUser.isStaff = true;
      }

      writeDb(db);
      addAuditLog('ALLOWLIST_ADD', (req as any).user.name, `افزودن ${normalizedEmail} به عنوان ${role}`, req);

      return res.json({ success: true, allowlist: db.adminAllowlist });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Remove email from allowlist (Guarded: Only Super Admin)
  app.delete('/api/admin/staff/allowlist/:email', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const email = decodeURIComponent(req.params.email).toLowerCase();
      if (email === OWNER_EMAIL) {
        return res.status(403).json({ error: 'حذف ایمیل مدیر اصلی سیستم غیرمجاز است.' });
      }

      const db = readDb();
      db.adminAllowlist = db.adminAllowlist.filter(a => a.email.toLowerCase() !== email);

      const targetUser = db.users.find(u => u.email.toLowerCase() === email);
      if (targetUser) {
        targetUser.role = 'student';
        targetUser.isStaff = false;
      }

      writeDb(db);
      addAuditLog('ALLOWLIST_REMOVE', (req as any).user.name, `حذف دسترسی پرسنل برای ${email}`, req);

      return res.json({ success: true, allowlist: db.adminAllowlist });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Generate elevation code (Guarded: Only Super Admin)
  app.post('/api/admin/staff/generate-code', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const { role, maxUses, expiresAt, requesterEmail } = req.body;
      if (role && !['admin','superadmin'].includes(role)) return res.status(400).json({error:'نقش مدیریتی معتبر نیست.'});
      const code = `BIO-${role?.toUpperCase() || 'ADMIN'}-${crypto.randomBytes(16).toString('hex').toUpperCase()}`;

      const db = readDb();
      const newCode = {
        code,
        role: role || 'admin',
        maxUses: Number(maxUses) || 5,
        usedCount: 0,
        createdBy: (req as any).user.name || requesterEmail || 'مدیر ارشد',
        expiresAt: expiresAt || '2027-12-31'
      };

      db.elevationCodes.push(newCode);
      writeDb(db);

      addAuditLog('GENERATE_ELEVATION_CODE', (req as any).user.name, `تولید کد ارتقای جدید با نقش ${role}`, req);

      return res.json({ success: true, code: newCode });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Audit logs
  app.get('/api/admin/audit-logs', (req: Request, res: Response) => {
    const db = readDb();
    const actor=getAuthUser(req);return res.json(actor?.role==='superadmin'?db.auditLogs:db.auditLogs.filter((log:any)=>log.actorId===actor?.id));
  });

  // ─────────────────────────────────────────────
  // CMS CONTENT ENDPOINTS
  // ─────────────────────────────────────────────

  // The question dataset is authoritative in SQLite. Legacy array replacement is intentionally disabled.
  const questionEditor = (req: Request, res: Response, next: NextFunction) => {
    const user = getAuthUser(req);
    if (!user || !['superadmin','admin'].includes(user.role)) return res.status(user ? 403 : 401).json({ error: 'دسترسی ویرایش بانک سؤال لازم است.' });
    (req as any).user = user; next();
  };
  const questionAction = (fn: (req: Request, res: Response) => any) => (req: Request, res: Response) => {
    try { return fn(req, res); } catch (err: any) { console.error('Question bank:', err.message); return res.status(err instanceof QuestionError ? err.status : 500).json({ error: err instanceof QuestionError ? err.message : 'ذخیره‌سازی سؤال ناموفق بود؛ دوباره تلاش کنید.' }); }
  };
  registerPlansV5(app,{readDb,writeDb,getAuthUser,questionStore});
  registerSms(app,{readDb,writeDb,getAuthUser});
  registerAutomaticSms(app,{readDb,getAuthUser});
  registerTeamCms(app,{readDb,writeDb,getAuthUser,addAuditLog});
  registerAdminActions(app,{readDb,writeDb,getAuthUser});
  registerExamsV5(app,{store:questionStore,readDb,getAuthUser,rateLimiter});
  registerStudyV5(app,{store:questionStore,readDb,getAuthUser});
  registerLearning(app,{store:questionStore,readDb,getAuthUser,rateLimiter});
  app.get('/api/questions/facets', questionAction((req, res) => res.json(questionStore.facets(req.query))));
  app.get('/api/questions', questionAction((req, res) => {
    const access = questionAccess(readDb(), getAuthUser(req));
    const query={...req.query,...(typeof req.query.collection==='string'?{collectionScopes:collectionScopes(readDb(),getAuthUser(req),req.query.collection)}:{})};
    const result = questionStore.list(query, false, access.staff ? null : access.scopes);
    const totalMatching = questionStore.list({ ...query, limit: 1 }).total;
    res.json({ ...result, access: { ...access, totalMatching, lockedCount: totalMatching-result.total } });
  }));
  app.get('/api/question-subscriptions', (req: Request, res: Response) => {
    const db=readDb(), user=getAuthUser(req);
    res.json({ plans: subscriptionPlans(db).map((p:any)=>({...p,matchingCount:questionStore.list({scope:p.scope||{system:p.system},limit:1},false,null).total})), access: questionAccess(db,user), orders: user ? db.orders.filter((o:any)=>o.userId===user.id && o.serviceType==='question_subscription') : [] });
  });
  app.post('/api/question-subscriptions/receipt', requireAuth, rateLimiter('question-subscriptions',10,600000), (req: Request, res: Response) => {
    const db=readDb(), user=(req as any).user;
    const plan=subscriptionPlans(db).find(p=>p.system===req.body.system && p.enabled);
    if(!plan || !Number.isSafeInteger(plan.priceToman) || plan.priceToman<=0) return res.status(400).json({error:'این اشتراک اکنون قابل خرید نیست.'});
    const trackingCode=normalizeText(req.body.trackingCode);
    if(!/^[0-9]{4,30}$/.test(trackingCode))return res.status(400).json({error:'شماره پیگیری بانکی معتبر (۴ تا ۳۰ رقم) لازم است.'});
    if(req.body.amount!==undefined && Number(req.body.amount)!==plan.priceToman*10)return res.status(400).json({error:'مبلغ سفارش با قیمت اشتراک مطابقت ندارد.'});
    if(db.orders.some((o:any)=>normalizeText(o.receipt?.trackingCode)===trackingCode))return res.status(409).json({error:'این شماره پیگیری قبلاً ثبت شده است.'});
    if(db.orders.some((o:any)=>o.userId===user.id && o.serviceType==='question_subscription' && o.subscriptionSystem===plan.system && ['در انتظار تأیید رسید','در حال بررسی'].includes(o.status)))return res.status(409).json({error:'درخواست همین عضو در انتظار بررسی مالی است. وضعیت را از سوابق خرید ببینید.'});
    const order:any={id:crypto.randomUUID(),userId:user.id,userName:user.name,userEmail:user.email,userPhone:user.phone||'',serviceType:'question_subscription',serviceId:QUESTION_SERVICE_PREFIX+plan.system,serviceTitle:plan.title,subscriptionSystem:plan.system,subscriptionScope:structuredClone(plan.scope||{system:plan.system}),subscriptionDurationDays:plan.durationDays,amount:plan.priceToman*10,status:'در انتظار تأیید رسید',receipt:{trackingCode,payerName:String(req.body.payerName||user.name).slice(0,120),payerCardEnd:String(req.body.payerCardEnd||'').slice(-4),submittedAt:new Date().toISOString()},note:String(req.body.note||'').slice(0,2000),createdAt:new Date().toISOString()};
    db.orders.unshift(order); writeDb(db); addAuditLog('QUESTION_SUBSCRIPTION_RECEIPT',user.name,order.id,req);
    res.status(201).json({order,message:'رسید ثبت شد. اشتراک پس از تأیید پرداخت توسط مسئول مالی فعال می‌شود.'});
  });
  app.use('/api/admin/questions', questionEditor);
  app.get('/api/admin/questions/subscription-plans', requireSuperAdmin, (req: Request, res: Response)=>res.json(subscriptionPlans(readDb())));
  app.put('/api/admin/questions/subscription-plans', requireSuperAdmin, (req: Request, res: Response)=>{
    const plans=req.body.plans;
    if(!Array.isArray(plans) || plans.length!==questionOrgans.length || new Set(plans.map(p=>p.system)).size!==questionOrgans.length || plans.some(p=>!questionOrgans.some(s=>s.id===p.system) || !Number.isSafeInteger(p.priceToman) || p.priceToman<1000 || p.priceToman>100000000 || !Number.isInteger(p.durationDays) || p.durationDays<1 || p.durationDays>3660 || typeof p.enabled!=='boolean'))return res.status(400).json({error:'پلن‌ها باید عضو معتبر، مبلغ تومانی و مدت روز معتبر داشته باشند.'});
    const db:any=readDb();db.questionSubscriptionPlans=Object.fromEntries(plans.map(p=>[p.system,{priceToman:p.priceToman,durationDays:p.durationDays,enabled:p.enabled}]));writeDb(db);addAuditLog('QUESTION_SUBSCRIPTION_PLANS',(req as any).user.name,'تنظیم اشتراک اعضا',req);res.json(subscriptionPlans(db));
  });
  app.get('/api/admin/questions/export', questionAction((_req, res) => {
    res.setHeader('Content-Disposition', `attachment; filename="bionova-questions-${Date.now()}.json"`);
    res.json(questionStore.export());
  }));
  app.post('/api/admin/questions/import/preview', questionAction((req, res) => {
    const { items, duplicates, errors } = questionStore.previewImport(req.body); res.json({ ready: items.length, duplicates, errors });
  }));
  app.post('/api/admin/questions/import', questionAction((req, res) => res.json(questionStore.import(req.body, (req as any).user.id))));
  app.get('/api/admin/questions', questionAction((req, res) => res.json(questionStore.list(req.query, true))));
  app.post('/api/admin/questions', questionAction((req, res) => { questionStore.backup(); res.status(201).json(questionStore.save(req.body, (req as any).user.id)); }));
  app.get('/api/admin/questions/:id/history', questionAction((req, res) => res.json(questionStore.history(req.params.id))));
  app.put('/api/admin/questions/:id', questionAction((req, res) => { questionStore.backup(); res.json(questionStore.save(req.body, (req as any).user.id, req.params.id)); }));
  app.delete('/api/admin/questions/:id', questionAction((req, res) => res.json(questionStore.setDeleted(req.params.id, req.body.version, true, (req as any).user.id))));
  app.post('/api/admin/questions/:id/restore', questionAction((req, res) => res.json(questionStore.setDeleted(req.params.id, req.body.version, false, (req as any).user.id))));
  app.put('/api/cms/questions', (_req: Request, res: Response) => res.status(409).json({ error: 'برای محافظت از دیتاست، ثبت و ویرایش سؤال را از فرم جدید بانک سؤال انجام دهید.' }));

  app.get('/api/cms/all', (req: Request, res: Response) => {
    const db = readDb(); const user = getAuthUser(req); const staff = user && ['superadmin','admin'].includes(user.role);
    return res.json({ site: db.siteSettings || {}, departments: db.departments || [], team: db.team || [], courses: (db.courses || []).map((course: any) => { const { onlineAccessUrl, sessionFiles, recordings, waitlist, ...safe } = course; const enrolled = user && db.orders.some((o: any) => o.userId === user.id && o.serviceId === course.id && ['تأیید و پرداخت شد','تکمیل شده'].includes(o.status)); const canRead = staff || enrolled; return { ...safe, onlineAccessUrl: canRead && course.onlineLinkReleased ? onlineAccessUrl : undefined, recordings: canRead ? recordings : [], sessionFiles: canRead ? sessionFiles : (sessionFiles || []).map(({ fileUrl, ...file }: any) => file) }; }), news: (db.researchArticles || []).filter((a: any) => a.status === 'published').map((a:any)=>withResearchAuthor(a,db.users)), podcasts: (db.podcasts || []).filter((p:any)=>staff || p.published!==false && !p.deletedAt), notes: db.notes || [], questions: [], departmentResources: (db.departmentResources || []).filter((r: any) => staff || r.publicationStatus === 'published'), discountCodes: staff ? db.discountCodes : [], telegramLeads: staff ? db.telegramLeads : [] });
  });

  for (const [endpoint, key] of [['courses', 'courses'], ['notes', 'notes'], ['discounts', 'discountCodes']] as const) {
    app.put(`/api/cms/${endpoint}`, (req: Request, res: Response) => {
      if (!Array.isArray(req.body)) return res.status(400).json({ error: 'فهرست معتبر الزامی است.' });
      const db = readDb();
      if(key==='courses')for(const c of req.body){const old=db.courses.find((v:any)=>v.id===c.id);if((!old||c.startsAt!==old.startsAt)&&(!c.startsAt||!Number.isFinite(Date.parse(c.startsAt))))return res.status(400).json({error:'تاریخ و ساعت شروع معتبر لازم است.'});if(!old||c.imageUrl!==old.imageUrl){const issue=squareImageError(__dirname,c.imageUrl);if(issue)return res.status(400).json({error:issue});}if(!old||c.bannerUrl!==old.bannerUrl){if(!c.bannerUrl)return res.status(400).json({error:'بنر کارگاه لازم است.'});const issue=researchCoverError(__dirname,{coverUrl:c.bannerUrl});if(issue)return res.status(400).json({error:issue});}}
      (db as any)[key] = key==='courses'?req.body.map((c:any)=>({...db.courses.find((v:any)=>v.id===c.id),...c})):req.body;
      writeDb(db); return res.json({ success: true, items: (db as any)[key] });
    });
  }
  app.put('/api/cms/media', (req: Request, res: Response) => {
    if (!Array.isArray(req.body)) return res.status(400).json({ error: 'فهرست محتوا معتبر نیست.' });
    const db = readDb();
    const requestedPodcasts=req.body.filter((item:any)=>item.type==='podcast');
    if(JSON.stringify(requestedPodcasts)!==JSON.stringify(db.podcasts||[]))return res.status(409).json({error:'پادکست را از پنل جداگانه پادکست ثبت و ویرایش کنید.'});
    const news = req.body.filter((item: any) => item.type === 'news');
    for(const item of news){
      const previous=(db.researchArticles||[]).find((a:any)=>a.id===item.id);
      const candidate={...item,body:item.content||item.body||item.description||''};
      const changed=!previous||previous.status!=='published'||item.coverUrl!==previous.coverUrl||item.coverImage!==previous.coverImage||JSON.stringify(item.tags||[])!==JSON.stringify(previous.tags||[])||candidate.body!==(previous.body||previous.content||'')||JSON.stringify(item.references||[])!==JSON.stringify(previous.references||[])||item.sourceUrl!==previous.sourceUrl;
      if(changed){const coverIssue=researchCoverError(__dirname,candidate);if(coverIssue)return res.status(400).json({error:coverIssue});}
      if(item.published!==false&&changed){const issue=researchPublicationError(candidate);if(issue)return res.status(400).json({error:issue});}
    }
    db.news = news;
    const pending = (db.researchArticles || []).filter((item: any) => item.status !== 'published');
    db.researchArticles = [...news.map((item:any)=>{
      const existing=(db.researchArticles||[]).find((a:any)=>a.id===item.id);
      const authorId=existing?.authorId||existing?.submittedBy||(req as any).user.id;
      const authorAccount=db.users.find((account:any)=>account.id===authorId);
      return {...item,tags:researchKeywords(item.tags),authorId,submittedBy:existing?.submittedBy||authorId,summary:item.description||item.summary||'',body:item.content||item.body||item.description||'',content:item.content||item.body||item.description||'',status:item.published===false?'draft':'published',references:item.references||[],authorName:authorAccount?.name||existing?.authorName||'نویسنده',authorAvatar:authorAccount?.avatarUrl||'',authorAvatarUrl:authorAccount?.avatarUrl||''};
    }), ...pending.filter((item:any)=>!news.some((n:any)=>n.id===item.id))];
    writeDb(db); return res.json({ success: true });
  });
  app.delete('/api/admin/demo-data', async(req: Request, res: Response) => {
    try{await fullBackups.create()}catch(e:any){return res.status(409).json({error:'پیش از پاکسازی باید بکاپ کامل ساخته شود: '+e.message})}
    const db = readDb(); questionStore.clearDemo((req as any).user.id); clearDemoData(db); writeDb(db);
    return res.json({ success: true, message: 'داده‌های نمونهٔ علامت‌گذاری‌شده حذف شدند.' });
  });
  app.get('/api/cms/media', (req: Request, res: Response) => { const db = readDb(); const staff=['superadmin','admin'].includes(getAuthUser(req)?.role); return res.json({ news:(db.news||[]).filter((n:any)=>staff||n.published!==false), podcasts:(db.podcasts||[]).filter((p:any)=>staff||p.published!==false&&!p.deletedAt) }); });

  // News CRUD
  app.post('/api/cms/news', (req: Request, res: Response) => {
    const db = readDb();
    const item = { ...req.body, id: `news-${Date.now()}` };
    db.news.unshift(item);
    writeDb(db);
    addAuditLog('CMS_ADD_NEWS', 'مدیر محتوا', item.title, req);
    return res.json({ success: true, item, news: db.news });
  });

  app.put('/api/cms/news/:id', (req: Request, res: Response) => {
    const db = readDb();
    const index = db.news.findIndex(n => n.id === req.params.id);
    if (index >= 0) {
      db.news[index] = { ...db.news[index], ...req.body };
      writeDb(db);
      addAuditLog('CMS_UPDATE_NEWS', 'مدیر محتوا', db.news[index].title, req);
      return res.json({ success: true, item: db.news[index], news: db.news });
    }
    return res.status(404).json({ error: 'خبر یافت نشد' });
  });

  app.delete('/api/cms/news/:id', (req: Request, res: Response) => {
    const db = readDb();
    db.news = db.news.filter(n => n.id !== req.params.id);
    writeDb(db);
    addAuditLog('CMS_DELETE_NEWS', 'مدیر محتوا', req.params.id, req);
    return res.json({ success: true, news: db.news });
  });

  app.get('/api/cms/podcasts',(req:Request,res:Response)=>{const staff=['superadmin','admin'].includes(getAuthUser(req)?.role);res.json(readDb().podcasts.filter((p:any)=>staff||p.published!==false&&!p.deletedAt))});
  // Podcasts CRUD
  app.post('/api/cms/podcasts', (req: Request, res: Response) => {
    const db = readDb();
    if(!String(req.body.title||'').trim())return res.status(400).json({error:'عنوان پادکست الزامی است.'});
    if(req.body.published!==false&&!(localAsset(__dirname,req.body.audioUrl)&&/\.(mp3|ogg)$/i.test(req.body.audioUrl)))return res.status(400).json({error:'برای انتشار، فایل MP3 یا OGG واقعی روی سرور بارگذاری کنید.'});
    const durationIssue=podcastDurationError(req.body);if(durationIssue)return res.status(400).json({error:durationIssue});
    const item = { ...req.body, type:'podcast', id: crypto.randomUUID(),createdAt:new Date().toISOString() };
    db.podcasts.unshift(item);
    writeDb(db);
    addAuditLog('CMS_ADD_PODCAST', 'مدیر محتوا', item.title, req);
    return res.json({ success: true, item, podcasts: db.podcasts });
  });

  app.put('/api/cms/podcasts/:id', (req: Request, res: Response) => {
    const db = readDb();
    const index = db.podcasts.findIndex(p => p.id === req.params.id);
    if (index >= 0) {
      const updated={...db.podcasts[index],...req.body,id:db.podcasts[index].id,type:'podcast'};const issue=podcastDurationError(updated);if(issue)return res.status(400).json({error:issue});
      if(updated.published!==false&&!(localAsset(__dirname,updated.audioUrl)&&/\.(mp3|ogg)$/i.test(updated.audioUrl)))return res.status(400).json({error:'فایل MP3 یا OGG واقعی روی سرور لازم است.'});
      db.podcasts[index] = updated;
      writeDb(db);
      addAuditLog('CMS_UPDATE_PODCAST', 'مدیر محتوا', db.podcasts[index].title, req);
      return res.json({ success: true, item: db.podcasts[index], podcasts: db.podcasts });
    }
    return res.status(404).json({ error: 'پادکست یافت نشد' });
  });

  app.delete('/api/cms/podcasts/:id', (req: Request, res: Response) => {
    const db = readDb();
    const podcast=db.podcasts.find(p=>p.id===req.params.id);if(!podcast)return res.status(404).json({error:'پادکست پیدا نشد.'});Object.assign(podcast,{published:false,deletedAt:new Date().toISOString()});
    writeDb(db);
    addAuditLog('CMS_DELETE_PODCAST', 'مدیر محتوا', req.params.id, req);
    return res.json({ success: true, podcasts: db.podcasts });
  });

  // Courses CRUD
  app.post('/api/cms/courses', (req: Request, res: Response) => {
    const db = readDb();
    const item = { ...req.body, id: `course-${Date.now()}` };
    db.courses.unshift(item);
    writeDb(db);
    addAuditLog('CMS_ADD_COURSE', 'مدیر آموزش', item.title, req);
    return res.json({ success: true, item, courses: db.courses });
  });

  app.delete('/api/cms/courses/:id', (req: Request, res: Response) => {
    const db = readDb();
    db.courses = db.courses.filter(c => c.id !== req.params.id);
    writeDb(db);
    addAuditLog('CMS_DELETE_COURSE', 'مدیر آموزش', req.params.id, req);
    return res.json({ success: true, courses: db.courses });
  });

  // Update Course / Event Details
  app.put('/api/cms/courses/:id', (req: Request, res: Response) => {
    const db = readDb();
    const idx = db.courses.findIndex(c => c.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'دوره مورد نظر یافت نشد.' });
    }
    db.courses[idx] = { ...db.courses[idx], ...req.body };
    writeDb(db);
    addAuditLog('CMS_UPDATE_COURSE', 'مدیر رویدادها', db.courses[idx].title, req);
    return res.json({ success: true, course: db.courses[idx], courses: db.courses });
  });

  // Release Online Meeting Platform Link (e.g. 3 hours before event or when ready)
  app.post('/api/admin/events/:id/release-link', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      const { onlineAccessUrl, notes } = req.body;
      if (onlineAccessUrl) course.onlineAccessUrl = onlineAccessUrl;
      course.onlineLinkReleased = true;
      if (notes) course.releaseTimingNotes = notes;

      // Broadcast high-priority in-app notification to all registered participants
      const notif = {
        id: 'notif-'+crypto.randomUUID(),
        userId: 'all',
        title: `🔓 لینک ورود به جلسه فعال شد: ${course.title}`,
        message: `لینک ورود مستقیم به محیط آنلاین (${course.onlinePlatform || 'پلتفرم وبینار'}) فعال گردید: ${course.onlineAccessUrl || 'در صفحه رویداد موجود است'}. لطفاً برای ورود آماده باشید.`,
        link: `/courses`,
        type: 'event_link_release',
        courseId: course.id,
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.unshift(notif);
      writeDb(db);

      addAuditLog(
        'RELEASE_EVENT_LINK',
        'مدیر رویدادها',
        `انتشار لینک جلسه «${course.title}» - پلتفرم: ${course.onlinePlatform || 'آنلاین'}`,
        req
      );

      return res.json({
        success: true,
        message: 'لینک جلسه آنلاین با موفقیت منتشر و نوتیفیکیشن برای کاربران ارسال شد.',
        course
      });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Send "Today's Reminder" (یادآوری امروز)
  app.post('/api/admin/events/:id/send-reminder', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      const { customMessage, eventHour } = req.body;
      const defaultMsg = `کاربر گرامی، رویداد «${course.title}» امروز برگزار می‌شود.${eventHour ? ` ساعت شروع: ${eventHour}.` : ''} لطفاً به‌موقع در پلتفرم یا سالن برگزاری حضور به هم رسانید.`;

      const notif = {
        id: 'notif-'+crypto.randomUUID(),
        userId: 'all',
        title: `⏰ یادآوری برگزاری رویداد امروز: ${course.title}`,
        message: customMessage || defaultMsg,
        link: `/courses`,
        type: 'event_reminder',
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.unshift(notif);
      writeDb(db);

      addAuditLog(
        'EVENT_TODAY_REMINDER',
        'مدیر رویدادها',
        `ارسال یادآوری روز برگزاری رویداد: «${course.title}»`,
        req
      );

      return res.json({
        success: true,
        message: 'پیام یادآوری امروز با موفقیت برای شرکت‌کنندگان ارسال شد.'
      });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Upload & Attach Supplementary Files (Pamphlets, Booklets, Slides)
  app.post('/api/admin/events/:id/files', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      if (!course.sessionFiles) course.sessionFiles = [];

      const {
        title,
        sessionNumber,
        sessionTitle,
        fileType,
        fileName,
        fileSize,
        fileUrl,
        releaseTiming
      } = req.body;

      if (!title || !fileUrl) {
        return res.status(400).json({ error: 'عنوان فایل و آدرس فایل الزامی است.' });
      }

      const newFile = {
        id: `sf-${Date.now()}`,
        sessionNumber: Number(sessionNumber) || 1,
        sessionTitle: sessionTitle || `جلسه ${sessionNumber || 1}`,
        title: title.trim(),
        fileType: fileType || 'pdf',
        fileName: fileName || `${title}.${fileType || 'pdf'}`,
        fileSize: fileSize || '2.5 MB',
        fileUrl,
        releaseTiming: releaseTiming || 'before_event',
        uploadedAt: new Date().toISOString()
      };

      course.sessionFiles.push(newFile);

      // Notify registered attendees that new course booklet/slides were added
      const notif = {
        id: 'notif-'+crypto.randomUUID(),
        userId: 'all',
        title: `📚 فایل تکمیلی جدید: ${newFile.title}`,
        message: `کتابچه/اسلاید مربوط به «${course.title}» در پنل کاربری بخش فایل‌های من قرار گرفت.`,
        link: `/dashboard`,
        type: 'event_materials',
        courseId: course.id,
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.unshift(notif);
      writeDb(db);

      addAuditLog(
        'UPLOAD_EVENT_FILE',
        'مدیر محتوا و فایل‌ها',
        `بارگذاری فایل «${newFile.title}» برای رویداد «${course.title}»`,
        req
      );

      return res.json({
        success: true,
        message: 'فایل تکمیلی با موفقیت ثبت و به اطلاع کاربران رسید.',
        file: newFile,
        files: course.sessionFiles
      });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Delete Supplementary File
  app.delete('/api/admin/events/:id/files/:fileId', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course || !course.sessionFiles) {
        return res.status(404).json({ error: 'رویداد یا فایل یافت نشد.' });
      }

      course.sessionFiles = course.sessionFiles.filter((f: any) => f.id !== req.params.fileId);
      writeDb(db);

      addAuditLog(
        'DELETE_EVENT_FILE',
        'مدیر محتوا و فایل‌ها',
        `حذف فایل ${req.params.fileId} از رویداد ${course.title}`,
        req
      );

      return res.json({ success: true, files: course.sessionFiles });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Update Event Physical or Online Location
  app.patch('/api/admin/events/:id/location', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      const { physicalAddress, locationNotes, onlinePlatform } = req.body;
      if (physicalAddress !== undefined) course.physicalAddress = physicalAddress;
      if (locationNotes !== undefined) course.locationNotes = locationNotes;
      if (onlinePlatform !== undefined) course.onlinePlatform = onlinePlatform;

      // Broadcast location update
      const notif = {
        id: 'notif-'+crypto.randomUUID(),
        userId: 'all',
        title: `📍 به‌روزرسانی مکان و مشخصات برگزاری: ${course.title}`,
        message: `اطلاعات مکان برگزاری رویداد به‌روزرسانی شد. مکان: ${physicalAddress || onlinePlatform || 'در پنل رویداد'}.`,
        link: `/courses`,
        type: 'event_location_update',
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.unshift(notif);
      writeDb(db);

      addAuditLog(
        'UPDATE_EVENT_LOCATION',
        'مدیر رویدادها',
        `به‌روزرسانی نشانی رویداد «${course.title}»`,
        req
      );

      return res.json({ success: true, course });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // REVIEWS & FEEDBACK
  // ─────────────────────────────────────────────
  app.get('/api/reviews', (req: Request, res: Response) => {
    const db = readDb();
    const reviews = (db as any).reviews || [];
    const { eventId, status } = req.query;

    let filtered = reviews;
    if (eventId) filtered = filtered.filter((r: any) => r.eventId === eventId);
    if (status) filtered = filtered.filter((r: any) => r.status === status);

    return res.json(filtered);
  });

  app.post('/api/reviews', (req: Request, res: Response) => {
    try {
      const db = readDb();
      if (!(db as any).reviews) (db as any).reviews = [];

      const {
        eventId,
        eventTitle,
        userId,
        userName,
        userAvatar,
        rating,
        professorRating,
        venueRating,
        organizationRating,
        additionalFeedback,
        comment
      } = req.body;

      if (!rating && !comment && !additionalFeedback) {
        return res.status(400).json({ error: 'امتیاز و متن بازخورد الزامی است.' });
      }

      const overallRating = Math.min(5, Math.max(1, Number(rating) || 5));
      const pRating = professorRating ? Math.min(5, Math.max(1, Number(professorRating))) : overallRating;
      const vRating = venueRating ? Math.min(5, Math.max(1, Number(venueRating))) : overallRating;
      const oRating = organizationRating ? Math.min(5, Math.max(1, Number(organizationRating))) : overallRating;

      const newReview = {
        id: `rev-${Date.now()}`,
        eventId: eventId || 'general',
        eventTitle: eventTitle || 'رویداد بایونوا',
        userId: userId || 'guest',
        userName: userName || 'کاربر گرامی',
        userAvatar: userAvatar || '',
        rating: overallRating,
        professorRating: pRating,
        venueRating: vRating,
        organizationRating: oRating,
        comment: (comment || additionalFeedback || '').trim(),
        additionalFeedback: (additionalFeedback || '').trim(),
        createdAt: new Date().toISOString(),
        status: 'approved', // auto-approve default or pending
        adminReply: null
      };

      (db as any).reviews.unshift(newReview);
      writeDb(db);

      addAuditLog(
        'SUBMIT_REVIEW',
        newReview.userName,
        `ثبت بازخورد (استاد: ${pRating}، فضا: ${vRating}، هماهنگی: ${oRating}) برای «${newReview.eventTitle}»`,
        req
      );

      return res.json({ success: true, review: newReview });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.patch('/api/reviews/:id/status', (req: Request, res: Response) => {
    const db = readDb();
    const review = ((db as any).reviews || []).find((r: any) => r.id === req.params.id);
    if (!review) return res.status(404).json({ error: 'نظر یافت نشد.' });

    const { status } = req.body;
    if (status) review.status = status;
    writeDb(db);

    return res.json({ success: true, review });
  });

  app.post('/api/reviews/:id/reply', (req: Request, res: Response) => {
    const db = readDb();
    const review = ((db as any).reviews || []).find((r: any) => r.id === req.params.id);
    if (!review) return res.status(404).json({ error: 'نظر یافت نشد.' });

    const { reply } = req.body;
    review.adminReply = reply;
    writeDb(db);

    return res.json({ success: true, review });
  });

  app.delete('/api/reviews/:id', (req: Request, res: Response) => {
    const db = readDb();
    (db as any).reviews = ((db as any).reviews || []).filter((r: any) => r.id !== req.params.id);
    writeDb(db);
    return res.json({ success: true });
  });

  // ─────────────────────────────────────────────
  // DYNAMIC SOCIAL MEDIA LINKS
  // ─────────────────────────────────────────────
  app.get('/api/social-links', (req: Request, res: Response) => {
    const db = readDb();
    return res.json((db as any).socialLinks || []);
  });

  app.post('/api/social-links', (req: Request, res: Response) => {
    try {
      const db = readDb();
      if (!(db as any).socialLinks) (db as any).socialLinks = [];

      const { platform, title, url, icon, active, showInHeader, showInFooter } = req.body;
      if (!title || !url) return res.status(400).json({ error: 'عنوان و لینک الزامی است.' });

      const newLink = {
        id: `soc-${Date.now()}`,
        platform: platform || 'other',
        title: title.trim(),
        url: url.trim(),
        icon: icon || 'Globe',
        active: active !== undefined ? active : true,
        showInHeader: showInHeader !== undefined ? showInHeader : true,
        showInFooter: showInFooter !== undefined ? showInFooter : true
      };

      (db as any).socialLinks.push(newLink);
      writeDb(db);

      addAuditLog('ADD_SOCIAL_LINK', 'مدیر ارتباطات', `افزودن پلتفرم ${newLink.title}`, req);
      return res.json({ success: true, link: newLink, links: (db as any).socialLinks });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.put('/api/social-links/:id', (req: Request, res: Response) => {
    const db = readDb();
    const links = (db as any).socialLinks || [];
    const idx = links.findIndex((l: any) => l.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'پلتفرم یافت نشد.' });

    links[idx] = { ...links[idx], ...req.body };
    writeDb(db);

    return res.json({ success: true, link: links[idx], links });
  });

  app.delete('/api/social-links/:id', (req: Request, res: Response) => {
    const db = readDb();
    (db as any).socialLinks = ((db as any).socialLinks || []).filter((l: any) => l.id !== req.params.id);
    writeDb(db);
    return res.json({ success: true, links: (db as any).socialLinks });
  });

  // ─────────────────────────────────────────────
  // FINANCIAL DEPARTMENT & REVENUE STATISTICS
  // ─────────────────────────────────────────────
  app.get('/api/admin/financial-stats', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const orders = db.orders || [];
      const courses = db.courses || [];

      // Overall aggregates
      let totalGrossRevenue = 0;
      let realizedApprovedRevenue = 0;
      let pendingRevenue = 0;
      let rejectedRevenue = 0;
      let totalOrdersCount = orders.length;
      let approvedOrdersCount = 0;
      let pendingOrdersCount = 0;
      let rejectedOrdersCount = 0;
      let pendingInquiriesCount = 0;
      let pendingInquiriesRevenue = 0;

      orders.forEach(o => {
        const amt = Number(o.amount) || 0;
        totalGrossRevenue += amt;

        if (o.status === 'تأیید و پرداخت شد' || o.status === 'تکمیل شده') {
          realizedApprovedRevenue += amt;
          approvedOrdersCount++;
        } else if (o.status === 'در انتظار تأیید رسید') {
          // Orders with an actual bank receipt in validation queue
          pendingRevenue += amt;
          pendingOrdersCount++;
        } else if (['در حال بررسی','درخواست ثبت شد'].includes(o.status)) {
          // Consultation inquiries without a receipt
          pendingInquiriesRevenue += amt;
          pendingInquiriesCount++;
        } else if (o.status === 'رد شده' || (o.status === 'لغو شد' || o.status === 'لغو شده') || o.status === 'نیازمند اصلاح یا رد شده') {
          rejectedRevenue += amt;
          rejectedOrdersCount++;
        }
      });

      // Per-Course / Per-Event Breakdown
      const perEventStats = courses.map(course => {
        const matchingOrders = orders.filter(
          o => (o.courseId === course.id) ||
               (o.serviceId === course.id && (!o.serviceTitle || o.serviceTitle.trim() === course.title.trim())) ||
               (o.serviceTitle && o.serviceTitle.trim() === course.title.trim())
        );

        let eventGross = 0;
        let eventRealized = 0;
        let eventPending = 0;
        let eventApprovedCount = 0;
        let eventPendingCount = 0;

        matchingOrders.forEach(o => {
          const amt = Number(o.amount) || 0;
          eventGross += amt;
          if (o.status === 'تأیید و پرداخت شد' || o.status === 'تکمیل شده') {
            eventRealized += amt;
            eventApprovedCount++;
          } else if (o.status === 'در انتظار تأیید رسید') {
            eventPending += amt;
            eventPendingCount++;
          }
        });

        const arpu = eventApprovedCount > 0 ? Math.round(eventRealized / eventApprovedCount) : 0;

        return {
          id: course.id,
          title: course.title,
          deliveryFormat: course.deliveryFormat || 'online',
          formatLabel: course.format || 'آنلاین',
          basePrice: course.priceAmount || 0,
          totalBookings: matchingOrders.length,
          approvedBookings: eventApprovedCount,
          pendingBookings: eventPendingCount,
          grossRevenue: eventGross,
          realizedRevenue: eventRealized,
          pendingRevenue: eventPending,
          arpu,
          physicalCapacity: course.physicalCapacity || 0,
          onlineCapacity: course.onlineCapacity || 0,
          occupancyRate: course.physicalCapacity
            ? Math.min(100, Math.round((eventApprovedCount / course.physicalCapacity) * 100))
            : Math.min(100, Math.round((eventApprovedCount / 100) * 100))
        };
      });

      return res.json({
        success: true,
        summary: {
          totalGrossRevenue,
          realizedApprovedRevenue,
          pendingRevenue,
          rejectedRevenue,
          totalOrdersCount,
          approvedOrdersCount,
          pendingOrdersCount,
          rejectedOrdersCount,
          pendingInquiriesCount,
          pendingInquiriesRevenue,
          currency: 'Rials',
          realizedApprovedTomans: Math.round(realizedApprovedRevenue / 10),
          pendingTomans: Math.round(pendingRevenue / 10),
          grossTomans: Math.round(totalGrossRevenue / 10)
        },
        perEventStats
      });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // RBAC PERMISSIONS MATRIX
  // ─────────────────────────────────────────────
  app.get('/api/admin/permissions-matrix', (req: Request, res: Response) => {
    const roles = [{role:'superadmin',nameFa:'مدیر کل',description:'همه امکانات ادمین، کاربران، امنیت و پشتیبان',rank:1},{role:'admin',nameFa:'ادمین',description:'دسترسی قابل تنظیم برای هر ادمین؛ حسابداری فقط با مجوز مدیرکل',rank:2},{role:'student',nameFa:'دانشجو',description:'حساب شخصی، محتوای مجاز و اشتراک‌ها',rank:3}];
    const permissionsMatrix = [
      {scope:'مدیریت کاربران و نقش‌ها',description:'ایجاد و تغییر دسترسی حساب‌ها',superadmin:true,admin:false,student:false},
      {scope:'سؤال و پاسخ تشریحی',description:'ثبت، ویرایش و انتشار سؤال',superadmin:true,admin:true,student:false},
      {scope:'پادکست و فایل‌ها',description:'آپلود و مدیریت فایل سرور',superadmin:true,admin:true,student:false},
      {scope:'دوره و رویداد و محتوا',description:'ثبت، ویرایش، حضور و مدارک',superadmin:true,admin:true,student:false},
      {scope:'سفارش و تأیید رسید',description:'امور مالی دوره و اشتراک؛ برای ادمین با مجوز حسابداری فعال می‌شود',superadmin:true,admin:false,student:false},
      {scope:'پشتیبان و امنیت',description:'پشتیبان همه داده‌ها و کنترل دسترسی',superadmin:true,admin:false,student:false},
      {scope:'حساب و اشتراک شخصی',description:'مشاهده اطلاعات و محتوای مجاز خود',superadmin:true,admin:true,student:true}
    ];
    return res.json({ success: true, roles, permissionsMatrix, currentPermissions:adminScopes(getAuthUser(req)) });
  });

  // ─────────────────────────────────────────────
  // ABANDONED CHECKOUT AUDIT & FUNNEL RECOVERY
  // ─────────────────────────────────────────────
  app.get('/api/admin/abandoned-checkouts', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).abandonedCheckouts || [];
    const totalLostRevenue = list.reduce((sum: number, item: any) => sum + (Number(item.amount) || 0), 0);
    const followedUpCount = list.filter((item: any) => item.status === 'followed_up').length;
    const convertedCount = list.filter((item: any) => item.status === 'converted').length;

    return res.json({
      success: true,
      list,
      analytics: {
        totalAbandoned: list.length,
        totalLostRevenueRials: totalLostRevenue,
        totalLostRevenueTomans: Math.round(totalLostRevenue / 10),
        followedUpCount,
        convertedCount,
        recoveryRate: list.length > 0 ? Math.round((convertedCount / list.length) * 100) : 0
      }
    });
  });

  app.post('/api/audit/abandoned-checkout', (req: Request, res: Response) => {
    try {
      const db = readDb();
      if (!(db as any).abandonedCheckouts) (db as any).abandonedCheckouts = [];

      const { userId, userName, userPhone, userEmail, courseId, courseTitle, stepReached, amount, reason } = req.body;

      const record = {
        id: `ab-${Date.now()}`,
        userId: userId || 'guest',
        userName: userName || 'کاربر مهمان',
        userPhone: userPhone || '',
        userEmail: userEmail || '',
        courseId: courseId || '',
        courseTitle: courseTitle || 'دوره بایونوا',
        stepReached: stepReached || 'مرحله پرداخت کارت‌به‌کارت',
        amount: Number(amount) || 0,
        timestamp: new Date().toISOString(),
        status: 'abandoned',
        reason: reason || 'انصراف قبل از بارگذاری فیش بانکی',
        followUpNote: null
      };

      (db as any).abandonedCheckouts.unshift(record);
      writeDb(db);

      addAuditLog(
        'ABANDONED_CHECKOUT',
        record.userName,
        `انصراف در مرحله «${record.stepReached}» برای رویداد «${record.courseTitle}»`,
        req
      );

      return res.json({ success: true, record });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.post('/api/admin/abandoned-checkouts/:id/follow-up', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const list = (db as any).abandonedCheckouts || [];
      const item = list.find((i: any) => i.id === req.params.id);
      if (!item) return res.status(404).json({ error: 'مورد یافت نشد.' });

      const { note, status, sendDiscountPromo } = req.body;
      if (note) item.followUpNote = note;
      if (status) item.status = status;

      if (sendDiscountPromo && item.userId && item.userId !== 'guest') {
        const notif = {
          id: 'notif-'+crypto.randomUUID(),
          userId: item.userId,
          title: `🎁 هدیه ویژه بازگشت: تکمیل ثبت‌نام در ${item.courseTitle}`,
          message: `کد تخفیف ویژه RETENTION15 برای شما فعال گردید تا ثبت‌نام خود را با ۱۵٪ تخفیف بیشتر نهایی کنید.`,
          link: `/checkout/${item.courseId}`,
          type: 'promo_reward',
          read: false,
          createdAt: new Date().toISOString()
        };
        db.notifications.unshift(notif);
      }

      writeDb(db);

      addAuditLog(
        'RECOVERY_FOLLOW_UP',
        'مدیر فروش و بازاریابی',
        `پیگیری سبد رهاشده کاربر ${item.userName} (${item.userPhone})`,
        req
      );

      return res.json({ success: true, item });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // NovaNotes CRUD
  app.post('/api/cms/notes', (req: Request, res: Response) => {
    const db = readDb();
    const item = { ...req.body, id: `note-${Date.now()}` };
    db.notes.unshift(item);
    writeDb(db);
    addAuditLog('CMS_ADD_NOTE', 'مدیر محتوا', item.title, req);
    return res.json({ success: true, item, notes: db.notes });
  });

  app.delete('/api/cms/notes/:id', (req: Request, res: Response) => {
    const db = readDb();
    db.notes = db.notes.filter(n => n.id !== req.params.id);
    writeDb(db);
    addAuditLog('CMS_DELETE_NOTE', 'مدیر محتوا', req.params.id, req);
    return res.json({ success: true, notes: db.notes });
  });

  app.get('/api/cms/departments', (req: Request, res: Response) => {
    const db = readDb();
    return res.json(db.departments || []);
  });

  app.put('/api/cms/departments', (req: Request, res: Response) => {
    const db = readDb();
    if (!Array.isArray(req.body)) return res.status(400).json({ error: 'فهرست دپارتمان‌ها معتبر نیست.' });
    db.departments = req.body;
    writeDb(db);
    addAuditLog('CMS_UPDATE_DEPARTMENTS', 'مدیر محتوا', `${db.departments.length} دپارتمان`, req);
    return res.json({ success: true, departments: db.departments });
  });



  // ─────────────────────────────────────────────
  // ORDERS & DISCOUNTS
  // ─────────────────────────────────────────────

  app.get('/api/orders', (req: Request, res: Response) => {
    const db = readDb();
    const user = getAuthUser(req)!;
    const owner = canAdmin(user,'finance');
    return res.json(db.orders.filter(o => owner ? (!req.query.userId || o.userId === req.query.userId) : o.userId === user.id).map((o:any)=>{if(owner)return o;const {fulfillmentCostToman,...safe}=o;return safe}));
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    try {
      const { userId, userName, userEmail, userPhone, serviceTitle, serviceId, amount, note } = req.body;
      if (String(serviceId||'').startsWith(QUESTION_SERVICE_PREFIX)) return res.status(400).json({error:'خرید اشتراک سؤال فقط از فرم اختصاصی اشتراک انجام می‌شود.'});
      const db = readDb();
      const newOrder = {
        id: `ord-${crypto.randomUUID()}`,
        userId: userId || 'guest',
        userName: userName || 'کاربر مهمان',
        userEmail: userEmail || '',
        userPhone: userPhone || '',
        serviceId,
        serviceTitle: serviceTitle || 'خدمت تخصصی',
        amount: Number(amount) || 0,
        status: 'درخواست ثبت شد',
        note: note || '',
        createdAt: new Date().toISOString()
      };
      db.orders.unshift(newOrder);
      writeDb(db);

      addAuditLog('NEW_ORDER', `${newOrder.userName} (${newOrder.userPhone})`, `${newOrder.serviceTitle} - ${newOrder.amount} ریال`, req);

      return res.json({ success: true, order: newOrder });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Card-to-Card Receipt Submission
  app.post('/api/orders/card-transfer', rateLimiter('orders', 20, 10 * 60 * 1000), honeypotGuard, (req: Request, res: Response) => {
    try {
      const {
        userId,
        userName,
        userEmail,
        userPhone,
        courseId,
        courseTitle,
        amount,
        discountApplied,
        trackingCode,
        payerCardEnd,
        payerName,
        receiptImageUrl,
        notes
      } = req.body;

      if (!trackingCode && !receiptImageUrl) {
        return res.status(400).json({ error: 'شماره پیگیری یا تصویر رسید پرداخت الزامی است.' });
      }

      const db = readDb();

      // Concurrency-safe capacity check to prevent overbooking
      if (courseId) {
        const course = db.courses.find(c => c.id === courseId);
        if (course) {
          const cap = Number(course.capacity) || (course.physicalCapacity ? course.physicalCapacity + (course.onlineCapacity || 0) : (course.onlineCapacity || 50));
          const existingBookings = db.orders.filter(
            o => o.serviceId === courseId && (o.status === 'تأیید و پرداخت شد' || o.status === 'در انتظار تأیید رسید' || o.status === 'در حال بررسی')
          ).length;

          if (existingBookings >= cap) {
            return res.status(400).json({
              error: 'ظرفیت ثبت‌نام این رویداد تکمیل شده است. لطفاً از طریق دکمه «لیست انتظار» در لیست رزرو قرار گیرید.',
              isFull: true,
              capacity: cap,
              booked: existingBookings
            });
          }
        }
      }
      const selectedCourse = db.courses.find(c => c.id === courseId);
      if (!selectedCourse) return res.status(404).json({ error: 'دوره یافت نشد.' });
      if (['archived','completed'].includes(selectedCourse.status)) return res.status(400).json({ error: 'ثبت‌نام این دوره بسته است.' });
      if (trackingCode && db.orders.some((order: any) => order.receipt?.trackingCode === trackingCode)) return res.status(409).json({ error: 'این شماره پیگیری قبلاً ثبت شده است.' });
      let serverAmount = Number(selectedCourse.priceAmount) || 0;
      if (discountApplied) {
        const discount = db.discountCodes.find((item: any) => item.code.toUpperCase() === String(discountApplied).toUpperCase() && item.isActive !== false && item.active !== false && (!item.expiresAt || new Date(item.expiresAt).getTime() >= Date.now()));
        if (!discount) return res.status(400).json({ error: 'کد تخفیف نامعتبر یا منقضی است.' });
        serverAmount = Math.round(serverAmount * (1 - Number(discount.percent) / 100));
      }
      if (Number(amount) !== serverAmount) return res.status(400).json({ error: 'مبلغ سفارش با شهریهٔ معتبر دوره مطابقت ندارد.' });
      const newOrder = {
        id: `ord-${crypto.randomUUID()}`,
        userId: userId || 'guest',
        userName: userName || payerName || 'مشتری بایونوا',
        userEmail: userEmail || '',
        userPhone: userPhone || '',
        serviceId: courseId,
        serviceTitle: courseTitle || 'ثبت‌نام دوره',
        amount: Number(amount) || 0,
        status: 'در انتظار تأیید رسید',
        discountCode: discountApplied || null,
        note: notes || '',
        receipt: {
          trackingCode: trackingCode || 'بدون کد',
          payerCardEnd: payerCardEnd || '----',
          payerName: payerName || userName || '',
          receiptImageUrl: receiptImageUrl || '',
          submittedAt: new Date().toISOString()
        },
        createdAt: new Date().toISOString()
      };

      db.orders.unshift(newOrder);

      // Create in-app notification for the user
      const userNotif = {
        id: 'notif-'+crypto.randomUUID(),
        userId: userId || 'guest',
        title: '📋 رسید پرداخت شما دریافت شد',
        message: `رسید انتقال بانکی برای «${newOrder.serviceTitle}» با شماره پیگیری ${trackingCode} ثبت شد و در صف بررسی کارشناسان مالی قرار گرفت.`,
        type: 'order_status',
        link: '/dashboard',
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.unshift(userNotif);

      writeDb(db);

      addAuditLog('RECEIPT_SUBMITTED', `${newOrder.userName} (${newOrder.userPhone})`, `رسید پیگیری: ${trackingCode} برای ${newOrder.serviceTitle}`, req);

      return res.json({ success: true, order: newOrder, notification: userNotif });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Verify Receipt (Admin Accept or Deny)
  app.patch('/api/orders/:id/verify-receipt', (req: Request, res: Response) => {
    try {
      const { decision, rejectionReason, adminNotes } = req.body;
      const db = readDb();
      const order = db.orders.find((o) => o.id === req.params.id);
      if (!order) return res.status(404).json({ error: 'سفارش یافت نشد' });

      if (decision === 'approved') {
        order.status = 'تأیید و پرداخت شد';
        activateQuestionSubscription(db, order);
        (order as any).verifiedAt = new Date().toISOString();
        (order as any).verifiedBy = 'تیم مالی بایونوا';

        // Unlock course in user progress if user exists
        const serviceId = (order as any).serviceId;
        if (order.userId && serviceId && (order as any).serviceType !== 'question_subscription') {
          const user = db.users.find((u) => u.id === order.userId);
          if (user) {
            (user as any).progress = (user as any).progress || {};
            (user as any).progress[serviceId] = 0; // Unlocked/started
          }
        }

        // Notify user of success
        const notif = {
          id: 'notif-'+crypto.randomUUID(),
          userId: order.userId || 'guest',
          title: (order as any).serviceType === 'question_subscription' ? 'اشتراک بانک سؤال فعال شد' : '🎉 ثبت‌نام شما تأیید شد!',
          message: (order as any).serviceType === 'question_subscription' ? `اشتراک «${order.serviceTitle}» فعال شد؛ اعتبار تا ${new Date((order as any).subscriptionExpiresAt).toLocaleDateString('fa-IR')}.` : `رسید پرداخت شما برای «${order.serviceTitle}» تأیید گردید و دسترسی شما به محتوا و جلسات فعال شد.`,
          type: 'order_status',
          link: (order as any).serviceType === 'question_subscription' ? '/departments/subscriptions' : '/dashboard',
          read: false,
          createdAt: new Date().toISOString()
        };
        db.notifications.unshift(notif);

        addAuditLog('RECEIPT_APPROVED', 'مدیریت مالی', `تأیید رسید سفارش ${order.id} (${order.serviceTitle})`, req);
      } else {
        order.status = 'نیازمند اصلاح یا رد شده';
        (order as any).rejectionReason = rejectionReason || 'مغایرت اطلاعات پرداخت';
        (order as any).rejectedAt = new Date().toISOString();

        // Notify user of rejection with instructions
        const notif = {
          id: 'notif-'+crypto.randomUUID(),
          userId: order.userId || 'guest',
          title: '⚠️ رسید پرداخت نیاز به بررسی مجدد دارد',
          message: `رسید ارسالی برای «${order.serviceTitle}» به دلیل: (${rejectionReason || 'مغایرت اطلاعات'}) تأیید نشد. لطفاً در پنل کاربری اطلاعات صحیح یا فیش جدید ارسال کنید.`,
          type: 'order_status',
          link: '/dashboard',
          read: false,
          createdAt: new Date().toISOString()
        };
        db.notifications.unshift(notif);

        addAuditLog('RECEIPT_REJECTED', 'مدیریت مالی', `رد رسید سفارش ${order.id}: ${rejectionReason}`, req);
      }

      writeDb(db);
      return res.json({ success: true, order });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      const db = readDb();
      const order = db.orders.find(o => o.id === req.params.id);
      if (!order) return res.status(404).json({ error: 'سفارش یافت نشد' });

      if ((order as any).serviceType === 'question_subscription' && !['در انتظار تأیید رسید','در حال بررسی','تأیید و پرداخت شد','تکمیل شده','نیازمند اصلاح یا رد شده','لغو شده'].includes(status)) return res.status(400).json({error:'وضعیت اشتراک معتبر نیست.'});
      order.status = status;
      activateQuestionSubscription(db, order);
      writeDb(db);

      addAuditLog('ORDER_STATUS_UPDATE', 'مدیر فروش', `سفارش ${order.id} به ${status}`, req);

      return res.json({ success: true, order });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Company Bank Card Details
  app.get('/api/company/bank-details', (req: Request, res: Response) => {
    const db = readDb();
    res.setHeader('Cache-Control','no-store');
    return res.json(normalizeBankDetails(db.companyBankDetails));
  });

  app.put('/api/company/bank-details', (req: Request, res: Response) => {
    const db = readDb();
    const details=normalizeBankDetails({...normalizeBankDetails(db.companyBankDetails),...Object.fromEntries(['cardNumber','cardHolder','bankName','sheba','accountNumber'].filter(k=>Object.hasOwn(req.body,k)).map(k=>[k,req.body[k]]))});
    if(!/^\d{16}$/.test(details.cardNumber)||!details.cardHolder||details.sheba&&!/^IR\d{24}$/.test(details.sheba))return res.status(400).json({error:'شماره کارت ۱۶ رقمی، نام صاحب حساب و شبای معتبر وارد کنید.'});
    db.companyBankDetails = details;
    writeDb(db);
    addAuditLog('UPDATE_BANK_DETAILS', 'مدیر ارشد', 'به‌روزرسانی شماره کارت و حساب بانکی شرکت', req);
    return res.json({ success: true, bankDetails: db.companyBankDetails });
  });

  // Notifications API
  app.get('/api/notifications', (req: Request, res: Response) => {
    const user=getAuthUser(req),db=readDb();
    return res.json(db.notifications.filter((n:any)=>canSeeNotification(n,user,db)&&!n.hiddenFor?.includes(user?.id)).map((n:any)=>{const {hiddenFor,readBy,...safe}=n;return {...safe,read:user?Boolean(readBy?.includes(user.id)||n.userId!=='all'&&n.read):false}}));
  });
  app.patch('/api/notifications/:id/read', requireAuth, (req: Request, res: Response) => {
    const db = readDb(); const user = getAuthUser(req)!;
    const notif = db.notifications.find((n: any) => n.id === req.params.id && canSeeNotification(n,user,db));
    if (!notif) return res.status(404).json({ error: 'اعلان پیدا نشد.' });
    notif.readBy = [...new Set([...(notif.readBy || []), user.id])]; writeDb(db); return res.json({ success: true });
  });
  app.post('/api/notifications/read-all', requireAuth, (req: Request, res: Response) => {
    const db = readDb(); const user = getAuthUser(req)!;
    db.notifications.forEach((notif: any) => { if (canSeeNotification(notif,user,db)) notif.readBy = [...new Set([...(notif.readBy || []), user.id])]; });
    writeDb(db); return res.json({ success: true });
  });

  app.post('/api/notifications', (req: Request, res: Response) => {
    const { title, message, link, userId, type } = req.body;
    const db = readDb();
    const newNotif = {
      id: 'notif-'+crypto.randomUUID(),
      userId: userId || 'all',
      title,
      message,
      link: link || '/courses',
      type: type || 'system',
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.unshift(newNotif);
    writeDb(db);
    return res.json({ success: true, notification: newNotif });
  });

  app.post('/api/admin/events/broadcast', (req: Request, res: Response) => {
    const { title, message, link, channels = {} } = req.body;
    if (!title || !message) return res.status(400).json({ error: 'عنوان و متن الزامی است.' });
    const autoSms=automaticSmsEnabled();
    if(channels.sms&&autoSms&&channels.inApp===false)return res.status(400).json({error:'برای پیامک خودکار، اعلان درون سایت را هم انتخاب کنید؛ ارسال مستقل از بخش پیامک در دسترس است.'});
    const external = ['telegram','sms','email'].filter(channel => channels[channel]&&!(channel==='sms'&&autoSms));
    if (external.length && !demoMode) return res.status(503).json({ error: 'ارسال بیرونی تنظیم نشده است؛ هیچ پیام بیرونی ارسال نشد.' });
    const db = readDb(), dispatchedChannels: string[] = [];
    if (channels.inApp !== false) { db.notifications.unshift({ id: crypto.randomUUID(), userId: 'all', title, message, link: link || '/courses', read: false, createdAt: new Date().toISOString() }); dispatchedChannels.push('اعلان درون سایت'); }
    if (external.length) { db.dispatchedMessages ||= []; db.dispatchedMessages.unshift({ id: crypto.randomUUID(), content: message, recipientName: 'مخاطبان اعلان رویداد', channel: external.join(', '), status: 'simulated', deliveredCount: 0, createdAt: new Date().toISOString(), isDemo: true }); dispatchedChannels.push(...external.map(channel => `${channel} (آزمایشی؛ بدون ارسال واقعی)`)); }
    if(autoSms&&channels.inApp!==false)dispatchedChannels.push('پیامک خودکار برای شماره‌های معتبر، در صف ارسال');
    writeDb(db); return res.json({ success: true, dispatchedChannels, simulated: external.length > 0, message: 'اعلان ثبت شد.' });
  });

  // Discounts
  app.get('/api/discounts', (req: Request, res: Response) => {
    const db = readDb();
    return res.json(db.discountCodes);
  });

  app.post('/api/discounts', (req: Request, res: Response) => {
    const db = readDb();
    const newCode = {
      id: `disc-${Date.now()}`,
      code: req.body.code.trim().toUpperCase(),
      percent: Number(req.body.percent),
      expiresAt: req.body.expiresAt || '',
      isActive: true
    };
    db.discountCodes.unshift(newCode);
    writeDb(db);
    addAuditLog('ADD_DISCOUNT_CODE', 'مدیر بازاریابی', `کد ${newCode.code} با ${newCode.percent}٪`, req);
    return res.json({ success: true, discountCodes: db.discountCodes });
  });

  app.post('/api/discounts/validate', (req: Request, res: Response) => {
    const { code, amount } = req.body;
    if (!code) return res.status(400).json({ valid: false, error: 'کد را وارد کنید' });

    const db = readDb();
    const discount = db.discountCodes.find(d => d.code.toUpperCase() === code.trim().toUpperCase() && d.isActive);

    if (!discount) {
      return res.json({ valid: false, message: 'کد تخفیف معتبر نیست یا منقضی شده است.' });
    }

    const originalAmount = Number(amount) || 0;
    const discountAmount = Math.round((originalAmount * discount.percent) / 100);
    const finalAmount = Math.max(0, originalAmount - discountAmount);

    return res.json({
      valid: true,
      percent: discount.percent,
      discountAmount,
      finalAmount,
      code: discount.code
    });
  });

  // ─────────────────────────────────────────────
  // TELEGRAM BOT & EXTERNAL API INTEGRATION
  // ─────────────────────────────────────────────

  // Get/Add Leads (Bot Inbound)
  app.get('/api/bot/leads', (req: Request, res: Response) => {
    const db = readDb();
    return res.json(db.telegramLeads);
  });

  app.post('/api/bot/leads', (req: Request, res: Response) => {
    try {
      const { name, email, phone, education, semester, field, telegramUserId } = req.body;
      if (!name) return res.status(400).json({ error: 'نام الزامی است' });

      const db = readDb();
      const newLead = {
        id: `lead-${Date.now()}`,
        telegramUserId: telegramUserId || `tg_${Math.floor(Math.random() * 899999 + 100000)}`,
        name: name.trim(),
        email: email || '',
        phone: phone || '',
        education: education || 'دانشجو',
        semester: semester || '۱',
        field: field || 'علوم زیستی',
        createdAt: new Date().toISOString()
      };

      db.telegramLeads.unshift(newLead);
      writeDb(db);

      addAuditLog('BOT_LEAD_INBOUND', 'Telegram Bot Hook', `${newLead.name} (${newLead.phone})`, req);

      return res.json({ success: true, lead: newLead });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Outbound Courses for Bot Catalog
  app.get('/api/bot/courses', (req: Request, res: Response) => {
    const db = readDb();
    const publicCatalog = db.courses.map(c => ({
      id: c.id,
      title: c.title,
      price: c.price,
      priceAmount: c.priceAmount,
      duration: c.duration,
      seasonsCount: c.seasons.length
    }));
    return res.json({ count: publicCatalog.length, courses: publicCatalog });
  });

  // Webhook Receiver
  app.post('/api/bot/webhook', (req: Request, res: Response) => {
    const update = req.body;
    console.log('Received Telegram Webhook Update:', update?.update_id || 'ping');
    const db = readDb();
    db.botConfig.lastPingAt = new Date().toISOString();
    writeDb(db);

    addAuditLog('BOT_WEBHOOK_PING', 'Telegram Webhook', `Update ID: ${update?.update_id || 'manual-ping'}`, req);

    return res.json({ ok: true, status: 'processed', timestamp: new Date().toISOString() });
  });

  // Bot Ping Health Check (does NOT create simulated leads)
  app.post('/api/bot/ping', (req: Request, res: Response) => {
    try {
      const db = readDb();
      if (!db.botConfig) {
        db.botConfig = { status: 'active', syncEnabled: true, webhookUrl: 'https://bionova.ir/api/bot/webhook' };
      }
      db.botConfig.lastPingAt = new Date().toISOString();
      writeDb(db);
      addAuditLog('BOT_PING_CHECK', 'تستر وب‌هوک پنل', 'بررسی برقراری ارتباط با سرور تلگرام و وب‌هوک', req);
      return res.json({
        success: true,
        latencyMs: 0,
        simulated: true,
        status: 'local_only',
        message: 'سرور محلی پاسخ می‌دهد؛ اتصال واقعی تلگرام با این آزمون تأیید نمی‌شود.',
        lastPingAt: db.botConfig.lastPingAt
      });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Delete Lead
  app.delete('/api/bot/leads/:id', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const leadId = req.params.id;
      const initialCount = db.telegramLeads.length;
      db.telegramLeads = db.telegramLeads.filter(l => l.id !== leadId && l.telegramUserId !== leadId);
      writeDb(db);
      addAuditLog('DELETE_BOT_LEAD', 'مدیر سیستم', `حذف سرنخ ربات با شناسه ${leadId}`, req);
      return res.json({ success: true, count: db.telegramLeads.length });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Webhook Live Simulator & Tester
  app.post('/api/bot/test-webhook', (req: Request, res: Response) => {
    const { simulatedMessage, senderName } = req.body;
    const db = readDb();
    db.botConfig.lastPingAt = new Date().toISOString();

    const simulatedLead = {
      id: `lead-test-${Date.now()}`,
      telegramUserId: `sim_${Math.floor(Math.random() * 899999 + 100000)}`,
      name: senderName || 'کاربر تستی ربات تلگرام',
      email: 'test.bot@bionova.example',
      phone: '+989120000000',
      education: 'کارشناسی ارشد',
      semester: '۲',
      field: simulatedMessage || 'درخواست دوره سرچ پیشرفته',
      createdAt: new Date().toISOString()
    };

    db.telegramLeads.unshift(simulatedLead);
    writeDb(db);

    addAuditLog('BOT_WEBHOOK_TEST', 'تستر وب‌هوک پنل', `شبیه‌سازی پیام تلگرام از ${simulatedLead.name}`, req);

    return res.json({
      success: true,
      latencyMs: Math.floor(Math.random() * 30 + 15),
      responsePayload: {
        statusCode: 200,
        body: 'Webhook verified and processed successfully',
        leadCreated: simulatedLead
      }
    });
  });

  // API Keys Management
  app.get('/api/bot/api-keys', (req: Request, res: Response) => {
    const db = readDb();
    return res.json(db.apiKeys);
  });

  app.post('/api/bot/api-keys', (req: Request, res: Response) => {
    const { name, role, permissions } = req.body;
    const rawKey = `bio_live_${crypto.randomBytes(16).toString('hex')}`;
    const prefix = rawKey.substring(0, 13);
    const secretHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    const db = readDb();
    const newKeyRecord = {
      id: `key-${Date.now()}`,
      name: name || 'کلید API جدید',
      prefix,
      secretHash,
      role: role || 'bot_sync',
      permissions: permissions || ['read:courses', 'write:leads'],
      createdAt: new Date().toISOString(),
      lastUsedAt: 'تاکنون استفاده نشده'
    };

    db.apiKeys.unshift(newKeyRecord);
    writeDb(db);

    addAuditLog('CREATE_API_KEY', 'مدیر ارشد', `تولید کلید ${newKeyRecord.name} (${prefix}...)`, req);

    // Return the raw key once only
    return res.json({
      success: true,
      keyRecord: newKeyRecord,
      rawSecretKey: rawKey
    });
  });

  app.delete('/api/bot/api-keys/:id', (req: Request, res: Response) => {
    const db = readDb();
    db.apiKeys = db.apiKeys.filter(k => k.id !== req.params.id);
    writeDb(db);
    addAuditLog('REVOKE_API_KEY', 'مدیر ارشد', `ابطال کلید ${req.params.id}`, req);
    return res.json({ success: true, apiKeys: db.apiKeys });
  });

  // ─────────────────────────────────────────────
  // 1. ADMIN USER & PERMISSION MANAGEMENT
  // ─────────────────────────────────────────────

  // List all users for admin
  app.get('/api/admin/users', (req: Request, res: Response) => {
    const db = readDb();
    const safeUsers = db.users.map(({ passwordHash, ...safe }) => safe);
    return res.json(safeUsers);
  });

  // Create new admin / staff user directly from panel (Guarded: Only Super Admin)
  app.post('/api/admin/users', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const { name, email, phone, role } = req.body;
      if (typeof name!=='string'||!name.trim()||!validEmail(email))return res.status(400).json({error:'نام و ایمیل معتبر الزامی است.'});
      const generatedPassword=randomPassword();

      const normalizedEmail = email.trim().toLowerCase();
      const db = readDb();

      if (db.users.some(u => u.email.toLowerCase() === normalizedEmail)) {
        return res.status(400).json({ error: 'کاربری با این ایمیل از قبل وجود دارد.' });
      }

      const assignedRole = role || 'admin';
      if (!USER_ROLES.includes(assignedRole)) return res.status(400).json({error:'فقط مدیر کل، ادمین یا دانشجو مجاز است.'});
      const isStaff = assignedRole !== 'student';
      const passwordHash = hashPassword(generatedPassword);

      const newUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || '',
        role: assignedRole,
        isStaff,
        createdAt: new Date().toISOString(),
        passwordHash,
        mustChangePassword:true,
        title:'',
        avatarUrl: '',
        interests: ['مدیریت', 'آموزش'],
        progress: {}
      };

      db.users.push(newUser);

      // Add to allowlist if staff
      if (isStaff && !db.adminAllowlist.some(a => a.email.toLowerCase() === normalizedEmail)) {
        db.adminAllowlist.push({
          email: normalizedEmail,
          role: assignedRole,
          notes: 'ایجاد شده از طریق پنل مدیریت پرسنل',
          addedAt: new Date().toISOString(),
          addedBy: (req as any).user.name
        });
      }

      writeDb(db);
      addAuditLog('CREATE_ADMIN_ACCOUNT', (req as any).user.name, `ایجاد حساب کاربری ${newUser.name} با نقش ${assignedRole}`, req);

      const { passwordHash: _, ...safeUser } = newUser;
      res.set('Cache-Control','no-store');return res.json({ success: true, user: safeUser, password:generatedPassword });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Update user role (Guarded: Only Super Admin)
  app.patch('/api/admin/users/:id/role', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const { role } = req.body;
      if (!USER_ROLES.includes(role)) return res.status(400).json({error:'نقش معتبر نیست.'});
      const db = readDb();
      const user = db.users.find(u => u.id === req.params.id);
      if (!user) return res.status(404).json({ error: 'کاربر یافت نشد.' });

      if (user.role==='superadmin'&&!user.disabled&&role!=='superadmin'&&db.users.filter(u=>u.role==='superadmin'&&!(u as any).disabled).length<=1) {
        return res.status(403).json({ error: 'تغییر نقش مدیر اصلی سیستم غیرمجاز است.' });
      }

      const prevRole = user.role;
      user.role = role;
      if(prevRole!==role)delete (user as any).adminPermissions;
      db.sessions = (db.sessions || []).filter((item: any) => item.userId !== user.id);
      user.isStaff = role !== 'student';

      // Update in allowlist if present
      const allowlistIdx = db.adminAllowlist.findIndex(a => a.email.toLowerCase() === user.email.toLowerCase());
      if (role !== 'student') {
        if (allowlistIdx >= 0) {
          db.adminAllowlist[allowlistIdx].role = role;
        } else {
          db.adminAllowlist.push({
            email: user.email.toLowerCase(),
            role,
            notes: 'به‌روزرسانی نقش از پنل',
            addedAt: new Date().toISOString(),
            addedBy: (req as any).user.name
          });
        }
      } else if (allowlistIdx >= 0) {
        db.adminAllowlist.splice(allowlistIdx, 1);
      }

      writeDb(db);
      addAuditLog('UPDATE_USER_ROLE', (req as any).user.name, `تغییر نقش ${user.name} از ${prevRole} به ${role}`, req);

      const { passwordHash: _, ...safeUser } = user;
      return res.json({ success: true, user: safeUser });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.patch('/api/admin/users/:id/status',requireSuperAdmin,(req:Request,res:Response)=>{
    const db=readDb(),user=db.users.find(u=>u.id===req.params.id);if(!user)return res.status(404).json({error:'حساب یافت نشد.'});
    if(typeof req.body.disabled!=='boolean')return res.status(400).json({error:'وضعیت معتبر نیست.'});
    if(user.id===(req as any).user.id||(req.body.disabled&&user.role==='superadmin'&&db.users.filter(u=>u.role==='superadmin'&&!(u as any).disabled).length<=1))return res.status(403).json({error:'حساب مدیر اصلی یا حساب جاری غیرفعال نمی‌شود.'});
    Object.assign(user,{disabled:req.body.disabled});db.sessions=(db.sessions||[]).filter((s:any)=>s.userId!==user.id);writeDb(db);res.json({success:true,user:safeUser(user)});
  });
  // Delete user (Guarded: Only Super Admin)
  app.delete('/api/admin/users/:id', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const db = readDb();
      const user = db.users.find(u => u.id === req.params.id);
      if (!user) return res.status(404).json({ error: 'کاربر یافت نشد.' });

      if (user.role==='superadmin'&&!((user as any).disabled)&&db.users.filter(u=>u.role==='superadmin'&&!(u as any).disabled).length<=1) {
        return res.status(403).json({ error: 'حذف مدیر اصلی سیستم غیرمجاز است.' });
      }

      if(user.id===(req as any).user.id)return res.status(403).json({error:'حساب جاری غیرفعال نمی‌شود.'});
      Object.assign(user,{disabled:true});db.sessions=(db.sessions||[]).filter((s:any)=>s.userId!==user.id);
      db.adminAllowlist = db.adminAllowlist.filter(a => a.email.toLowerCase() !== user.email.toLowerCase());

      writeDb(db);
      addAuditLog('DELETE_USER', 'مدیر ارشد', `حذف کاربر ${user.name} (${user.email})`, req);

      return res.json({ success: true });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // 2. SITE SETTINGS & PUBLISHED CONTENT CMS
  // ─────────────────────────────────────────────

  app.get('/api/site/settings', (req: Request, res: Response) => {
    const db = readDb();
    if (!(db as any).siteSettings) {
      (db as any).siteSettings = {
        name: 'بایونوا',
        nameEn: 'Bionova Platform',
        tagline: 'خدمات تخصصی آموزش، پژوهش و توسعه زیست‌فناوری و سلامت',
        description: 'شرکت بایونوا ارائه‌دهنده خدمات تخصصی آموزشی، پژوهشی و منتورینگ در علوم زیستی و پزشکی است.',
        contact: {
          email: 'info@bionova.ir',
          phone: '۰۹۱۵۴۴۸۰۱۴۲',
          address: 'مشهد، دانشگاه علوم پزشکی، پردیس دانشگاه، ساختمان شتاب‌دهنده سلامت',
          hours: 'شنبه تا پنجشنبه، ۹ تا ۲۱'
        },
        about: {
          storyLead: 'بایونوا مجموعه‌ای تخصصی در حیطه‌ی خدمات آموزشی و پژوهشی علوم پزشکی است.',
          storyParagraphs: [],
          mission: 'ارتقای سطح علمی و توانمندی پژوهشی دانشجویان علوم پزشکی.',
          vision: 'تبدیل شدن به مرجع پیشرو در آموزش‌های پژوهشی و شبکه‌سازی علمی.',
          values: []
        }
      };
      writeDb(db);
    }
    return res.json((db as any).siteSettings);
  });

  app.put('/api/site/settings', (req: Request, res: Response) => {
    try {
      const db = readDb();
      (db as any).siteSettings = { ...(db as any).siteSettings, ...req.body };
      writeDb(db);
      addAuditLog('UPDATE_SITE_SETTINGS', 'مدیر محتوا', 'به‌روزرسانی تنظیمات و متون عمومی سایت', req);
      return res.json({ success: true, settings: (db as any).siteSettings });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Contact Messages & Inquiries
  app.get('/api/admin/contact/messages', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).contactMessages || [];
    return res.json(list);
  });

  app.post('/api/contact/messages', rateLimiter('contact', 5, 10 * 60 * 1000), honeypotGuard, (req: Request, res: Response) => {
    try {
      if (!validContactMessage(req.body)) {
        return res.status(400).json({ error: 'نام، ایمیل معتبر و پیام الزامی است.' });
      }

      const { name, email, phone, subject, message } = req.body;
      const db = readDb();
      if (!(db as any).contactMessages) (db as any).contactMessages = [];

      const ip = requestIp(req);
      const newMsg = {
        id: `cnt-${crypto.randomUUID()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : '',
        subject: subject ? subject.trim() : 'پیام عمومی',
        message: message.trim(),
        isRead: false,
        replied: false,
        ip,
        createdAt: new Date().toISOString()
      };

      (db as any).contactMessages.unshift(newMsg);
      const sender=getAuthUser(req);if(sender){(db as any).tickets||=[];(db as any).tickets.unshift({id:'ticket-'+newMsg.id,ticketNumber:newMsg.id,userId:sender.id,userName:sender.name,userEmail:sender.email,subject:newMsg.subject,category:'consultation',priority:'medium',status:'open',createdAt:newMsg.createdAt,updatedAt:newMsg.createdAt,messages:[{id:crypto.randomUUID(),sender:'user',senderName:sender.name,message:newMsg.message,timestamp:newMsg.createdAt}]});}

      // Create notification for admin
      db.notifications.unshift({
        id: 'notif-'+crypto.randomUUID(),
        userId: 'all',
        title: `📩 پیام جدید از فرم تماس با ما: ${newMsg.name}`,
        message: `موضوع: «${newMsg.subject}». برای مشاهده به بخش تماس با ما در پنل مدیریت مراجعه فرمایید.`,
        type: 'contact_inquiry',
        link: '/admin',
        read: false,
        createdAt: new Date().toISOString()
      });

      writeDb(db);
      addAuditLog('CONTACT_FORM_SUBMISSION', `${newMsg.name} (${newMsg.email})`, `موضوع: ${newMsg.subject}`, req);

      return res.json({ success: true, message: 'پیام شما با موفقیت ثبت شد و به کارشناسان بایونوا ارجاع گردید.' });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.patch('/api/admin/contact/messages/:id/read', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).contactMessages || [];
    const item = list.find((m: any) => m.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پیام یافت نشد.' });

    if (req.body.isRead !== undefined) item.isRead = req.body.isRead;
    if (req.body.replyNote !== undefined) {
      item.replyNote = req.body.replyNote;
      item.replied = true;
    }
    writeDb(db);
    return res.json({ success: true, item });
  });

  // ─────────────────────────────────────────────
  // TEAM MEMBER MANAGEMENT CMS (Super Admin Only for mutations)
  // ─────────────────────────────────────────────
  // Reorder Team Members (Super Admin Only)

  // ─────────────────────────────────────────────
  // SITE-WIDE CENTRALIZED CONTENT CMS & INLINE EDITING
  // (Single shared source of truth for inline editing & admin CMS)
  // ─────────────────────────────────────────────
  const getDefaultSiteContent = () => ({
    home_hero_title: 'مرجع تخصصی آموزش و پژوهش‌های نوین علوم زیستی و پزشکی',
    home_hero_tagline: 'شتاب‌دهنده مهارت‌های آکادمیک، پژوهش‌های آزمایشگاهی و نگارش مقالات ISI با راهبری نخبگان علمی و اعضای هیئت علمی دانشگاه',
    home_hero_cta_primary: 'مشاهده دوره‌ها و رویدادها',
    home_hero_cta_secondary: 'آشنایی با تیم و اساتید',
    home_stats_students: '۱,۴۰۰+',
    home_stats_students_label: 'دانش‌پژوه و محقق آموزش‌دیده',
    home_stats_courses: '۳۵+',
    home_stats_courses_label: 'کارگاه و بوت‌کمپ تخصصی',
    home_stats_papers: '۸۵+',
    home_stats_papers_label: 'مقاله ISI چاپ‌شده با هدایت منتورها',
    about_page_title: 'درباره بایونوا',
    about_page_subtitle: 'توسعه زیرساخت‌های آموزش، نوآوری و پژوهش‌های آکادمیک در اکوسیستم سلامت',
    about_story_lead: 'بایونوا مجموعه‌ای تخصصی در حیطه‌ی خدمات آموزشی و پژوهشی علوم پزشکی است که با هدف توانمندسازی آکادمیک و مهارت‌آموزی دانشجویان و پژوهشگران حوزه‌ی سلامت فعالیت می‌کند.',
    about_mission: 'ارتقای سطح علمی و توانمندی پژوهشی دانشجویان علوم پزشکی با متدهای روز بین‌المللی و منتورینگ گام‌به‌گام.',
    about_vision: 'تبدیل شدن به معتبرترین آکادمی تخصصی زیست‌پزشکی، بیوانفورماتیک و هوش مصنوعی سلامت در کشور و منطقه.',
    research_header_title: 'ریسرچ الرت (Research Alert)',
    research_header_desc: 'خلاصه‌ی تحلیلی و موثق تازه‌ترین مقالات پژوهشی علوم زیستی با استانداردهای نشر بین‌المللی.',
    footer_tagline: 'خدمات تخصصی آموزش، پژوهش و توسعه زیست‌فناوری و سلامت',
    footer_address: 'مشهد، پردیس دانشگاه علوم پزشکی، ساختمان شتاب‌دهنده سلامت بایونوا',
    footer_phone: '۰۹۱۵۴۴۸۰۱۴۲',
    footer_email: 'info@bionova.ir'
  });

  app.get('/api/site/content', (req: Request, res: Response) => {
    const db = readDb();
    if (!(db as any).siteContent || Object.keys((db as any).siteContent).length === 0) {
      (db as any).siteContent = getDefaultSiteContent();
      writeDb(db);
    }
    return res.json((db as any).siteContent);
  });

  app.put('/api/site/content', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const { updates } = req.body;
      if (!updates || typeof updates !== 'object') {
        return res.status(400).json({ error: 'محتوای ارسالی نامعتبر است.' });
      }

      const db = readDb();
      if (!(db as any).siteContent) (db as any).siteContent = getDefaultSiteContent();

      // Merge into centralized dictionary
      Object.assign((db as any).siteContent, updates);

      // Keep siteSettings in sync (same underlying source of truth)
      if (!(db as any).siteSettings) (db as any).siteSettings = {};
      const settings = (db as any).siteSettings;
      if (!settings.about) settings.about = {};
      if (!settings.contact) settings.contact = {};

      if (updates.about_story_lead) settings.about.storyLead = updates.about_story_lead;
      if (updates.about_mission) settings.about.mission = updates.about_mission;
      if (updates.about_vision) settings.about.vision = updates.about_vision;
      if (updates.home_hero_title) settings.name = updates.home_hero_title;
      if (updates.home_hero_tagline) settings.tagline = updates.home_hero_tagline;
      if (updates.footer_email) settings.contact.email = updates.footer_email;
      if (updates.footer_phone) settings.contact.phone = updates.footer_phone;
      if (updates.footer_address) settings.contact.address = updates.footer_address;

      writeDb(db);
      addAuditLog(
        'INLINE_CONTENT_UPDATE',
        (req as any).user.name,
        `ویرایش سریع ${Object.keys(updates).length} بخش متنی در سایت`,
        req
      );

      return res.json({ success: true, siteContent: (db as any).siteContent });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // RESEARCH ALERT EDITORIAL PUBLISHING API
  // (Mayo Clinic / Medscape scientific publishing quality)
  // ─────────────────────────────────────────────
  const getDefaultResearchArticles = ():any[] => [];

  registerReleaseV3(app,{readDb,writeDb,getAuthUser,root:__dirname});
  registerPlatformV3(app,{readDb,writeDb,getAuthUser,questionStore});
  app.get('/api/research/articles', (req: Request, res: Response) => {
    const db = readDb();
    if (!Array.isArray((db as any).researchArticles)) {
      (db as any).researchArticles = getDefaultResearchArticles();
      writeDb(db);
    }

    const { status, category, search, includePending } = req.query;
    const user = getAuthUser(req);
    const isStaffUser = user && (user.isStaff || user.role === 'admin' || user.role === 'superadmin' || user.role === 'admin');

    let articles: any[] = (db as any).researchArticles || [];

    // Filter by status
    if (!isStaffUser) { articles = articles.filter(a => a.status === 'published'); }
    if (status && status !== 'all') articles = articles.filter(a => a.status === status);

    // Filter by category
    if (category && category !== 'همه') {
      articles = articles.filter(a => a.category === category);
    }

    if(typeof req.query.keyword==='string')articles=articles.filter(a=>researchKeywords(a.tags).some(tag=>keywordKey(tag)===keywordKey(String(req.query.keyword))));

    // Search query
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      articles = articles.filter(a =>
        (a.title || '').toLowerCase().includes(q) ||
        (a.subtitle || '').toLowerCase().includes(q) ||
        (a.authorName || a.author || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q) || researchKeywords(a.tags).some(tag=>keywordKey(tag).includes(keywordKey(q)))
      );
    }

    return res.json(articles.map(article => withResearchAuthor(article, db.users)));
  });

  app.get('/api/research/articles/:id', (req: Request, res: Response) => {
    const db = readDb();
    if (!Array.isArray((db as any).researchArticles)) {
      (db as any).researchArticles = getDefaultResearchArticles();
      writeDb(db);
    }

    const paramId = req.params.id;
    let article = (db as any).researchArticles.find(
      (a: any) => a.id === paramId || a.slug === paramId
    );

    // Fallbacks for legacy news IDs or slugs
    if (!article && (paramId === 'news-1' || paramId.includes('casgevy') || paramId.includes('crispr'))) {
      article = (db as any).researchArticles.find((a: any) => a.id === 'art-casgevy-crispr' || a.id.includes('crispr'));
    }
    if (!article && (paramId === 'news-2' || paramId.includes('alphafold'))) {
      article = (db as any).researchArticles.find((a: any) => a.id === 'art-alphafold-3-biomolecules' || a.id.includes('alphafold'));
    }
    if (!article && db.news) {
      const n = db.news.find((item: any) => item.id === paramId);
      if (n) {
        article = (db as any).researchArticles.find((a: any) => a.title.includes(n.title.slice(0, 15)));
      }
    }

    if (!article) return res.status(404).json({ error: 'مقاله مورد نظر یافت نشد.' });

    const user = getAuthUser(req);
    const isStaffUser = user && (user.isStaff || user.role === 'admin' || user.role === 'superadmin' || user.role === 'admin');
    const isAuthor = user && (article.submittedBy === user.id || article.publisherId === user.id);

    // If not published, only author or staff can view
    if (article.status !== 'published' && !isStaffUser && !isAuthor) {
      return res.status(403).json({ error: 'این مقاله در حال حاضر منتشر نشده است.' });
    }

    return res.json(withResearchAuthor(article, db.users));
  });

  // ─────────────────────────────────────────────
  // STATIC COURSE DOCUMENTS & NOTES DOWNLOAD HANDLER
  // Guarantees clean binary / PDF delivery, never HTML
  // ─────────────────────────────────────────────
  app.get(['/assets/docs/:file', '/public/assets/docs/:file'], (req: Request, res: Response) => {
    const rawFile = req.params.file;
    const fileName = path.basename(rawFile);
    const primaryPath = path.resolve(__dirname, 'public', 'assets', 'docs', fileName);
    if (fs.existsSync(primaryPath)) {
      return res.sendFile(primaryPath);
    }
    return res.status(404).json({ error: 'فایل مورد نظر بارگذاری نشده است.' });
  });

  app.get('/api/notes/:id/download', (req: Request, res: Response) => {
    const db = readDb();
    const note = (db.notes || []).find((n: any) => n.id === req.params.id);
    const fileName = note?.fileName || `BioNOVA_NovaNote_${req.params.id}.pdf`;
    const docPath = path.resolve(__dirname, 'public', 'assets', 'docs', fileName);
    if (fs.existsSync(docPath)) {
      return res.sendFile(docPath);
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    return res.status(404).json({ error: 'فایل جزوه در دسترس نیست.' });
  });

  // Create article (If normal user: forced to 'pending_review'; If level 1 admin or superadmin: 'draft' or 'published')
  app.post('/api/research/articles', requireAuth, (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const {
        title,
        subtitle,
        body,
        category,
        tags,
        coverUrl,
        coverCaption,
        coverAlt,
        author,
        authorAffiliation,
        authorAvatarUrl,
        sourceJournal,
        sourceUrl,
        readTimeMinutes,
        references,
        statusRequest
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({ error: 'عنوان اصلی مقاله الزامی است.' });
      }

      const isStaffOrAdmin = user.role === 'superadmin' || user.role === 'admin';
      const assignedStatus = isStaffOrAdmin
        ? (statusRequest === 'published' ? 'published' : 'draft')
        : 'pending_review'; // Ordinary users go to moderation queue!

      if (assignedStatus !== 'draft') {
        const issue=researchPublicationError(req.body);
        if(issue)return res.status(400).json({error:issue});
      }

      const coverIssue=researchCoverError(__dirname,req.body);
      if(coverIssue)return res.status(400).json({error:coverIssue});
      const newArticle = {
        fileUrl:typeof req.body.fileUrl==='string'?req.body.fileUrl:'',
        authorId:user.id,
        id: `art-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: title.trim(),
        subtitle: (subtitle || '').trim(),
        body: (body || '').trim(),
        content:(body||'').trim(),summary:String(req.body.summary||subtitle||body||'').slice(0,5000),authorName:user.name,coverImage:coverUrl||'',
        category: category || 'زیست‌شناسی عمومی',
        tags: researchKeywords(tags),
        coverUrl: coverUrl || '',
        coverCaption: coverCaption || '',
        coverAlt: coverAlt || title.trim(),
        author: user.name,
        authorAffiliation: user.title || '',
        authorAvatarUrl: user.avatarUrl || '',
        // Distinct publisher attribution:
        publisherId: assignedStatus === 'published' ? user.id : null,
        publisherName: assignedStatus === 'published' ? user.name : null,
        publisherRole: assignedStatus === 'published' ? user.role : null,
        submittedBy: user.id,
        submittedByName: user.name,
        submittedByEmail: user.email,
        status: assignedStatus,
        readTimeMinutes: Number(readTimeMinutes) || Math.max(2, Math.ceil((body || '').length / 600)),
        sourceJournal: (sourceJournal || '').trim(),
        sourceUrl: (sourceUrl || '').trim(),
        references: Array.isArray(references) ? references : [],
        editorialNotice: isStaffOrAdmin
          ? 'این مقاله با تأیید هیئت تحریریه و انطباق با منابع بین‌المللی در بایونوا منتشر شده است.'
          : 'مقاله ارسالی از طرف پژوهشگر؛ در انتظار بررسی داوران علمی.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        publishedAt: assignedStatus === 'published' ? new Date().toISOString() : null
      };

      const db = readDb();
      if (!(db as any).researchArticles) (db as any).researchArticles = [];
      (db as any).researchArticles.unshift(newArticle);

      // If pending review, notify admins
      if (assignedStatus === 'pending_review') {
        db.notifications.unshift({
          id: 'notif-'+crypto.randomUUID(),
          userId: 'all',
          title: '📑 پیشنهاد مقاله پژوهشی جدید جهت داوری',
          message: `${user.name} مقاله «${newArticle.title}» را برای انتشار در ریسرچ الرت ارسال نموده است.`,
          type: 'article_submission',
          link: '/admin',
          read: false,
          createdAt: new Date().toISOString()
        });
      }

      writeDb(db);
      addAuditLog(
        'CREATE_RESEARCH_ARTICLE',
        user.name,
        `ایجاد مقاله «${newArticle.title}» با وضعیت ${newArticle.status}`,
        req
      );

      return res.json({ success: true, article: newArticle });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Edit / Update Article
  app.put('/api/research/articles/:id', requireAuth, (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const db = readDb();
      const list = (db as any).researchArticles || [];
      const article = list.find((a: any) => a.id === req.params.id);
      if (!article) return res.status(404).json({ error: 'مقاله یافت نشد.' });

      const isStaffOrAdmin = user.role === 'superadmin' || user.role === 'admin';
      const isOwner = article.submittedBy === user.id || article.publisherId === user.id;

      if (!isStaffOrAdmin && !isOwner) {
        return res.status(403).json({ error: 'شما دسترسی ویرایش این مقاله را ندارید.' });
      }

      const allowedFields=['title','subtitle','summary','body','category','tags','coverUrl','coverCaption','coverAlt','sourceJournal','sourceUrl','readTimeMinutes','references','fileUrl'];
      const updates=Object.fromEntries(allowedFields.filter(k=>Object.prototype.hasOwnProperty.call(req.body,k)).map(k=>[k,req.body[k]]));
      if(Object.entries(updates).some(([k,v])=>!['tags','references','readTimeMinutes'].includes(k)&&typeof v!=='string'))return res.status(400).json({error:'فیلدهای متن و فایل باید رشته باشند.'});
      const nextStatus=!isStaffOrAdmin?'pending_review':req.body.statusRequest==='draft'?'draft':article.status;
      if(nextStatus!=='draft'){
        const issue=researchPublicationError({...article,...updates});
        if(issue)return res.status(400).json({error:issue});
      }
      if(updates.tags!==undefined)updates.tags=researchKeywords(updates.tags);
      const coverIssue=updates.coverUrl!==undefined&&updates.coverUrl!==article.coverUrl?researchCoverError(__dirname,{...article,...updates}):null;
      if(coverIssue)return res.status(400).json({error:coverIssue});
      Object.assign(article, updates);
      if(isStaffOrAdmin&&req.body.statusRequest==='draft')article.status='draft';
      if(updates.body!==undefined)article.content=updates.body;
      if(updates.summary!==undefined)article.abstract=updates.summary;
      if(updates.coverUrl!==undefined)article.coverImage=updates.coverUrl;
      if(updates.author!==undefined)article.authorName=updates.author;
      if(updates.authorAffiliation!==undefined)article.authorTitle=updates.authorAffiliation;
      if(updates.coverCaption!==undefined)article.imageCaption=updates.coverCaption;
      if(!isStaffOrAdmin){article.status='pending_review';article.publisherId=null;article.publisherName=null;}
      article.updatedAt = new Date().toISOString();

      writeDb(db);
      addAuditLog('UPDATE_RESEARCH_ARTICLE', user.name, `ویرایش مقاله «${article.title}»`, req);

      return res.json({ success: true, article });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Publish / Unpublish Article (Level 1 Admin or Super Admin)
  app.patch('/api/research/articles/:id/publish', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const { publish } = req.body; // boolean
      const db = readDb();
      const list = (db as any).researchArticles || [];
      const article = list.find((a: any) => a.id === req.params.id);
      if (!article) return res.status(404).json({ error: 'مقاله یافت نشد.' });

      if (publish) {
        const issue=researchPublicationError(article);
        if(issue)return res.status(400).json({error:issue});
        article.status = 'published';
        article.publisherId = user.id;
        article.publisherName = user.name;
        article.publisherRole = user.role;
        article.publishedAt = new Date().toISOString();
        article.updatedAt = new Date().toISOString();
      } else {
        article.status = 'draft';
        article.updatedAt = new Date().toISOString();
      }

      writeDb(db);
      addAuditLog(
        publish ? 'PUBLISH_RESEARCH_ARTICLE' : 'UNPUBLISH_RESEARCH_ARTICLE',
        user.name,
        `${publish ? 'انتشار' : 'لغو انتشار'} مقاله «${article.title}»`,
        req
      );

      return res.json({ success: true, article });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Moderation Queue: Approve or Reject user-submitted articles
  app.patch('/api/research/articles/:id/moderate', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const { decision, reviewNotes } = req.body; // decision: 'approve' | 'reject'
      const db = readDb();
      const list = (db as any).researchArticles || [];
      const article = list.find((a: any) => a.id === req.params.id);
      if (!article) return res.status(404).json({ error: 'مقاله یافت نشد.' });

      if(!['approve','reject'].includes(decision))return res.status(400).json({error:'تصمیم داوری معتبر نیست.'});
      if(decision==='reject'&&(typeof reviewNotes!=='string'||!reviewNotes.trim()))return res.status(400).json({error:'دلیل نیاز به اصلاح را بنویسید.'});
      if (decision === 'approve') {
        const issue=researchPublicationError(article);
        if(issue)return res.status(400).json({error:issue});
        article.status = 'published';
        article.publisherId = user.id;
        article.publisherName = user.name;
        article.publisherRole = user.role;
        article.publishedAt = new Date().toISOString();
        article.updatedAt = new Date().toISOString();
        if (reviewNotes) article.editorialNotice = reviewNotes;

        // Notify submitting user
        if (article.submittedBy) {
          db.notifications.unshift({
            id: 'notif-'+crypto.randomUUID(),
            userId: article.submittedBy,
            title: '🎉 مقاله ارسالی شما تأیید و منتشر شد!',
            message: `مقاله شما با عنوان «${article.title}» توسط هیئت تحریریه داوری و در ریسرچ الرت منتشر گردید.`,
            type: 'article_approved',
            link: `/research/${article.id}`,
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      } else {
        article.status = 'rejected';
        article.updatedAt = new Date().toISOString();
        article.editorialNotice = reviewNotes || 'متأسفانه مقاله شما استانداردهای داوری مرحله اول را احراز ننمود.';

        // Notify submitting user
        if (article.submittedBy) {
          db.notifications.unshift({
            id: 'notif-'+crypto.randomUUID(),
            userId: article.submittedBy,
            title: '⚠️ نتیجه بررسی مقاله ارسالی شما',
            message: `مقاله «${article.title}» نیازمند اصلاح و بازنگری تشخیص داده شد: ${reviewNotes || 'عدم انطباق با گایدلاین‌های رفرنس‌دهی'}.`,
            type: 'article_rejected',
            link: '/dashboard',
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }

      article.reviewedBy=user.id;article.reviewedAt=new Date().toISOString();article.reviewNotes=String(reviewNotes||'').trim();
      writeDb(db);
      addAuditLog(
        'MODERATE_RESEARCH_ARTICLE',
        user.name,
        `داوری مقاله «${article.title}»: ${decision === 'approve' ? 'تأیید و انتشار' : 'رد/اصلاح'}`,
        req
      );

      return res.json({ success: true, article });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Delete article (Super Admin only, or author if draft)
  app.delete('/api/research/articles/:id', requireAuth, (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const db = readDb();
      const list = (db as any).researchArticles || [];
      const article = list.find((a: any) => a.id === req.params.id);
      if (!article) return res.status(404).json({ error: 'مقاله یافت نشد.' });

      const isStaffAdmin = user.role === 'superadmin' || user.role === 'admin';
      const isOwnerDraft = article.submittedBy === user.id && (article.status === 'draft' || article.status === 'pending_review');

      if (!isStaffAdmin && !isOwnerDraft) {
        return res.status(403).json({ error: 'فقط ادمین، مدیر کل یا نویسنده پیش‌نویس مجاز به حذف این خبر است.' });
      }

      (db as any).researchArticles = list.filter((a: any) => a.id !== req.params.id);
      writeDb(db);
      addAuditLog('DELETE_RESEARCH_ARTICLE', user.name, `حذف مقاله «${article.title}»`, req);

      return res.json({ success: true });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // DEPARTMENT EDUCATIONAL RESOURCES & PATIENT EDUCATION API
  // ─────────────────────────────────────────────
  app.get('/api/resources', (req: Request, res: Response) => {
    const db = readDb();
    let list = (db as any).departmentResources || [];

    const { department, bodySystem, audience, type, status, search } = req.query;

    if (department) {
      list = list.filter((r: any) => (r.department === department || r.departments?.includes(String(department))));
    }
    if (bodySystem) {
      list = list.filter((r: any) => r.bodySystem === bodySystem);
    }
    if (audience) {
      list = list.filter((r: any) => r.intendedAudience === audience);
    }
    if (type) {
      list = list.filter((r: any) => r.resourceType === type);
    }
    if (status && status !== 'all') {
      list = list.filter((r: any) => r.publicationStatus === status);
    } else if (!status) {
      // default: only published resources for public
      list = list.filter((r: any) => r.publicationStatus === 'published');
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter((r: any) =>
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.summary && r.summary.toLowerCase().includes(q)) ||
        (r.subtitle && r.subtitle.toLowerCase().includes(q)) ||
        (Array.isArray(r.tags) && r.tags.some((t: string) => t.toLowerCase().includes(q)))
      );
    }

    return res.json(list);
  });

  app.get('/api/resources/:slugOrId', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).departmentResources || [];
    const { slugOrId } = req.params;
    const { audience, department } = req.query;

    let matches = list.filter((r: any) => r.id === slugOrId || r.slug === slugOrId);
    if (audience) {
      matches = matches.filter((r: any) => r.intendedAudience === audience);
    }
    if (department) {
      matches = matches.filter((r: any) => (r.department === department || r.departments?.includes(String(department))));
    }

    const item = matches[0];
    if (!item) {
      return res.status(404).json({ error: 'منبع آموزشی یافت نشد.' });
    }
    if(item.publicationStatus!=='published'&&!['admin','superadmin'].includes(getAuthUser(req)?.role))return res.sendStatus(404);
    return res.json(item);
  });

  app.post('/api/resources', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const db = readDb();
      if (!(db as any).departmentResources) (db as any).departmentResources = [];

      const payload = req.body;
      if (!payload.title || !payload.department || !payload.bodySystem) {
        return res.status(400).json({ error: 'عنوان، دپارتمان و دستگاه فیزیولوژیک الزامی هستند.' });
      }

      const id = payload.id || `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const slug = payload.slug || payload.title.trim().toLowerCase().replace(/[\s\W-]+/g, '-');
      const now = new Date().toISOString();

      const newResource = {
        ...payload,
        id,
        slug,
        sections: Array.isArray(payload.sections) ? payload.sections : [],
        references: Array.isArray(payload.references) ? payload.references : [],
        publicationStatus: payload.publicationStatus || 'published',
        reviewStatus: payload.reviewStatus || 'reviewed',
        createdAt: payload.createdAt || now,
        updatedAt: now
      };

      (db as any).departmentResources.unshift(newResource);
      writeDb(db);

      addAuditLog('CREATE_RESOURCE', (req as any).user?.name || 'مدیر محتوا', `ایجاد منبع آموزشی: «${newResource.title}»`, req);

      return res.status(201).json({ success: true, resource: newResource });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.put('/api/resources/:id', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const db = readDb();
      const list = (db as any).departmentResources || [];
      const index = list.findIndex((r: any) => r.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'منبع آموزشی یافت نشد.' });
      }

      const updated = {
        ...list[index],
        ...req.body,
        id: list[index].id,
        updatedAt: new Date().toISOString()
      };

      list[index] = updated;
      writeDb(db);

      addAuditLog('UPDATE_RESOURCE', (req as any).user?.name || 'مدیر محتوا', `به‌روزرسانی منبع آموزشی: «${updated.title}»`, req);

      return res.json({ success: true, resource: updated });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.put('/api/resources', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const db = readDb();
      if (!Array.isArray(req.body)) {
        return res.status(400).json({ error: 'آرایه‌ای از منابع مورد نیاز است.' });
      }

      (db as any).departmentResources = req.body;
      writeDb(db);

      addAuditLog('BATCH_UPDATE_RESOURCES', (req as any).user?.name || 'مدیر محتوا', `به‌روزرسانی دسته‌ای ${(db as any).departmentResources.length} منبع آموزشی`, req);

      return res.json({ success: true, count: (db as any).departmentResources.length });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.delete('/api/resources/:id', requireLevel1Admin, (req: Request, res: Response) => {
    try {
      const db = readDb();
      const list = (db as any).departmentResources || [];
      const item = list.find((r: any) => r.id === req.params.id);
      if (!item) {
        return res.status(404).json({ error: 'منبع آموزشی یافت نشد.' });
      }

      (db as any).departmentResources = list.filter((r: any) => r.id !== req.params.id);
      writeDb(db);

      addAuditLog('DELETE_RESOURCE', (req as any).user?.name || 'مدیر محتوا', `حذف منبع آموزشی: «${item.title}»`, req);

      return res.json({ success: true });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // 3. ATTENDANCE TRACKING (Critical Requirement)
  // ─────────────────────────────────────────────

  app.get('/api/admin/attendance', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).attendance || [];
    const { eventId, sessionNumber, userId } = req.query;

    let filtered = list;
    if (eventId) filtered = filtered.filter((a: any) => a.eventId === eventId);
    if (sessionNumber) filtered = filtered.filter((a: any) => Number(a.sessionNumber) === Number(sessionNumber));
    if (userId) filtered = filtered.filter((a: any) => a.userId === userId);

    return res.json(filtered);
  });

  app.post('/api/admin/attendance/batch', (req: Request, res: Response) => {
    try {
      const { eventId, sessionNumber, records } = req.body;
      if (!eventId || sessionNumber === undefined || !Array.isArray(records)) {
        return res.status(400).json({ error: 'شناسه رویداد، شماره جلسه و لیست شرکت‌کنندگان الزامی است.' });
      }

      const db = readDb();
      if (!(db as any).attendance) (db as any).attendance = [];
      const course = db.courses.find(c => c.id === eventId);
      const courseTitle = course ? course.title : 'رویداد آموزشی';

      records.forEach((rec: any) => {
        const existingIdx = (db as any).attendance.findIndex(
          (a: any) => a.eventId === eventId && Number(a.sessionNumber) === Number(sessionNumber) && a.userId === rec.userId
        );

        const newRecord = {
          id: existingIdx >= 0 ? (db as any).attendance[existingIdx].id : `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          eventId,
          eventTitle: courseTitle,
          sessionNumber: Number(sessionNumber),
          userId: rec.userId,
          userName: rec.userName || 'شرکت‌کننده',
          userEmail: rec.userEmail || '',
          userPhone: rec.userPhone || '',
          status: rec.status || 'present', // 'present' | 'absent' | 'excused'
          notes: rec.notes || '',
          markedBy: rec.markedBy || 'مدیریت آموزش بایونوا',
          markedAt: new Date().toISOString()
        };

        if (existingIdx >= 0) {
          (db as any).attendance[existingIdx] = newRecord;
        } else {
          (db as any).attendance.push(newRecord);
        }
      });

      writeDb(db);
      addAuditLog(
        'ATTENDANCE_BATCH_RECORD',
        'مدیریت آموزش',
        `ثبت حضور و غیاب جلسه ${sessionNumber} رویداد «${courseTitle}» برای ${records.length} نفر`,
        req
      );

      return res.json({ success: true, count: records.length, attendance: (db as any).attendance });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.patch('/api/admin/attendance/:id', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const list = (db as any).attendance || [];
      const item = list.find((a: any) => a.id === req.params.id);
      if (!item) return res.status(404).json({ error: 'رکورد حضور و غیاب یافت نشد.' });

      const prevStatus = item.status;
      if (req.body.status) item.status = req.body.status;
      if (req.body.notes !== undefined) item.notes = req.body.notes;
      item.markedAt = new Date().toISOString();
      item.markedBy = req.body.markedBy || 'اصلاحیه مدیر آموزش';

      writeDb(db);
      addAuditLog('ATTENDANCE_CORRECTION', 'مدیریت آموزش', `اصلاح وضعیت ${item.userName} از ${prevStatus} به ${item.status}`, req);

      return res.json({ success: true, record: item });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.get('/api/admin/attendance/summary', (req: Request, res: Response) => {
    const db = readDb();
    const { eventId } = req.query;
    const list = (db as any).attendance || [];
    const eventRecords = eventId ? list.filter((a: any) => a.eventId === eventId) : list;

    const totalSessions = new Set(eventRecords.map((a: any) => a.sessionNumber)).size;
    const uniqueUsers = new Set(eventRecords.map((a: any) => a.userId));
    const presentCount = eventRecords.filter((a: any) => a.status === 'present').length;
    const absentCount = eventRecords.filter((a: any) => a.status === 'absent').length;
    const excusedCount = eventRecords.filter((a: any) => a.status === 'excused').length;
    const overallRate = eventRecords.length > 0 ? Math.round((presentCount / eventRecords.length) * 100) : 0;

    return res.json({
      totalSessions,
      totalParticipants: uniqueUsers.size,
      totalRecordCount: eventRecords.length,
      presentCount,
      absentCount,
      excusedCount,
      overallAttendanceRate: overallRate
    });
  });

  app.get('/api/user/attendance', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const userId = user ? user.id : (req.query.userId as string);
    if (!userId) return res.status(401).json({ error: 'کاربر شناسایی نشد.' });

    const db = readDb();
    const list = (db as any).attendance || [];
    const userRecords = list.filter((a: any) => a.userId === userId);

    const presentCount = userRecords.filter((a: any) => a.status === 'present').length;
    const attendanceRate = userRecords.length > 0 ? Math.round((presentCount / userRecords.length) * 100) : 0;

    return res.json({
      records: userRecords,
      totalRecords: userRecords.length,
      presentCount,
      attendanceRate
    });
  });

  // ─────────────────────────────────────────────
  // 4. CERTIFICATES & PARTICIPANT DOCUMENTS
  // ─────────────────────────────────────────────

  app.get('/api/admin/certificates', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).certificates || [];
    const { courseId, userId } = req.query;

    let filtered = list;
    if (courseId) filtered = filtered.filter((c: any) => c.courseId === courseId);
    if (userId) filtered = filtered.filter((c: any) => c.userId === userId);

    return res.json(filtered);
  });

  app.post('/api/admin/certificates', (req: Request, res: Response) => {
    try {
      const { courseId, userId, title, docType, fileUrl, fileName, fileSize, issuedBy } = req.body;
      if (!courseId || !userId || !title || !fileUrl) {
        return res.status(400).json({ error: 'دوره، کاربر دریافت‌کننده، عنوان مدرک و آدرس فایل الزامی است.' });
      }

      const db = readDb();
      if (!(db as any).certificates) (db as any).certificates = [];

      const course = db.courses.find(c => c.id === courseId);
      const recipient = db.users.find(u => u.id === userId);

      if(attendanceStore.sessions(courseId).length){
        const report=attendanceStore.report(courseId,{search:recipient?.email||'NO_SUCH_USER'}),row=report.rows.find((r:any)=>r.id===userId);
        if(!report.summary.final||row?.certificate!=='ELIGIBLE')return res.status(409).json({error:'جلسات حضور باید نهایی شده و شرکت‌کننده طبق سیاست غیبت واجد شرایط باشد.'});
      }
      const downloadToken = `tok_cert_${crypto.randomBytes(12).toString('hex')}`;
      const newCert = {
        id: `cert-${Date.now()}`,
        courseId,
        courseTitle: course ? course.title : 'دوره آموزشی بایونوا',
        userId,
        userName: recipient ? recipient.name : 'دانش‌پژوه بایونوا',
        userEmail: recipient ? recipient.email : '',
        title: title.trim(),
        docType: docType || 'certificate',
        fileUrl,
        fileName: fileName || `${title}.pdf`,
        fileSize: fileSize || '1.2 MB',
        issuedBy: issuedBy || 'دکتر آرش آماده طاهری (مدیرعامل)',
        issuedAt: new Date().toISOString(),
        downloadToken
      };

      (db as any).certificates.push(newCert);

      // Notify the recipient user
      db.notifications.unshift({
        id: 'notif-'+crypto.randomUUID(),
        userId,
        title: `🎓 گواهی‌نامه / مدرک جدید: ${newCert.title}`,
        message: `مدرک رسمی شما برای دوره «${newCert.courseTitle}» صادر گردید و در داشبورد آماده دریافت است.`,
        type: 'certificate_issued',
        link: '/dashboard',
        read: false,
        createdAt: new Date().toISOString()
      });

      writeDb(db);
      addAuditLog('ISSUE_CERTIFICATE', 'مدیریت آموزش', `صدور مدرک «${newCert.title}» برای ${newCert.userName}`, req);

      return res.json({ success: true, certificate: newCert });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.delete('/api/admin/certificates/:id', (req: Request, res: Response) => {
    const db = readDb();
    (db as any).certificates = ((db as any).certificates || []).filter((c: any) => c.id !== req.params.id);
    writeDb(db);
    addAuditLog('DELETE_CERTIFICATE', 'مدیریت آموزش', `حذف مدرک ${req.params.id}`, req);
    return res.json({ success: true });
  });

  app.get('/api/user/certificates', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const userId = user ? user.id : (req.query.userId as string);
    if (!userId) return res.status(401).json({ error: 'کاربر شناسایی نشد.' });

    const db = readDb();
    const list = (db as any).certificates || [];
    const userCerts = list.filter((c: any) => c.userId === userId);
    return res.json(userCerts);
  });

  // ─────────────────────────────────────────────
  // 5. SUPPORT TICKETS
  // ─────────────────────────────────────────────

  app.get('/api/tickets', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const userId = user ? user.id : (req.query.userId as string);
    if (!userId) return res.status(401).json({ error: 'احراز هویت الزامی است.' });

    const db = readDb();
    const list = (db as any).tickets || [];
    return res.json(list.filter((t: any) => t.userId === userId));
  });

  app.get('/api/tickets/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const db = readDb();
    const list = (db as any).tickets || [];
    const ticket = list.find((t: any) => t.id === req.params.id);

    if (!ticket) return res.status(404).json({ error: 'تیکت یافت نشد.' });

    // Authorization check: only owner or staff
    if (user && !user.isStaff && user.role !== 'admin' && user.role !== 'superadmin' && ticket.userId !== user.id) {
      return res.status(403).json({ error: 'شما دسترسی به این تیکت ندارید.' });
    }

    return res.json(ticket);
  });

  app.post('/api/tickets', rateLimiter('tickets', 15, 10 * 60 * 1000), honeypotGuard, (req: Request, res: Response) => {
    try {
      const { subject, category, priority, message, attachmentUrl, userId, userName, userEmail, userPhone } = req.body;
      if (!subject || !message) {
        return res.status(400).json({ error: 'موضوع و متن پیام تیکت الزامی است.' });
      }

      const db = readDb();
      if (!(db as any).tickets) (db as any).tickets = [];

      const ticketNum = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
      const newTicket = {
        id: `tkt-${crypto.randomUUID()}`,
        ticketNumber: ticketNum,
        userId: userId || 'guest',
        userName: userName || 'کاربر بایونوا',
        userEmail: userEmail || '',
        userPhone: userPhone || '',
        subject: subject.trim(),
        category: category || 'general',
        priority: priority || 'medium',
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'user',
            senderName: userName || 'کاربر بایونوا',
            message: message.trim(),
            attachmentUrl: attachmentUrl || null,
            timestamp: new Date().toISOString()
          }
        ]
      };

      (db as any).tickets.unshift(newTicket);

      // Notification for admin
      db.notifications.unshift({
        id: 'notif-'+crypto.randomUUID(),
        userId: 'all',
        title: `🎫 تیکت پشتیبانی جدید: ${newTicket.ticketNumber}`,
        message: `${newTicket.userName}: «${newTicket.subject}» - اولویت: ${newTicket.priority}`,
        type: 'support_ticket',
        link: '/admin',
        read: false,
        createdAt: new Date().toISOString()
      });

      writeDb(db);
      addAuditLog('CREATE_TICKET', newTicket.userName, `ثبت تیکت ${newTicket.ticketNumber} (${newTicket.subject})`, req);

      return res.json({ success: true, ticket: newTicket });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.post('/api/tickets/:id/reply', (req: Request, res: Response) => {
    try {
      const { message, senderType, senderName, attachmentUrl } = req.body;
      if (!message) return res.status(400).json({ error: 'متن پاسخ الزامی است.' });

      const db = readDb();
      const list = (db as any).tickets || [];
      const ticket = list.find((t: any) => t.id === req.params.id);
      if (!ticket) return res.status(404).json({ error: 'تیکت یافت نشد.' });

      const reply = {
        id: `msg-${Date.now()}`,
        sender: senderType || 'admin',
        senderName: senderName || (senderType === 'admin' ? 'پشتیبانی بایونوا' : ticket.userName),
        message: message.trim(),
        attachmentUrl: attachmentUrl || null,
        timestamp: new Date().toISOString()
      };

      ticket.messages.push(reply);
      ticket.updatedAt = new Date().toISOString();

      if (senderType === 'admin') {
        ticket.status = 'in_progress';
        // Notify the ticket owner
        db.notifications.unshift({
          id: 'notif-'+crypto.randomUUID(),
          userId: ticket.userId,
          title: `💬 پاسخ جدید به تیکت ${ticket.ticketNumber}`,
          message: `پاسخ از طرف ${reply.senderName}: «${reply.message.substring(0, 80)}...»`,
          type: 'ticket_reply',
          link: '/dashboard',
          read: false,
          createdAt: new Date().toISOString()
        });
      }

      writeDb(db);
      return res.json({ success: true, ticket, reply });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.get('/api/admin/tickets', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).tickets || [];
    const { status, category, priority } = req.query;

    let filtered = list;
    if (status) filtered = filtered.filter((t: any) => t.status === status);
    if (category) filtered = filtered.filter((t: any) => t.category === category);
    if (priority) filtered = filtered.filter((t: any) => t.priority === priority);

    return res.json(filtered);
  });

  app.patch('/api/admin/tickets/:id/status', (req: Request, res: Response) => {
    const db = readDb();
    const list = (db as any).tickets || [];
    const ticket = list.find((t: any) => t.id === req.params.id);
    if (!ticket) return res.status(404).json({ error: 'تیکت یافت نشد.' });

    ticket.status = req.body.status || ticket.status;
    ticket.updatedAt = new Date().toISOString();
    writeDb(db);
    return res.json({ success: true, ticket });
  });

  // ─────────────────────────────────────────────
  // 6. QUESTIONS ABOUT ONGOING EVENTS
  // ─────────────────────────────────────────────

  app.get('/api/events/:id/questions', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const db = readDb();
    const list = (db as any).eventQuestions || [];
    const eventId = req.params.id;

    const eventQuestions = list.filter((q: any) => {
      if (q.eventId !== eventId) return false;
      // Show if marked as public FAQ or owned by requesting user
      if (q.isPublicFaq) return true;
      if (user && q.userId === user.id) return true;
      return false;
    });

    return res.json(eventQuestions);
  });

  app.post('/api/events/:id/questions', rateLimiter('event_q', 10, 10 * 60 * 1000), honeypotGuard, (req: Request, res: Response) => {
    try {
      const { question, userId, userName, userEmail } = req.body;
      if (!question || !question.trim()) {
        return res.status(400).json({ error: 'متن سوال الزامی است.' });
      }

      const db = readDb();
      if (!(db as any).eventQuestions) (db as any).eventQuestions = [];

      const course = db.courses.find(c => c.id === req.params.id);
      const newQ = {
        id: `eq-${Date.now()}`,
        eventId: req.params.id,
        eventTitle: course ? course.title : 'رویداد آموزشی',
        userId: userId || 'guest',
        userName: userName || 'دانش‌پژوه',
        userEmail: userEmail || '',
        question: question.trim(),
        answer: null,
        answeredBy: null,
        answeredAt: null,
        isPublicFaq: false,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      (db as any).eventQuestions.unshift(newQ);
      writeDb(db);

      addAuditLog('SUBMIT_EVENT_QUESTION', newQ.userName, `سوال درباره «${newQ.eventTitle}»`, req);
      return res.json({ success: true, question: newQ });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.get('/api/admin/events/questions', (req: Request, res: Response) => {
    const db = readDb();
    return res.json((db as any).eventQuestions || []);
  });

  app.post('/api/admin/events/questions/:id/reply', (req: Request, res: Response) => {
    try {
      const { answer, isPublicFaq, answeredBy } = req.body;
      if (!answer) return res.status(400).json({ error: 'پاسخ الزامی است.' });

      const db = readDb();
      const list = (db as any).eventQuestions || [];
      const q = list.find((item: any) => item.id === req.params.id);
      if (!q) return res.status(404).json({ error: 'سوال یافت نشد.' });

      q.answer = answer.trim();
      q.answeredBy = answeredBy || 'تیم علمی بایونوا';
      q.answeredAt = new Date().toISOString();
      q.status = 'answered';
      if (isPublicFaq !== undefined) q.isPublicFaq = isPublicFaq;

      // Notify question asker if identified
      if (q.userId && q.userId !== 'guest') {
        db.notifications.unshift({
          id: 'notif-'+crypto.randomUUID(),
          userId: q.userId,
          title: `💡 پاسخ به سوال شما درباره «${q.eventTitle}»`,
          message: `پاسخ اساتید: «${q.answer.substring(0, 90)}...»`,
          type: 'question_answered',
          link: `/courses`,
          read: false,
          createdAt: new Date().toISOString()
        });
      }

      writeDb(db);
      return res.json({ success: true, question: q });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // 7. INTERNAL ADMIN CHAT (Protected Space)
  // ─────────────────────────────────────────────

  app.post('/api/admin/chat/:id/pin',requireStaff,(req:Request,res:Response)=>{if(typeof req.body.pinned!=='boolean')return res.sendStatus(400);const db=readDb() as any,m=(db.adminChat||[]).find((m:any)=>m.id===req.params.id);if(!m)return res.sendStatus(404);if(req.body.pinned&&(db.adminChat||[]).filter((m:any)=>m.pinnedAt).length>=10&&!m.pinnedAt)return res.status(400).json({error:'حداکثر ده پیام را سنجاق کنید.'});m.pinnedAt=req.body.pinned?new Date().toISOString():null;m.pinnedBy=req.body.pinned?(req as any).user.id:null;writeDb(db);res.json({success:true})});
  app.get('/api/admin/chat', (req: Request, res: Response) => {
    const db = readDb();
    const chat = (db as any).adminChat || [];
    return res.json(chat); // Last 100 messages chronologically
  });

  app.post('/api/admin/chat', (req: Request, res: Response) => {
    try {
      const { message, senderId, senderName, senderRole, senderAvatar, attachmentUrl, attachmentName, attachmentType } = req.body;
      if ((message&& (typeof message!=='string'||message.length>10000))||!message?.trim() && !attachmentUrl) {
        return res.status(400).json({ error: 'متن پیام یا پیوست الزامی است.' });
      }

      if(attachmentUrl){
        if(!localAsset(__dirname,attachmentUrl)||!attachmentUrl.startsWith('/uploads/'))return res.status(400).json({error:'پیوست را ابتدا روی سرور آپلود کنید.'});
        if(fs.statSync(path.join(__dirname,'public',attachmentUrl)).size>50*1024*1024)return res.status(400).json({error:'حداکثر حجم پیوست ۵۰ مگابایت است.'});
        if(attachmentType==='image'&&!/\.(png|jpe?g|webp|gif)$/i.test(attachmentUrl))return res.status(400).json({error:'فرمت تصویر معتبر نیست.'});
      }
      const db = readDb();
      if (!(db as any).adminChat) (db as any).adminChat = [];

      const newMsg = {
        id: `chat-${crypto.randomUUID()}`,
        senderId: senderId || 'usr-admin',
        senderName: senderName || 'همکار بایونوا',
        senderRole: senderRole || 'admin',
        senderAvatar: (req as any).user.avatarUrl || '',
        message: (message || '').trim(),
        attachmentUrl: attachmentUrl || null,
        attachmentName: attachmentName || null,
        attachmentType: attachmentType || (attachmentUrl?.startsWith('data:image/') ? 'image' : 'file'),
        timestamp: new Date().toISOString(),
        replyTo:((db as any).adminChat||[]).some((m:any)=>m.id===req.body.replyTo)?req.body.replyTo:null,
        reactions: {}
      };

      (db as any).adminChat.push(newMsg);rememberChatFiles(db);
      writeDb(db);
      return res.json({ success: true, message: newMsg });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Clear chat endpoint (retention policy e.g. 15 days or clear all)
  app.delete('/api/admin/chat', requireSuperAdmin, (req: Request, res: Response) => {
    try {
      const { retentionDays, clearAll } = req.query;
      const db = readDb();
      const chat = (db as any).adminChat || [];rememberChatFiles(db);
      const initialCount = chat.length;

      if (clearAll === 'true') {
        (db as any).adminChat = [];
        writeDb(db);
        addAuditLog('CLEAR_ADMIN_CHAT', 'مدیر سیستم', `پاکسازی کامل تاریخچه گفتگوها (${initialCount} پیام)`, req);
        return res.json({ success: true, message: 'تمام پیام‌های چت اداری با موفقیت پاکسازی شد.', clearedCount: initialCount });
      }

      // Default or custom retention threshold (e.g., 15 days)
      const days = Number(retentionDays) || 15;
      const cutoffTime = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      (db as any).adminChat = chat.filter((m: any) => m.timestamp >= cutoffTime);

      const removedCount = initialCount - (db as any).adminChat.length;
      writeDb(db);
      addAuditLog('PRUNE_ADMIN_CHAT', 'مدیر سیستم', `حذف پیام‌های قدیمی‌تر از ${days} روز (${removedCount} پیام حذف شد)`, req);

      return res.json({
        success: true,
        message: `پیام‌های قدیمی‌تر از ${days} روز با موفقیت پاکسازی شدند (${removedCount} پیام حذف گردید).`,
        clearedCount: removedCount,
        remainingCount: (db as any).adminChat.length
      });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.delete('/api/admin/chat/:id', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const chat = (db as any).adminChat || [];
      rememberChatFiles(db);const target=chat.find((m:any)=>m.id===req.params.id);if(!target)return res.sendStatus(404);if(target.senderId!==(req as any).user.id&&(req as any).user.role!=='superadmin')return res.sendStatus(403);
      (db as any).adminChat = chat.filter((m: any) => m.id !== req.params.id);
      writeDb(db);
      return res.json({ success: true, message: 'پیام حذف شد.' });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.put('/api/admin/chat/:id',(req:Request,res:Response)=>{const db=readDb(),msg=((db as any).adminChat||[]).find((m:any)=>m.id===req.params.id);if(!msg)return res.sendStatus(404);if(msg.senderId!==(req as any).user.id)return res.sendStatus(403);const text=String(req.body.message||'').trim();if(!text||text.length>10000)return res.sendStatus(400);msg.message=text;msg.editedAt=new Date().toISOString();writeDb(db);res.json({success:true})});
  app.post('/api/admin/chat/:id/react', (req: Request, res: Response) => {
    const {emoji}=req.body;const userId=(req as any).user.id;if(!['👍','❤️','🔬','👏','🚀','✅'].includes(emoji))return res.sendStatus(400);
    if (!emoji || !userId) return res.status(400).json({ error: 'ایموجی و شناسه کاربر الزامی است.' });

    const db = readDb();
    const chat = (db as any).adminChat || [];
    const msg = chat.find((m: any) => m.id === req.params.id);
    if (!msg) return res.status(404).json({ error: 'پیام یافت نشد.' });

    if (!msg.reactions) msg.reactions = {};
    if (!msg.reactions[emoji]) msg.reactions[emoji] = [];

    const existingIdx = msg.reactions[emoji].indexOf(userId);
    if (existingIdx >= 0) {
      msg.reactions[emoji].splice(existingIdx, 1);
      if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    } else {
      msg.reactions[emoji].push(userId);
    }

    writeDb(db);
    return res.json({ success: true, reactions: msg.reactions });
  });

  // ─────────────────────────────────────────────
  // 8. ADMIN-TO-USER MESSAGING & SMS INTEGRATION
  // ─────────────────────────────────────────────

  // Persian SMS encoding calculation:
  // UCS-2: single = 70 chars, multi = 67 chars/part
  // GSM-7: single = 160 chars, multi = 153 chars/part
  const calculateSmsDetails = (text: string) => {
    const GSM7_BASIC = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ\x1bÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà|^€{}[]~\\';
    let isUnicode = false;
    for (let i = 0; i < text.length; i++) {
      if (!GSM7_BASIC.includes(text[i])) {
        isUnicode = true;
        break;
      }
    }

    const charCount = text.length;
    let segmentCount = 1;

    if (isUnicode) {
      if (charCount <= 70) segmentCount = 1;
      else segmentCount = Math.ceil(charCount / 67);
    } else {
      if (charCount <= 160) segmentCount = 1;
      else segmentCount = Math.ceil(charCount / 153);
    }

    return {
      isUnicode,
      encoding: isUnicode ? 'UCS-2 (فارسی)' : 'GSM-7 (انگلیسی)',
      charCount,
      segmentCount,
      isWarning: isUnicode && segmentCount > 4,
      costMultiplier: segmentCount
    };
  };

  app.get('/api/admin/messages/history', (req: Request, res: Response) => {
    const db = readDb();
    return res.json((db as any).dispatchedMessages || []);
  });


  // ─────────────────────────────────────────────
  // 9. EVENT CAPACITY, WAITLIST & ARCHIVING
  // ─────────────────────────────────────────────

  app.get('/api/events/:id/availability', (req: Request, res: Response) => {
    const db = readDb();
    const course = db.courses.find(c => c.id === req.params.id);
    if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

    const totalCapacity = Number(course.capacity) || Number(course.physicalCapacity || 0) + Number(course.onlineCapacity || 0) || 50;
    const activeBookings = db.orders.filter(
      o => o.serviceId === course.id && (o.status === 'تأیید و پرداخت شد' || o.status === 'در انتظار تأیید رسید' || o.status === 'در حال بررسی')
    ).length;

    const remainingSeats = Math.max(0, totalCapacity - activeBookings);
    const isFull = remainingSeats === 0;
    const waitlistCount = Array.isArray(course.waitlist) ? course.waitlist.length : 0;

    return res.json({
      capacity: totalCapacity,
      activeBookings,
      remainingSeats,
      isFull,
      waitlistCount,
      status: course.status || 'upcoming'
    });
  });

  app.post('/api/events/:id/waitlist', (req: Request, res: Response) => {
    try {
      const { userId, userName, userPhone, userEmail } = req.body;
      if (!userName || (!userPhone && !userEmail)) {
        return res.status(400).json({ error: 'نام و شماره تماس یا ایمیل الزامی است.' });
      }

      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      if (!course.waitlist) course.waitlist = [];

      const entry = {
        id: `wl-${Date.now()}`,
        userId: userId || 'guest',
        userName: userName.trim(),
        userPhone: userPhone || '',
        userEmail: userEmail || '',
        requestedAt: new Date().toISOString()
      };

      course.waitlist.push(entry);
      writeDb(db);
      addAuditLog('JOIN_WAITLIST', entry.userName, `ثبت‌نام در لیست انتظار «${course.title}»`, req);

      return res.json({ success: true, message: 'شما با موفقیت در لیست انتظار قرار گرفتید. به محض باز شدن ظرفیت اطلاع داده خواهد شد.', entry });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.patch('/api/admin/events/:id/lifecycle', (req: Request, res: Response) => {
    try {
      const { status, isArchived, capacity } = req.body;
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      if (status) course.status = status;
      if (isArchived !== undefined) course.isArchived = isArchived;
      if (capacity !== undefined) course.capacity = Number(capacity);

      writeDb(db);
      addAuditLog('UPDATE_EVENT_LIFECYCLE', 'مدیریت رویدادها', `تغییر وضعیت «${course.title}» به ${status || course.status}`, req);

      return res.json({ success: true, course });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // Event Recordings (Telegram, Google Drive, etc.)
  app.post('/api/admin/events/:id/recordings', (req: Request, res: Response) => {
    try {
      const { title, platform, url, accessRequired, notes } = req.body;
      if(!localAsset(__dirname,url))return res.status(400).json({error:'فایل ضبط را ابتدا روی سرور آپلود کنید.'});
      if (!title || !url) return res.status(400).json({ error: 'عنوان و لینک ضبط الزامی است.' });

      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      if (!course.recordings) course.recordings = [];

      const newRec = {
        id: `rec-${Date.now()}`,
        title: title.trim(),
        platform: 'server',
        url: url.trim(),
        accessRequired: accessRequired || 'attended',
        notes: notes || ''
      };

      course.recordings.push(newRec);
      writeDb(db);
      addAuditLog('ADD_RECORDING_LINK', 'مدیریت رویدادها', `افزودن لینک ضبط «${newRec.title}» به ${course.title}`, req);

      return res.json({ success: true, recording: newRec, recordings: course.recordings });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.delete('/api/admin/events/:id/recordings/:recId', (req: Request, res: Response) => {
    const db = readDb();
    const course = db.courses.find(c => c.id === req.params.id);
    if (!course || !course.recordings) return res.status(404).json({ error: 'رویداد یا ضبط یافت نشد.' });

    course.recordings = course.recordings.filter((r: any) => r.id !== req.params.recId);
    writeDb(db);
    return res.json({ success: true, recordings: course.recordings });
  });

  // Archive Gallery (Photos & Video Highlights)
  app.post('/api/admin/events/:id/gallery', (req: Request, res: Response) => {
    try {
      const { type, url, caption } = req.body;
      if (!url) return res.status(400).json({ error: 'آدرس رسانه الزامی است.' });

      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      if (!course.archiveGallery) course.archiveGallery = [];

      const item = {
        id: `gal-${Date.now()}`,
        type: type || 'photo',
        url: url.trim(),
        caption: caption ? caption.trim() : ''
      };

      course.archiveGallery.push(item);
      writeDb(db);
      return res.json({ success: true, item, gallery: course.archiveGallery });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  app.delete('/api/admin/events/:id/gallery/:mediaId', (req: Request, res: Response) => {
    const db = readDb();
    const course = db.courses.find(c => c.id === req.params.id);
    if (!course || !course.archiveGallery) return res.status(404).json({ error: 'یافت نشد.' });

    course.archiveGallery = course.archiveGallery.filter((g: any) => g.id !== req.params.mediaId);
    writeDb(db);
    return res.json({ success: true, gallery: course.archiveGallery });
  });

  // Verify participant archive access
  app.get('/api/events/:id/archive-access', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    if (!user) {
      return res.status(401).json({ allowed: false, error: 'برای دسترسی به آرشیو رویداد، ابتدا وارد حساب کاربری خود شوید.' });
    }

    if (user.isStaff || user.role === 'admin' || user.role === 'superadmin') {
      return res.json({ allowed: true, role: user.role });
    }

    const db = readDb();
    const eventId = req.params.id;

    // Check attendance record or approved order
    const hasAttended = ((db as any).attendance || []).some(
      (a: any) => a.eventId === eventId && a.userId === user.id && a.status === 'present'
    );

    const hasApprovedOrder = db.orders.some(
      o => o.serviceId === eventId && o.userId === user.id && o.status === 'تأیید و پرداخت شد'
    );

    if (hasAttended || hasApprovedOrder) {
      return res.json({ allowed: true, attended: hasAttended, approved: hasApprovedOrder });
    }

    return res.status(403).json({
      allowed: false,
      error: 'دسترسی به محتوای اختصاصی، ضبط جلسات و مستندات این رویداد تنها برای شرکت‌کنندگان مجاز مقدور می‌باشد.'
    });
  });

  // Delete Event or Archived Course from database completely
  app.delete('/api/admin/courses/:id', (req: Request, res: Response) => {
    try {
      const db = readDb();
      const course = db.courses.find(c => c.id === req.params.id);
      if (!course) return res.status(404).json({ error: 'رویداد یافت نشد.' });

      db.courses = db.courses.filter(c => c.id !== req.params.id);
      writeDb(db);
      addAuditLog('DELETE_COURSE_OR_ARCHIVE', 'مدیر رویدادها', `حذف کامل رویداد یا آرشیو «${course.title}» از پایگاه داده`, req);
      return res.json({ success: true, message: 'رویداد با موفقیت از پایگاه داده حذف گردید.', courses: db.courses });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // 10. USER PROFILE PHOTO UPLOAD
  // ─────────────────────────────────────────────

  app.post('/api/user/profile-photo', (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      if (!user) return res.status(401).json({ error: 'احراز هویت الزامی است.' });

      const { photoDataUrl } = req.body;
      if (!photoDataUrl || typeof photoDataUrl !== 'string') {
        return res.status(400).json({ error: 'تصویر ارسالی نامعتبر است.' });
      }

      // Check format and size
      if (!photoDataUrl.startsWith('data:image/')) {
        return res.status(400).json({ error: 'فقط بارگذاری فرمت‌های تصویری مجاز است.' });
      }

      // Strict byte size check (maximum 1MB)
      if (photoDataUrl.length > 1 * 1024 * 1024 * 1.37) {
        return res.status(400).json({ error: 'حجم تصویر پروفایل باید حداکثر ۱ مگابایت باشد.' });
      }

      const db = readDb();
      const targetUser = db.users.find(u => u.id === user.id);
      if (targetUser) {
        const mime=photoDataUrl.match(/^data:image\/(png|jpeg|webp);/)?.[1]; if(!mime)return res.status(400).json({error:'تصویر PNG، JPEG یا WebP لازم است.'});
        targetUser.avatarUrl = dataUrlUpload(__dirname, 'profile.'+(mime==='jpeg'?'jpg':mime),photoDataUrl).url;
        writeDb(db);
        addAuditLog('UPDATE_PROFILE_PHOTO', targetUser.name, 'به‌روزرسانی تصویر پروفایل کاربری', req);
        const { passwordHash: _, ...safeUser } = targetUser;
        return res.json({ success: true, user: safeUser });
      }

      return res.status(404).json({ error: 'کاربر یافت نشد.' });
    } catch (err: any) {
      console.error('Request failed:',err?.code||'internal');return res.status(500).json({error:'انجام درخواست ناموفق بود؛ دوباره تلاش کنید.'});
    }
  });

  // ─────────────────────────────────────────────
  // CLOUDFLARE & SECURITY DEPLOYMENT TOOLS
  // ─────────────────────────────────────────────

  // Export full SQL migration script matching current database
  app.get('/api/admin/security/export-sql', (req: Request, res: Response) => {
    const db = readDb();
    let sql = `-- Bionova Production Database SQL Migration & Data Export\n`;
    sql += `-- Generated: ${new Date().toISOString()}\n`;
    sql += `-- SQLite migration\n\n`;

    sql += fs.readFileSync(path.resolve(__dirname, 'backend', 'schema.sql'), 'utf-8');
    sql += `\n\n-- SEED DATA FROM LIVE SYSTEM --\n`;

    // Add insert statements for courses, news, podcasts, discounts
    db.courses.forEach(c => {
      sql += `INSERT OR REPLACE INTO courses (id, title, description, level, format, duration, price_amount, status) VALUES ('${c.id}', '${c.title.replace(/'/g, "''")}', '${c.description.replace(/'/g, "''")}', '${c.level}', '${c.format}', '${c.duration}', ${c.priceAmount}, 'published');\n`;
    });

    db.discountCodes.forEach(d => {
      sql += `INSERT OR REPLACE INTO discount_codes (id, code, percent, expires_at, is_active) VALUES ('${d.id}', '${d.code}', ${d.percent}, '${d.expiresAt}', ${d.isActive ? 1 : 0});\n`;
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="bionova_dump.sql"');
    return res.send(sql);
  });

  app.get('/api/admin/security/storage',(_req:Request,res:Response)=>{
    const folder=path.join(__dirname,'public/uploads');const files=fs.existsSync(folder)?fs.readdirSync(folder).filter(f=>!f.endsWith('.tmp')).map(f=>fs.statSync(path.join(folder,f))).filter(s=>s.isFile()):[];
    res.json({activeUsers:readDb().users.filter((u:any)=>!u.disabled&&(!u.isDemo||demoMode)).length,uploadCount:files.length,uploadBytes:files.reduce((n,f)=>n+f.size,0),backups:fullBackups.list(),lastError:fullBackups.lastError,busy:fullBackups.busy});
  });
  app.post('/api/admin/security/backup/full',async(_req:Request,res:Response)=>{
    try{const backup=await fullBackups.create();res.download(backup.path,backup.name)}catch(e:any){res.status(500).json({error:e.message})}
  });
  // JSON Database Snapshot Backup
  app.get('/api/admin/security/backup', (req: Request, res: Response) => {
    const db = readDb();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="bionova_backup_${Date.now()}.json"`);
    return res.send(JSON.stringify({ ...db, questions: questionStore.all(true), questionBank: questionStore.export() }, null, 2));
  });

  // Cloudflare Security Headers Generator
  app.get('/api/admin/security/headers-config', (req: Request, res: Response) => {
    const domain = req.query.domain as string || 'bionova.ir';
    const config = {
      domain,
      cloudflarePageRules: [
        {
          target: `*${domain}/*`,
          settings: {
            AlwaysUseHTTPS: 'On',
            AutomaticHTTPSRewrites: 'On',
            SecurityLevel: 'Medium',
            BrowserIntegrityCheck: 'On'
          }
        },
        {
          target: `${domain}/api/*`,
          settings: {
            SecurityLevel: 'High',
            WAF: 'On',
            DisablePerformance: false
          }
        },
        {
          target: `${domain}/admin/*`,
          settings: {
            SecurityLevel: 'Under Attack (when needed) / I am Under Attack Mode toggle',
            WAF: 'Strict',
            CustomRule: 'Cloudflare Zero Trust Access or IP Allowlist'
          }
        }
      ],
      recommendedHeaders: {
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;"
      },
      nginxSnippet: `server {
    server_name ${domain} www.${domain};

    # Cloudflare Real IP Passthrough
    set_real_ip_from 173.245.48.0/20;
    set_real_ip_from 103.21.244.0/22;
    set_real_ip_from 103.22.200.0/22;
    set_real_ip_from 103.31.4.0/22;
    set_real_ip_from 141.101.64.0/18;
    set_real_ip_from 108.162.192.0/18;
    set_real_ip_from 190.93.240.0/20;
    set_real_ip_from 188.114.96.0/20;
    set_real_ip_from 197.234.240.0/22;
    set_real_ip_from 198.41.128.0/17;
    set_real_ip_from 162.158.0.0/15;
    set_real_ip_from 104.16.0.0/13;
    set_real_ip_from 104.24.0.0/14;
    set_real_ip_from 172.64.0.0/13;
    set_real_ip_from 131.0.72.0/22;
    real_ip_header CF-Connecting-IP;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}`
    };

    return res.json(config);
  });

  // ─────────────────────────────────────────────
  // DIRECT PROJECT ZIP ARCHIVE DOWNLOAD
  // ─────────────────────────────────────────────
  app.get(['/api/download-zip', '/bionova-website.zip', '/download/bionova-website.zip'], (req: Request, res: Response) => {
    const zipPath = path.resolve(__dirname, 'public', 'bionova-website.zip');
    if (fs.existsSync(zipPath)) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="bionova-website.zip"');
      return res.sendFile(zipPath);
    }
    return res.status(404).json({ error: 'Zip file not found' });
  });

  app.use('/api', (_req: Request, res: Response) => res.status(404).json({ error: 'مسیر API پیدا نشد.' }));
  app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error.message); return res.status(error.status || 500).json({ error: error.status === 413 ? 'حجم فایل بیش از حد مجاز است.' : 'عملیات انجام نشد؛ دوباره تلاش کنید.' });
  });

  // ─────────────────────────────────────────────
  // VITE / SPA MIDDLEWARE
  // ─────────────────────────────────────────────

  const distPath = path.resolve(__dirname, 'dist');
  const hasDist = fs.existsSync(path.resolve(distPath, 'index.html'));

  if (process.env.NODE_ENV === 'production' && hasDist) {
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  const httpServer=app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bionova Enterprise Server running at http://0.0.0.0:${PORT}`);
  });
  notificationSmsWorker=createNotificationSmsWorker({readDb,writeDb});
  notificationSmsWorker.start();
  httpServer.once('close',()=>notificationSmsWorker?.stop());
}

startServer().catch(err => {
  console.error('Failed to start Bionova server:', err);
  process.exit(1);
});
