export type TextbookStream = "compulsory" | "science" | "humanities" | "commerce" | "elective";

export interface NCTBTextbook {
  id: string;
  sl: number;
  titleBn: string;
  titleEn: string;
  subjectId?: string;
  code?: string;
  stream: TextbookStream;
  bnDriveId: string;
  enDriveId: string;
}

export const NCTB_OFFICIAL_CLASS_9_10_PORTAL =
  "https://nctb.gov.bd/pages/static-pages/695b99afc4774958d7b70612";

export const NCTB_2026_TEXTBOOKS: NCTBTextbook[] = [
  {
    id: "bangla-sahitto",
    sl: 1,
    titleBn: "বাংলা সাহিত্য",
    titleEn: "Bangla Sahitto (1st Paper)",
    subjectId: "bangla",
    code: "101",
    stream: "compulsory",
    bnDriveId: "1yjdxHcyFeQLBKLD8tykuqGABh_CaCXIn",
    enDriveId: "1yjdxHcyFeQLBKLD8tykuqGABh_CaCXIn",
  },
  {
    id: "bangla-sohopaath",
    sl: 2,
    titleBn: "বাংলা সহপাঠ",
    titleEn: "Bangla Sohopaath",
    subjectId: "bangla",
    code: "101",
    stream: "compulsory",
    bnDriveId: "1NqVcm3tt4olBGRPqi_tVksF__yknMNL8",
    enDriveId: "1NqVcm3tt4olBGRPqi_tVksF__yknMNL8",
  },
  {
    id: "bangla-grammar",
    sl: 3,
    titleBn: "বাংলা ভাষার ব্যাকরণ ও নির্মিতি",
    titleEn: "Bangla Grammar & Composition (2nd Paper)",
    subjectId: "bangla",
    code: "102",
    stream: "compulsory",
    bnDriveId: "1yqoG73PYj6F8xlB-WTNfGSUk9Yf1z_tR",
    enDriveId: "1yqoG73PYj6F8xlB-WTNfGSUk9Yf1z_tR",
  },
  {
    id: "english-for-today",
    sl: 4,
    titleBn: "English For Today",
    titleEn: "English For Today (1st Paper)",
    subjectId: "english",
    code: "107",
    stream: "compulsory",
    bnDriveId: "119HUFSrDZ9GrG_cLGAgVVzM4XMPkA_1g",
    enDriveId: "119HUFSrDZ9GrG_cLGAgVVzM4XMPkA_1g",
  },
  {
    id: "english-grammar",
    sl: 5,
    titleBn: "English Grammar and Composition",
    titleEn: "English Grammar and Composition (2nd Paper)",
    subjectId: "english",
    code: "108",
    stream: "compulsory",
    bnDriveId: "1bcIWidHEPsNpwx4Q9EXHdCbFA6HBQWbr",
    enDriveId: "1bcIWidHEPsNpwx4Q9EXHdCbFA6HBQWbr",
  },
  {
    id: "math",
    sl: 6,
    titleBn: "সাধারণ গণিত",
    titleEn: "Mathematics (General Math)",
    subjectId: "math",
    code: "109",
    stream: "compulsory",
    bnDriveId: "1-Dj-9Y1Q79AWN7fViMR8fj4jvzDVNYYl",
    enDriveId: "1QkznFQZy71k2xylde15XouVNxa-hVgKc",
  },
  {
    id: "ict",
    sl: 7,
    titleBn: "তথ্য ও যোগাযোগ প্রযুক্তি",
    titleEn: "Information and Communication Technology (ICT)",
    subjectId: "ict",
    code: "154",
    stream: "compulsory",
    bnDriveId: "1jgAhqSmR6zXZzcSr0fpkWbcw3_07pPGe",
    enDriveId: "1qMc0X8jBaazNGRdENW_4RQrNFsiO3NRt",
  },
  {
    id: "physics",
    sl: 9,
    titleBn: "পদার্থবিজ্ঞান",
    titleEn: "Physics",
    subjectId: "physics",
    code: "136",
    stream: "science",
    bnDriveId: "13P5E08HcNbpALj8-aC-RUCy0d3iwodet",
    enDriveId: "1PCiSEy9n4euVypxciw2-HVyaJvuF4H9t",
  },
  {
    id: "chemistry",
    sl: 10,
    titleBn: "রসায়ন",
    titleEn: "Chemistry",
    subjectId: "chemistry",
    code: "137",
    stream: "science",
    bnDriveId: "1lbgge3uWpQmuHOBvlxJ4AuPP2Na1RYQ8",
    enDriveId: "1AEDinOTW1vjqL2cRJC8pZBST9ABqO5RB",
  },
  {
    id: "biology",
    sl: 11,
    titleBn: "জীববিজ্ঞান",
    titleEn: "Biology",
    subjectId: "biology",
    code: "138",
    stream: "science",
    bnDriveId: "11WRMSWpqi4KtgxClDCBXely2XdiAhoju",
    enDriveId: "1z4jj_JyB3rbWyPXfWEsfkozFnlIlVv-I",
  },
  {
    id: "higher-math",
    sl: 12,
    titleBn: "উচ্চতর গণিত",
    titleEn: "Higher Mathematics",
    subjectId: "higher-math",
    code: "126",
    stream: "science",
    bnDriveId: "18osCGwa0nHp-q3XgkjEFcoBqteORdiXE",
    enDriveId: "1-SER_5f6ePTJUSHUeyiU2-GkfRFFGtmJ",
  },
  {
    id: "general-science",
    sl: 8,
    titleBn: "সাধারণ বিজ্ঞান (মানবিক ও ব্যবসায়)",
    titleEn: "Science",
    code: "127",
    stream: "compulsory",
    bnDriveId: "1AYg7uY_WjVYJmoskhb0-D58iFPvgwmpJ",
    enDriveId: "1TCyuezoQIAUCGYLUzDKJIb448kg0_7cQ",
  },
  {
    id: "history",
    sl: 28,
    titleBn: "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা",
    titleEn: "History of Bangladesh and World Civilization",
    subjectId: "history",
    code: "153",
    stream: "humanities",
    bnDriveId: "1fIva2037ZxRmu3kZRgRevoWt18yBo_22",
    enDriveId: "1wBq52vcGNEYirC1UlqyxoMXgJRx9TPoa",
  },
  {
    id: "geography",
    sl: 13,
    titleBn: "ভূগোল ও পরিবেশ",
    titleEn: "Geography and Environment",
    subjectId: "geography",
    code: "110",
    stream: "humanities",
    bnDriveId: "1IBxZA_tZ8Ayhcm0s7IAOXaju0iFt2Xsc",
    enDriveId: "19IEFm5j95N_KRAKDDKSun5REhDKts-HO",
  },
  {
    id: "civics",
    sl: 17,
    titleBn: "পৌরনীতি ও নাগরিকতা",
    titleEn: "Civics and Citizenship",
    subjectId: "civics",
    code: "140",
    stream: "humanities",
    bnDriveId: "1h5OQIDlC4TuOQjbaqlTVXa7QKUhAAAla",
    enDriveId: "1xYHmmx3jC3MoFlwerj4AIskSSbnR92wP",
  },
  {
    id: "economics",
    sl: 14,
    titleBn: "অর্থনীতি",
    titleEn: "Economics",
    subjectId: "economics",
    code: "141",
    stream: "humanities",
    bnDriveId: "1pr8PKw5S_eBcmwzBMmIzmsuqfjTX0iTo",
    enDriveId: "10c4HmrEcHcAebfZRerjAU2NfkJszDlKf",
  },
  {
    id: "bgs",
    sl: 26,
    titleBn: "বাংলাদেশ ও বিশ্বপরিচয়",
    titleEn: "Bangladesh and Global Studies",
    code: "150",
    stream: "compulsory",
    bnDriveId: "1y8nVlBXO8JA7yCVka_kaf2xFQZl5alS2",
    enDriveId: "1qT-5d2cuSiMoHyfPa6wN6r0ljaFH9oih",
  },
  {
    id: "accounting",
    sl: 18,
    titleBn: "হিসাববিজ্ঞান",
    titleEn: "Accounting",
    subjectId: "accounting",
    code: "146",
    stream: "commerce",
    bnDriveId: "1rdxqp5pbj4L_YOARjByJQm4YH8WhYm-D",
    enDriveId: "1tUK9KCFk1sOcYj2eXo6uUtmTDNJQOgle",
  },
  {
    id: "finance",
    sl: 19,
    titleBn: "ফিন্যান্স ও ব্যাংকিং",
    titleEn: "Finance and Banking",
    subjectId: "finance",
    code: "152",
    stream: "commerce",
    bnDriveId: "1mTSzCxZWjbmGZQWaiwV6y0Y170pwrNDD",
    enDriveId: "1hBS2yCf8DcsVvmkTFBy6deo9iHggX-G-",
  },
  {
    id: "entrepreneurship",
    sl: 20,
    titleBn: "ব্যবসায় উদ্যোগ",
    titleEn: "Business Entrepreneurship",
    subjectId: "entrepreneurship",
    code: "143",
    stream: "commerce",
    bnDriveId: "1eR_R_nf_GGgeDvRPiSeZa35o1gOtSO-3",
    enDriveId: "1uW_mv260C02yvPaUsapyZN6WfudlneAk",
  },
  {
    id: "islam-religion",
    sl: 21,
    titleBn: "ইসলাম শিক্ষা",
    titleEn: "Islamic Studies",
    subjectId: "religion",
    code: "111",
    stream: "compulsory",
    bnDriveId: "1-2tcr1JJFEB56yOlVhqRpssKJOIaXNM6",
    enDriveId: "1JVQUQJZX1tt0OzzsVskD33dGVR82BIOs",
  },
  {
    id: "hindu-religion",
    sl: 22,
    titleBn: "হিন্দুধর্ম শিক্ষা",
    titleEn: "Hindu Religion Studies",
    code: "112",
    stream: "elective",
    bnDriveId: "1hoqjWrhNdcWEcOmzX5x9-g9Zeav85RTl",
    enDriveId: "1sewXn9WEXs7IbyXS1xwg3q4IqUlqJR_R",
  },
  {
    id: "buddhist-religion",
    sl: 23,
    titleBn: "বৌদ্ধধর্ম শিক্ষা",
    titleEn: "Buddhist Religion Studies",
    code: "113",
    stream: "elective",
    bnDriveId: "16414iujNW-t1KgfPQ-6DP_JD96jmMNFy",
    enDriveId: "1MLmMuLmZgbYHrtqEFdqVXftoT5AFODL1",
  },
  {
    id: "christian-religion",
    sl: 24,
    titleBn: "খ্রীষ্টধর্ম শিক্ষা",
    titleEn: "Christian Religion Studies",
    code: "114",
    stream: "elective",
    bnDriveId: "1wOP30jDvxRi1OlerfLcOkLLLzfUXsjhl",
    enDriveId: "1ggNoHPa4IYdFa1WjaayWk0k6Qe38xoUs",
  },
  {
    id: "agriculture",
    sl: 15,
    titleBn: "কৃষিশিক্ষা",
    titleEn: "Agriculture Studies",
    code: "134",
    stream: "elective",
    bnDriveId: "1vcbOBJYqqH9RrWM7q1FTSAWkFwhrhSwj",
    enDriveId: "1ACj_VNapZbjfhStSpuYNP60SYld2cZRj",
  },
  {
    id: "home-science",
    sl: 16,
    titleBn: "গার্হস্থ্যবিজ্ঞান",
    titleEn: "Home Science",
    code: "151",
    stream: "elective",
    bnDriveId: "1RaKjS79_GO6mP3nZ8fLTyqFa5s5fBdMm",
    enDriveId: "1gsAbMAsKErRxpP4gim9_6MWy8EerLUUJ",
  },
  {
    id: "career-education",
    sl: 25,
    titleBn: "ক্যারিয়ার শিক্ষা",
    titleEn: "Career Education",
    code: "156",
    stream: "elective",
    bnDriveId: "1EuhyBut1DVTgv-gn0AdLxMtb8RWE4veB",
    enDriveId: "1pC4sSiUfFUAl47mcP-wvg8_AL3exYz8s",
  },
  {
    id: "arts-crafts",
    sl: 27,
    titleBn: "চারু ও কারুকলা",
    titleEn: "Arts and Crafts",
    code: "148",
    stream: "elective",
    bnDriveId: "1vfgAb9Zu5LKTbv2PNN8ZzW-NU8Pdv0Ob",
    enDriveId: "1kkfoPs8oZkm1T58iYFr5HGH2AeZngHd_",
  },
  {
    id: "physical-ed",
    sl: 29,
    titleBn: "শারীরিক শিক্ষা, স্বাস্থ্যবিজ্ঞান ও খেলাধুলা",
    titleEn: "Physical Education, Health Science and Sports",
    code: "147",
    stream: "elective",
    bnDriveId: "1AjugtP-ryP2EP1dFYvZpxePwoKRx_1g_",
    enDriveId: "14sWZ1nksPOXiuinfz5chpM5TGfHbxfjf",
  },
];

export function getDrivePreviewUrl(driveId: string): string {
  return `https://drive.google.com/file/d/${driveId}/preview`;
}

export function getDriveViewUrl(driveId: string): string {
  return `https://drive.google.com/file/d/${driveId}/view`;
}

export function getDriveDownloadUrl(driveId: string): string {
  return `https://drive.google.com/uc?export=download&id=${driveId}`;
}

export function findTextbookForSubject(subjectId?: string): NCTBTextbook {
  if (subjectId) {
    const match = NCTB_2026_TEXTBOOKS.find(
      (b) => b.subjectId === subjectId || b.id === subjectId
    );
    if (match) return match;
  }
  return NCTB_2026_TEXTBOOKS[5]; // General Math default
}
