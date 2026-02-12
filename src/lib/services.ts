export type Faq = {
  question: string;
  answer: string;
};

export type ServicePackage = {
  id: string;
  name: string;
  price: number;
  deposit: number;
  bestFor: string;
  description: string;
  features: string[];
  faqs: Faq[];
};

export const packages: ServicePackage[] = [
  {
    id: "strikestart",
    name: "StrikeStart™",
    price: 35000,
    deposit: 17500,
    bestFor: "Status triage + action plan",
    description: "For individuals needing an urgent assessment of their immigration status and a clear, actionable plan.",
    features: [
      "Full Case Review & Analysis",
      "Risk & Options Assessment Report",
      "Step-by-Step Action Plan",
      "Secure Document Checklist",
      "Priority Support (Email/WhatsApp)",
    ],
    faqs: [
      {
        question: "How long does the assessment take?",
        answer: "The StrikeStart™ assessment and action plan are typically delivered within 2-3 business days of receiving all required information."
      },
      {
        question: "Is this a legal service?",
        answer: "We provide professional immigration support and case packaging. We are not a law firm and do not provide legal advice. We can, however, work with your legal counsel."
      },
      {
        question: "What if I need more than a plan?",
        answer: "StrikeStart™ is the first step. The cost of this package can be credited towards our more comprehensive services like StrikeExtend™ or StrikeResolve™ if you upgrade within 30 days."
      },
      {
        question: "Is the deposit refundable?",
        answer: "Deposits are non-refundable once work begins. If you cancel before any work has commenced, your deposit will be refunded minus any transaction processing fees."
      },
      {
        question: "What documents do I need to start?",
        answer: "We will provide a secure link to upload your passport, current visa/permit, and any relevant correspondence from immigration authorities."
      }
    ]
  },
  {
    id: "strikeextend",
    name: "StrikeExtend™",
    price: 55000,
    deposit: 27500,
    bestFor: "Extension filing support",
    description: "Comprehensive support for preparing and filing your visa or permit extension application.",
    features: [
      "Includes all StrikeStart™ features",
      "Application Form Preparation & Review",
      "Supporting Document Compilation & Vetting",
      "Submission-Ready Package",
      "Guidance on Government Fee Payments",
    ],
    faqs: [
      {
        question: "Does this fee include government application fees?",
        answer: "No. The StrikeExtend™ fee is for our professional services only. All government, visa, or third-party fees are separate and payable by you directly."
      },
      {
        question: "Do you guarantee my extension will be approved?",
        answer: "No one can guarantee an immigration outcome. We guarantee that your application package will be prepared professionally and accurately based on the information you provide. The final decision rests with the immigration authorities."
      },
      {
        question: "How long does the process take?",
        answer: "We typically prepare the submission-ready package within 5-7 business days. Government processing times vary and are beyond our control."
      },
      {
        question: "What if my situation is complicated?",
        answer: "This package is for standard extensions. If you have overstayed or have other complications, StrikeResolve™ is the more appropriate service."
      },
      {
        question: "What kind of support is included?",
        answer: "You will have a dedicated case coordinator available via email and WhatsApp to answer questions and guide you through the process until your application is filed."
      }
    ]
  },
  {
    id: "strikeresolve",
    name: "StrikeResolve™",
    price: 85000,
    deposit: 42500,
    bestFor: "Overstay regularization case pack",
    description: "For complex cases, including overstays, to regularize your status and mitigate penalties.",
    features: [
      "Includes all StrikeExtend™ features",
      "Penalty & Waiver Assessment",
      "Special Pass Application Support (if applicable)",
      "Liaison with Immigration Officials (where permissible)",
      "Comprehensive Regularization Strategy",
    ],
    faqs: [
      {
        question: "Is it possible to fix an overstay?",
        answer: "In many cases, yes. It requires a careful and strategic approach. This service is designed to build the strongest possible case for regularization. Outcomes are not guaranteed."
      },
      {
        question: "What are the risks of an overstay?",
        answer: "Risks include fines, detention, deportation, and bans on re-entry. It is critical to address the situation proactively, which is what this service helps you do."
      },
      {
        question: "Will I have to leave the country?",
        answer: "This depends on the specifics of your case and immigration regulations. Our goal is to find the best path to regularize your status from within Kenya, if possible."
      },
      {
        question: "Is this better than just paying the penalty at the airport?",
        answer: "Attempting to resolve an overstay upon departure can be risky and may lead to more severe consequences. Our proactive approach is designed to manage the situation with more control and predictability."
      },
      {
        question: "How much are the government penalties?",
        answer: "Penalties are determined by immigration authorities and are not included in our service fee. We will advise you on the likely costs as part of our assessment."
      }
    ]
  },
  {
    id: "strikecommander",
    name: "StrikeCommander™",
    price: 150000,
    deposit: 75000,
    bestFor: "Concierge case management",
    description: "Our highest level of service for complex, sensitive, or urgent cases requiring end-to-end management.",
    features: [
      "Includes all StrikeResolve™ features",
      "Dedicated Senior Case Commander",
      "24/7 Priority Hotline",
      "Accompanied Visits (where required/permissible)",
      "End-to-End Concierge Service",
    ],
    faqs: [
      {
        question: "Who is this service for?",
        answer: "StrikeCommander™ is for executives, high-net-worth individuals, or anyone with a complex, time-sensitive case that requires the highest level of personal attention and service."
      },
      {
        question: "What does 'concierge service' include?",
        answer: "It means we handle everything possible on your behalf, from form-filling and document chasing to scheduling appointments and providing accompanied support, minimizing the burden on you."
      },
      {
        question: "Is a positive outcome guaranteed with this service?",
        answer: "While this is our most intensive service, we cannot guarantee immigration outcomes. The final decision always rests with the relevant government authorities. We guarantee our highest level of professional effort and expertise."
      },
      {
        question: "What is the 24/7 hotline for?",
        answer: "For urgent matters related to your case. You will have a direct line to your Senior Case Commander for emergencies or critical questions outside of business hours."
      },
      {
        question: "How is this different from StrikeResolve™?",
        answer: "StrikeCommander™ provides a much higher degree of personal involvement from our most senior staff, proactive management, and concierge-level support that goes far beyond standard case preparation."
      }
    ]
  }
];

