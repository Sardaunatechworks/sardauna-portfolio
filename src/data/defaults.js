/* ============================================================
   Default Portfolio 2.0 Data
   Used as fallback when Supabase credentials are not set or
   before an empty Supabase database is seeded.
   ============================================================ */

export const ROLES_ARRAY = [
    "Technology Entrepreneur",
    "Software Developer",
    "Project Leader",
    "Community Builder"
];

export const BIOGRAPHIES = {
    short: "I'm Muhammad Auwal Abubakar — a technology entrepreneur, software developer, and project leader based in Nigeria. I build digital products, lead technology initiatives, and work to make technology more accessible through community programmes and education.",

    medium: "I'm Muhammad Auwal Abubakar, a technology professional based in Dutse, Jigawa State, Nigeria. As Founder and CEO of Sardauna Tech Lab Ltd, I build digital products and business tools that solve real problems. I also serve as Project Manager and Head of Operations at Startup Jigawa, and direct projects and programmes at Techfort Community. My work spans software development, project leadership, technology education, and community building. I care about creating practical solutions and empowering people — particularly young people in underserved communities — through technology.",

    extended: "I'm Muhammad Auwal Abubakar, a technology professional, entrepreneur, and project leader based in Dutse, Jigawa State, Nigeria. I work at the intersection of software development, technology entrepreneurship, and community empowerment.\n\nAs Founder and CEO of Sardauna Tech Lab Ltd, I lead the development of digital products and business automation tools — building platforms like TraderERP, SmartSupport.tech, and MyEventPass that address real needs for traders, businesses, and event organisers.\n\nBeyond building software, I serve as Project Manager and Head of Operations at Startup Jigawa, where I coordinate technology-driven initiatives. I also direct projects and programmes at Techfort Community, leading workshops, capacity-building programmes, and technology education initiatives.\n\nI'm an active member of the developer community, contributing to Google Developer Groups (GDG) Dutse and participating in DevFest events. I teach web development at Coding Technology Digital Learning School, because I believe technology skills should be accessible to everyone.\n\nMy approach combines technical skill with an understanding of the communities I serve. I'm interested in practical solutions, honest collaboration, and meaningful impact."
};

export const DEFAULT_PERSONAL_INFO = {
    name: "Muhammad Auwal Abubakar",
    professional_title: "Technology Entrepreneur & Software Developer",
    headline: "Building practical technology platforms and leading community-driven innovation.",
    location: "Dutse, Jigawa State, Nigeria",
    email: "contact.sardaunatech@gmail.com",
    phone1: "+234 701 967 2820",
    phone2: "+234 906 027 6333",
    github: "https://github.com/Sardaunatechworks",
    linkedin: "",
    twitter: "",
    portfolio: "https://muhammad.sardaunatechlabs.com.ng",
    resume_url: "",
    profile_pic: "",
    about: "I'm a technology professional, entrepreneur, and project leader focused on building practical digital solutions and empowering people through technology. As Founder and CEO of Sardauna Tech Lab Ltd, I lead the development of modern digital platforms and business automation tools. I also serve in project management and operations leadership roles across technology education and community development initiatives.",
    medium_bio: BIOGRAPHIES.medium,
    extended_bio: BIOGRAPHIES.extended,
    roles: ROLES_ARRAY,
    availability_status: "Available for Strategic Collaborations & Speaking"
};

