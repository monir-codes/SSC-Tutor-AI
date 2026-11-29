import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
  type?: string;
  name?: string;
  href?: string;
  keywords?: string;
  image?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, any> | Record<string, any>[];
}

export function SEO({ 
  title, 
  description, 
  type = "website", 
  name = "SSC Tutor AI", 
  href = "",
  keywords,
  image = "https://ssctutorai.vercel.app/og-image.png",
  noIndex = false,
  jsonLd
}: SEOProps) {
  const url = `https://ssctutorai.vercel.app${href}`;
  
  const highIntentKeywords = [
    "SSC Tutor AI",
    "এসএসসি ২০২৬",
    "এসএসসি ২০২৭",
    "এসএসসি পরীক্ষা ২০২৬",
    "এসএসসি টেস্ট পেপার ২০২৬",
    "এসএসসি সাজেশন ২০২৬",
    "এসএসসি সুপার সাজেশন ২০২৬",
    "এসএসসি ডিজিটাল গাইড বই",
    "পাঞ্জেরী গাইড ডিজিটাল",
    "লেকচার গাইড এসএসসি",
    "অনলাইন শিক্ষা বাংলাদেশ",
    "মাধ্যমিক শিক্ষা পোর্টাল",
    "বিগত ৭ বছরের বোর্ড প্রশ্ন",
    "এসএসসি প্রশ্ন ব্যাংক",
    "এসএসসি গণিত টেস্ট পেপার",
    "এসএসসি পদার্থবিজ্ঞান সৃজনশীল সমাধান",
    "এসএসসি রসায়ন বহুনির্বাচনি",
    "ঢাকা বোর্ড এসএসসি প্রশ্ন",
    "চট্টগ্রাম বোর্ড এসএসসি প্রশ্ন",
    "রাজশাহী বোর্ড টেস্ট পেপার",
    "সিলেট বোর্ড এসএসসি",
    "কুমিল্লা বোর্ড এসএসসি",
    "দিনাজপুর বোর্ড এসএসসি",
    "যশোর বোর্ড এসএসসি",
    "ময়মনসিংহ বোর্ড এসএসসি",
    "বরিশাল বোর্ড এসএসসি",
    "মাদ্রাসা বোর্ড দাখিল",
    "NCTB SSC Suggestion 2026",
    "NCTB SSC Guide Book PDF",
    "নবম-দশম শ্রেণির মূল বই ২০২৬ PDF",
    "NCTB Class 9 10 Textbooks 2026 PDF",
    "এসএসসি মূল বোর্ড বই ডাউনলোড",
    "SSC Test Paper PDF download",
    "SSC 2026 2027 Suggestion PDF",
    "SSC Board Question Solution",
    "SSC Model Test Free",
    "SSC Chapter Mastery Exam",
    "SSC AI Tutor Bangladesh",
    "Bangladesh Education Platform",
    "Online Education Bangladesh",
    "Class 9 10 Study Guide",
    "10 Minute School Free Alternative",
    "Shikho Free Alternative",
    "SSC Physics Notes Bangla",
    "SSC Math Solution PDF",
    "SSC Creative Question Suggestion",
    "মাধ্যমিক শিক্ষা বোর্ড টেস্ট পেপার",
    "SSC Exam Routine 2026"
  ].join(", ");

  // Default Structured Schema for Bangladesh Educational Organization & Website Searchbox
  const baseSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "name": "SSC Tutor AI",
      "alternateName": ["মাধ্যমিক শিক্ষা এআই টিউটর", "Bangladesh SSC Digital Academy"],
      "url": "https://ssctutorai.vercel.app",
      "logo": "https://ssctutorai.vercel.app/favicon.svg",
      "image": "https://ssctutorai.vercel.app/og-image.png",
      "description": "বাংলাদেশের ১০টি শিক্ষা বোর্ডের অধ্যায়ভিত্তিক ডিজিটাল গাইড বই, বিগত বছরের বোর্ড টেস্ট পেপার ও সৃজনশীল-বহুনির্বাচনি প্রশ্নব্যাংক, মাস্টারি পরীক্ষা এবং ২৪/৭ ফ্রি এআই শিক্ষক।",
      "inLanguage": ["bn", "en"],
      "sameAs": [
        "https://github.com/monir-codes/SSC-Tutor-AI"
      ],
      "areaServed": {
        "@type": "Country",
        "name": "Bangladesh"
      },
      "educationalCredentialAwarded": "SSC (Secondary School Certificate)",
      "audience": {
        "@type": "EducationalAudience",
        "educationalRole": "student",
        "audienceType": "SSC Candidates, Grade 9 and 10 Students in Bangladesh"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "SSC Tutor AI",
      "url": "https://ssctutorai.vercel.app",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://ssctutorai.vercel.app/subjects?search={search_term_string}"
        },
        "query-input": "required name=search_term_string"
      }
    }
  ];

  // Combine schemas
  let structuredData: any[] = [...baseSchemas];
  if (jsonLd) {
    if (Array.isArray(jsonLd)) {
      structuredData = [...structuredData, ...jsonLd];
    } else {
      structuredData.push(jsonLd);
    }
  }
  
  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords ? `${keywords}, ${highIntentKeywords}` : highIntentKeywords} />
      
      {/* Geo Location tags for Bangladesh Rankings */}
      <meta name="geo.region" content="BD" />
      <meta name="geo.placename" content="Dhaka, Bangladesh" />
      <meta name="geo.position" content="23.8103;90.4125" />
      <meta name="ICBM" content="23.8103, 90.4125" />

      {/* Language & Direction */}
      <meta httpEquiv="content-language" content="bn, en" />

      {/* OpenGraph tags */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={name} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="SSC Tutor AI — Bangladesh SSC Digital Guide, Test Papers & AI Tutor" />
      <meta property="og:locale" content="bn_BD" />
      <meta property="og:locale:alternate" content="en_US" />
      
      {/* Twitter tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:creator" content="@SSCTutorAI" />
      <meta name="twitter:site" content="@SSCTutorAI" />

      {/* Robots meta */}
      <meta name="robots" content={noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"} />
      <meta name="googlebot" content={noIndex ? "noindex, nofollow" : "index, follow"} />
      
      {/* Canonical URL */}
      <link rel="canonical" href={url} />

      {/* JSON-LD Structured Data */}
      {structuredData.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