export const homeFaqs: Faq[] = [
    {
      question: "Is VisaStrike a law firm?",
      answer: "No. We are a professional immigration support firm. We specialize in preparing and managing immigration paperwork efficiently. We are not lawyers and do not provide legal advice, but we can work seamlessly with your legal counsel."
    },
    {
      question: "Are your services guaranteed?",
      answer: "We guarantee the highest standard of professional service and that your case will be prepared accurately and promptly. However, all immigration decisions are made by government authorities, and we cannot guarantee any specific outcome or processing time."
    },
    {
      question: "Why do I have to pay a deposit?",
      answer: "The 50% deposit allows us to dedicate resources and commence work on your case immediately. It is a commitment from both sides and is non-refundable once work begins, as our time and expertise are engaged from that point."
    },
    {
      question: "What happens after I pay the deposit?",
      answer: "You will immediately receive an order confirmation and a secure link to our Intake Portal. There, you can provide detailed information and upload the necessary documents for us to begin our work. Your assigned case coordinator will then be in touch within one business day."
    },
    {
      question: "How secure is my information?",
      answer: "We use industry-standard security protocols, including encrypted data transmission and storage, to protect your personal and sensitive information. Your privacy and data security are paramount."
    },
];

export const homeTrustBadges = [
    { text: "100% Confidential" },
    { text: "Secure Payments" },
    { text: "Expert Case Prep" },
    { text: "Kenyan Immigration Specialists" },
];