export const DEFAULT_EXPERIENCE = [
    {
        role: "Founder & CEO",
        company: "Sardauna Tech Lab Ltd",
        date: "2023 – Present",
        type: "Employment",
        is_current: true,
        is_published: true,
        desc: [
            "Founded and lead a technology solutions company focused on digital products and business automation tools.",
            "Lead product strategy, development planning, and deployment of web-based platforms.",
            "Manage the product lifecycle including design, development, testing, and release."
        ]
    },
    {
        role: "Project Manager & Head of Operations",
        company: "Startup Jigawa",
        date: "2025 – Present",
        type: "Employment",
        is_current: true,
        is_published: true,
        desc: [
            "Manage project operations and coordinate technology-driven initiatives.",
            "Oversee operational workflows, team coordination, and programme delivery."
        ]
    },
    {
        role: "Director of Projects and Programs",
        company: "Techfort Community",
        date: "2025 – Present",
        type: "Leadership Appointment",
        is_current: true,
        is_published: true,
        desc: [
            "Lead technology-driven initiatives focused on digital literacy and tech empowerment.",
            "Coordinate teams across frontend, backend, and UI/UX development.",
            "Manage project timelines, resource allocation, and workflow processes."
        ]
    },
    {
        role: "Project Manager – DeepTech Ready Fellows",
        company: "NorthDemy Limited",
        date: "2025 – Present",
        type: "Project-based",
        is_current: true,
        is_published: true,
        desc: [
            "Managed programme coordination for the DeepTech Ready Fellows Programme.",
            "Monitored engagement and learning progress of fellows.",
            "Acted as liaison between learners and programme coordinators."
        ]
    },
    {
        role: "Teaching Staff – Coding & Digital Technology",
        company: "Coding Technology Digital Learning School",
        date: "2026 – Present",
        type: "Employment",
        is_current: true,
        is_published: true,
        desc: [
            "Teach web development and programming fundamentals to students.",
            "Deliver practical lessons using HTML, CSS, JavaScript, PHP, and relational databases."
        ]
    }
];

export const DEFAULT_PROJECTS = [
    {
        title: "TraderERP",
        slug: "tradererp",
        tagline: "Enterprise resource planning platform for merchants",
        desc: "Enterprise resource planning platform designed for traders and small businesses to manage their inventory, customer balances, and operations digitally.",
        problem_statement: "Informal and small retailers in emerging markets face high friction managing multi-location stock, customer credit books, and invoices on fragmented paper records.",
        solution: "A clean, responsive web application combining real-time inventory balances, invoicing, and sales tracking tailored for low-bandwidth connections.",
        category: "Business Technology",
        tech: ["React", "Next.js", "TypeScript", "Supabase"],
        github: "",
        demo: "",
        img: "",
        status: "In Development",
        role: "Founder & Lead Developer",
        is_featured: true,
        is_published: true
    },
    {
        title: "SmartSupport.tech",
        slug: "smartsupport",
        tagline: "AI-powered omnichannel customer support automation",
        desc: "AI-powered omnichannel customer support automation platform designed to help modern businesses resolve client inquiries 24/7.",
        problem_statement: "Customer service bottlenecks cost small businesses leads due to delayed response times outside regular operating hours.",
        solution: "Automated conversational AI workflows integrated into webchat and messaging channels with seamless human handoff.",
        category: "AI & Automation",
        tech: ["React", "Tailwind CSS", "Supabase", "AI APIs"],
        github: "https://github.com/Sardaunatechworks/smartsupport-ai",
        demo: "",
        img: "/smartsupport.png",
        status: "In Development",
        role: "Founder & Lead Developer",
        is_featured: true,
        is_published: true
    },
    {
        title: "MyEventPass",
        slug: "myeventpass",
        tagline: "Digital event ticketing and access control",
        desc: "Digital event ticketing and management platform for event organisers and attendees across Nigeria.",
        problem_statement: "Event planners encounter counterfeit physical tickets and complex reconciliation for ticket sales.",
        solution: "QR-code driven digital ticketing with instantaneous gate validation and organizer revenue dashboards.",
        category: "Events & Community",
        tech: ["React", "TypeScript", "Supabase"],
        github: "",
        demo: "",
        img: "",
        status: "In Development",
        role: "Founder & Developer",
        is_featured: true,
        is_published: true
    },
    {
        title: "Learnyxa",
        slug: "learnyxa",
        tagline: "Accessible technology education platform",
        desc: "Online learning platform designed to make technology education and hands-on developer training accessible.",
        problem_statement: "Beginner coders in non-metropolitan hubs often lack structured, bite-sized curriculum tracks in practical development.",
        solution: "Interactive project-based learning modules with mentor review integration.",
        category: "Education Technology",
        tech: ["React", "Tailwind CSS", "Supabase"],
        github: "",
        demo: "",
        img: "",
        status: "In Development",
        role: "Founder & Developer",
        is_featured: false,
        is_published: true
    },
    {
        title: "Inventory Tracker",
        slug: "inventory-tracker",
        tagline: "Vendor and reseller inventory synchronizer",
        desc: "Vendor and reseller inventory management system with real-time synchronisation and stock alerts.",
        problem_statement: "Resellers often oversell products when vendor inventories are updated asynchronously.",
        solution: "A lightweight catalog synchronization engine notifying distributors of threshold stock level drops.",
        category: "Business Technology",
        tech: ["React", "Firebase", "Tailwind CSS"],
        github: "https://github.com/Sardaunatechworks/inventory-tracker",
        demo: "",
        img: "/inventory.png",
        status: "In Development",
        role: "Developer",
        is_featured: false,
        is_published: true
    },
    {
        title: "Sardauna Tech Hub",
        slug: "sardauna-tech-hub",
        tagline: "Curated technology resource directory",
        desc: "Multi-language platform providing curated technology learning resources and developer guides.",
        problem_statement: "Curated learning paths for Hausa and English speaking self-taught engineers are scattered across disparate forums.",
        solution: "A centralized, blazing-fast static portal categorizing documentation, roadmaps, and community links.",
        category: "Education Technology",
        tech: ["HTML5", "CSS3", "JavaScript"],
        github: "https://github.com/Sardaunatechworks/Sardaunatechub.web",
        demo: "https://sardaunatechworks.github.io/Sardaunatechub.web/",
        img: "/hub.png",
        status: "Live",
        role: "Creator",
        is_featured: false,
        is_published: true
    }
];

export const DEFAULT_SKILL_ITEMS = [
    { name: "HTML5", category: "Core Development & Web" },
    { name: "CSS3", category: "Core Development & Web" },
    { name: "JavaScript (ES6+)", category: "Core Development & Web" },
    { name: "TypeScript", category: "Core Development & Web" },
    { name: "React", category: "Core Development & Web" },
    { name: "Tailwind CSS", category: "Core Development & Web" },
    { name: "Next.js", category: "Core Development & Web" },
    { name: "Supabase", category: "Cloud, Database & Backend" },
    { name: "PostgreSQL", category: "Cloud, Database & Backend" },
    { name: "Firebase", category: "Cloud, Database & Backend" },
    { name: "REST APIs", category: "Cloud, Database & Backend" },
    { name: "Node.js", category: "Cloud, Database & Backend" },
    { name: "Vercel Deployment", category: "Cloud, Database & Backend" },
    { name: "Agile / Scrum", category: "Architecture & Project Leadership" },
    { name: "Product Lifecycle", category: "Architecture & Project Leadership" },
    { name: "UI/UX Design", category: "Architecture & Project Leadership" },
    { name: "Project Management", category: "Architecture & Project Leadership" },
    { name: "Team Mentorship", category: "Architecture & Project Leadership" },
    { name: "Git & GitHub", category: "Developer Tooling & Workflows" },
    { name: "Figma", category: "Developer Tooling & Workflows" },
    { name: "Linux Environment", category: "Developer Tooling & Workflows" }
];

export const DEFAULT_SKILLS = DEFAULT_SKILL_ITEMS.map(item => item.name);

export const DEFAULT_CERTIFICATIONS = [
    {
        title: "Microsoft AI Developers Program",
        issuer: "Digital Skills Nigeria",
        date: "2025",
        credential_url: ""
    },
    {
        title: "Google Cloud Innovator Program",
        issuer: "Google Developer Groups",
        date: "2025",
        credential_url: ""
    },
    {
        title: "UI/UX Design Bootcamp Certificate",
        issuer: "Northern Creative Designers",
        date: "2025",
        credential_url: ""
    },
    {
        title: "UI/UX Design",
        issuer: "TrybeX Bootcamp",
        date: "2024",
        credential_url: ""
    },
    {
        title: "Introduction to Cybersecurity & Digital Forensics",
        issuer: "Bread of Hope",
        date: "2025",
        credential_url: ""
    },
    {
        title: "Build with AI 2025",
        issuer: "Google Developers Group",
        date: "2025",
        credential_url: ""
    }
];

export const DEFAULT_COMMUNITY = [
    {
        title: "Techfort Community",
        role: "Director of Projects and Programs",
        period: "2025 – Present",
        category: "Ecosystem Leadership",
        description: "Directing technology-driven initiatives focused on digital literacy, tech empowerment, and youth development across northern Nigeria. Coordinating cross-functional teams in frontend, backend, and UI/UX design.",
        highlights: [
            "Spearheaded regional workshops and technical skills bootcamps",
            "Built structured mentorship pipelines for aspiring developers",
            "Coordinated curriculum delivery and project review sessions"
        ],
        external_url: ""
    },
    {
        title: "Google Developer Groups (GDG) Dutse",
        role: "Active Member & Contributor",
        period: "2024 – Present",
        category: "Developer Community",
        description: "Participating actively in GDG Dutse developer activities, technical knowledge exchanges, and community meetups to foster collaborative learning in the state.",
        highlights: [
            "Contributed to tech talks on modern web development practices",
            "Supported local developer ecosystem onboarding",
            "Promoted open-source contribution and developer tooling"
        ],
        external_url: ""
    },
    {
        title: "DevFest",
        role: "Volunteer & Community Supporter",
        period: "2024 – Present",
        category: "Conference Volunteering",
        description: "Volunteering during annual DevFest gatherings to facilitate attendee experience, session logistics, and developer networking.",
        highlights: [
            "Assisted in technical track logistics and coordination",
            "Engaged with developers and speakers from across the country",
            "Advocated for inclusive tech participation"
        ],
        external_url: ""
    },
    {
        title: "Coding Technology Digital Learning School",
        role: "Teaching Staff — Web & Digital Systems",
        period: "2026 – Present",
        category: "Technical Instruction",
        description: "Teaching core programming languages, web fundamentals, and software creation to students eager to build technical careers.",
        highlights: [
            "Hands-on instruction in HTML5, CSS3, JavaScript, and relational databases",
            "Guiding students through real-world portfolio project creation",
            "Fostering algorithmic problem-solving habits"
        ],
        external_url: ""
    }
];

export const DEFAULT_ARTICLES = [
    {
        title: "Architecting Software for Local Realities: Lessons from Building TraderERP",
        slug: "architecting-software-local-realities",
        date: "October 2026",
        readTime: "5 min read",
        category: "Product & Architecture",
        excerpt: "How designing business management tools for traders and small retailers requires fundamentally rethinking connectivity resilience, mobile-first data tables, and minimal cognitive load.",
        body: "When building business management platforms in non-metropolitan hubs and emerging commercial clusters across Nigeria, software architects must challenge standard Silicon Valley assumptions.\n\nConnectivity is variable, screen real estate on mobile devices is constrained, and merchants prioritize rapid balance reconciliation over complex analytical dashboards. In building TraderERP, we stripped out unnecessary abstraction layers to focus on transactional speed, local data caching, and straightforward exportable summaries.\n\nBy designing for the merchant's physical environment, digital adoption becomes seamless rather than intimidating.",
        topics: ["Enterprise Systems", "UX Architecture", "Emerging Markets"]
    },
    {
        title: "The Missing Link in Regional Tech Ecosystems: Sustained Mentorship",
        slug: "missing-link-regional-tech-ecosystems",
        date: "September 2026",
        readTime: "4 min read",
        category: "Community & Education",
        excerpt: "One-off bootcamps generate excitement, but durable technical careers require ongoing apprenticeships and practical project critiques. Insights from our work at Techfort and coding academies.",
        body: "Thousands of eager young students graduate from weekend hackathons and one-week digital literacy workshops with enthusiastic aspirations, yet find themselves stranded when attempting to build production software.\n\nThe missing ingredient in regional tech ecosystems is not raw ambition; it is structured, sustained apprenticeship. Through our programmatic initiatives at Techfort Community and instructional sessions at Coding Technology Digital Learning School, we pair foundational theory with rigorous project code reviews.\n\nTrue mastery is formed during the long middle miles of debugging and refactoring.",
        topics: ["Education", "Youth Empowerment", "Tech Community"]
    },
    {
        title: "Pragmatic Full-Stack Architecture: Why Simplicity Wins Over Hype",
        slug: "pragmatic-fullstack-architecture",
        date: "August 2026",
        readTime: "6 min read",
        category: "Engineering",
        excerpt: "A deep look into why combining standard relational Postgres, modular component boundaries, and lean static frontends offers far higher developer velocity and lower server maintenance.",
        body: "Modern full-stack development often tempts teams into sprawling microservice meshes and separate custom API servers long before their domain complexity warrants them.\n\nBy pairing PostgreSQL and Row-Level Security on Supabase directly with a modular React frontend, you eliminate SSL drift across custom subdomains, collapse CORS friction, and enforce data access rules right inside the database engine where they cannot be bypassed.\n\nSimplicity is not a compromise — it is an operational multiplier.",
        topics: ["Web Engineering", "PostgreSQL", "Supabase"]
    }
];
