-- =============================================================================
-- Muhammad Auwal Abubakar Portfolio 2.0 — Baseline Seed Data for Supabase
-- Run after 20261207000000_portfolio_v2_schema.sql
-- =============================================================================

TRUNCATE TABLE
    public.personal_info,
    public.experience,
    public.projects,
    public.skills,
    public.certifications,
    public.community_activities,
    public.articles
RESTART IDENTITY CASCADE;

-- 1. Personal Information
INSERT INTO public.personal_info (
    name,
    professional_title,
    headline,
    location,
    email,
    phone1,
    phone2,
    github,
    portfolio,
    profile_pic,
    about,
    medium_bio,
    extended_bio,
    roles,
    availability_status
) VALUES (
    'Muhammad Auwal Abubakar',
    'Technology Entrepreneur & Software Developer',
    'Building practical technology platforms and leading community-driven innovation.',
    'Dutse, Jigawa State, Nigeria',
    'contact.sardaunatech@gmail.com',
    '+234 701 967 2820',
    '+234 906 027 6333',
    'https://github.com/Sardaunatechworks',
    'https://muhammad.sardaunatechlabs.com.ng',
    '',
    'I''m a technology professional, entrepreneur, and project leader focused on building practical digital solutions and empowering people through technology. As Founder and CEO of Sardauna Tech Lab Ltd, I lead the development of modern digital platforms and business automation tools. I also serve in project management and operations leadership roles across technology education and community development initiatives.',
    'I''m Muhammad Auwal Abubakar, a technology professional based in Dutse, Jigawa State, Nigeria. As Founder and CEO of Sardauna Tech Lab Ltd, I build digital products and business tools that solve real problems. I also serve as Project Manager and Head of Operations at Startup Jigawa, and direct projects and programmes at Techfort Community. My work spans software development, project leadership, technology education, and community building. I care about creating practical solutions and empowering people — particularly young people in underserved communities — through technology.',
    'I''m Muhammad Auwal Abubakar, a technology professional, entrepreneur, and project leader based in Dutse, Jigawa State, Nigeria. I work at the intersection of software development, technology entrepreneurship, and community empowerment.

As Founder and CEO of Sardauna Tech Lab Ltd, I lead the development of digital products and business automation tools — building platforms like TraderERP, SmartSupport.tech, and MyEventPass that address real needs for traders, businesses, and event organisers.

Beyond building software, I serve as Project Manager and Head of Operations at Startup Jigawa, where I coordinate technology-driven initiatives. I also direct projects and programmes at Techfort Community, leading workshops, capacity-building programmes, and technology education initiatives.

I''m an active member of the developer community, contributing to Google Developer Groups (GDG) Dutse and participating in DevFest events. I teach web development at Coding Technology Digital Learning School, because I believe technology skills should be accessible to everyone.',
    ARRAY['Technology Entrepreneur', 'Software Developer', 'Project Leader', 'Community Builder'],
    'Available for Strategic Collaborations & Speaking'
);

-- 2. Professional Experience
INSERT INTO public.experience (role, company, engagement_type, date, desc_points, is_current, is_published, sort_order)
VALUES
(
    'Founder & CEO',
    'Sardauna Tech Lab Ltd',
    'Employment',
    '2023 – Present',
    ARRAY[
        'Founded and lead a technology solutions company focused on digital products and business automation tools.',
        'Lead product strategy, development planning, and deployment of web-based platforms.',
        'Manage the product lifecycle including design, development, testing, and release.'
    ],
    true, true, 0
),
(
    'Project Manager & Head of Operations',
    'Startup Jigawa',
    'Employment',
    '2025 – Present',
    ARRAY[
        'Manage project operations and coordinate technology-driven initiatives.',
        'Oversee operational workflows, team coordination, and programme delivery.'
    ],
    true, true, 1
),
(
    'Director of Projects and Programs',
    'Techfort Community',
    'Leadership Appointment',
    '2025 – Present',
    ARRAY[
        'Lead technology-driven initiatives focused on digital literacy and tech empowerment.',
        'Coordinate teams across frontend, backend, and UI/UX development.',
        'Manage project timelines, resource allocation, and workflow processes.'
    ],
    true, true, 2
),
(
    'Project Manager – DeepTech Ready Fellows',
    'NorthDemy Limited',
    'Project-based',
    '2025 – Present',
    ARRAY[
        'Managed programme coordination for the DeepTech Ready Fellows Programme.',
        'Monitored engagement and learning progress of fellows.',
        'Acted as liaison between learners and programme coordinators.'
    ],
    true, true, 3
),
(
    'Teaching Staff – Coding & Digital Technology',
    'Coding Technology Digital Learning School',
    'Employment',
    '2026 – Present',
    ARRAY[
        'Teach web development and programming fundamentals to students.',
        'Deliver practical lessons using HTML, CSS, JavaScript, PHP, and relational databases.'
    ],
    true, true, 4
);

-- 3. Projects & Case Studies
INSERT INTO public.projects (
    title, slug, tagline, category, role, status,
    desc_text, problem_statement, solution,
    tech, github, demo, img, is_featured, is_published, sort_order
) VALUES
(
    'TraderERP',
    'tradererp',
    'Enterprise resource planning platform for merchants',
    'Business Technology',
    'Founder & Lead Developer',
    'In Development',
    'Enterprise resource planning platform designed for traders and small businesses to manage their inventory, customer balances, and operations digitally.',
    'Informal and small retailers in emerging markets face high friction managing multi-location stock, customer credit books, and invoices on fragmented paper records.',
    'A clean, responsive web application combining real-time inventory balances, invoicing, and sales tracking tailored for low-bandwidth connections.',
    ARRAY['React', 'Next.js', 'TypeScript', 'Supabase'],
    '',
    '',
    '',
    true, true, 0
),
(
    'SmartSupport.tech',
    'smartsupport',
    'AI-powered omnichannel customer support automation',
    'AI & Automation',
    'Founder & Lead Developer',
    'In Development',
    'AI-powered omnichannel customer support automation platform designed to help modern businesses resolve client inquiries 24/7.',
    'Customer service bottlenecks cost small businesses leads due to delayed response times outside regular operating hours.',
    'Automated conversational AI workflows integrated into webchat and messaging channels with seamless human handoff.',
    ARRAY['React', 'Tailwind CSS', 'Supabase', 'AI APIs'],
    'https://github.com/Sardaunatechworks/smartsupport-ai',
    '',
    '/smartsupport.png',
    true, true, 1
),
(
    'MyEventPass',
    'myeventpass',
    'Digital event ticketing and access control',
    'Events & Community',
    'Founder & Developer',
    'In Development',
    'Digital event ticketing and management platform for event organisers and attendees across Nigeria.',
    'Event planners encounter counterfeit physical tickets and complex reconciliation for ticket sales.',
    'QR-code driven digital ticketing with instantaneous gate validation and organizer revenue dashboards.',
    ARRAY['React', 'TypeScript', 'Supabase'],
    '',
    '',
    '',
    true, true, 2
),
(
    'Learnyxa',
    'learnyxa',
    'Accessible technology education platform',
    'Education Technology',
    'Founder & Developer',
    'In Development',
    'Online learning platform designed to make technology education and hands-on developer training accessible.',
    'Beginner coders in non-metropolitan hubs often lack structured, bite-sized curriculum tracks in practical development.',
    'Interactive project-based learning modules with mentor review integration.',
    ARRAY['React', 'Tailwind CSS', 'Supabase'],
    '',
    '',
    '',
    false, true, 3
),
(
    'Inventory Tracker',
    'inventory-tracker',
    'Vendor and reseller inventory synchronizer',
    'Business Technology',
    'Developer',
    'In Development',
    'Vendor and reseller inventory management system with real-time synchronisation and stock alerts.',
    'Resellers often oversell products when vendor inventories are updated asynchronously.',
    'A lightweight catalog synchronization engine notifying distributors of threshold stock level drops.',
    ARRAY['React', 'Firebase', 'Tailwind CSS'],
    'https://github.com/Sardaunatechworks/inventory-tracker',
    '',
    '/inventory.png',
    false, true, 4
),
(
    'Sardauna Tech Hub',
    'sardauna-tech-hub',
    'Curated technology resource directory',
    'Education Technology',
    'Creator',
    'Live',
    'Multi-language platform providing curated technology learning resources and developer guides.',
    'Curated learning paths for Hausa and English speaking self-taught engineers are scattered across disparate forums.',
    'A centralized, blazing-fast static portal categorizing documentation, roadmaps, and community links.',
    ARRAY['HTML5', 'CSS3', 'JavaScript'],
    'https://github.com/Sardaunatechworks/Sardaunatechub.web',
    'https://sardaunatechworks.github.io/Sardaunatechub.web/',
    '/hub.png',
    false, true, 5
);

-- 4. Categorized Technical & Leadership Skills
INSERT INTO public.skills (name, category, is_published, sort_order)
VALUES
('HTML5', 'Core Development & Web', true, 0),
('CSS3', 'Core Development & Web', true, 1),
('JavaScript (ES6+)', 'Core Development & Web', true, 2),
('TypeScript', 'Core Development & Web', true, 3),
('React', 'Core Development & Web', true, 4),
('Tailwind CSS', 'Core Development & Web', true, 5),
('Next.js', 'Core Development & Web', true, 6),
('Supabase', 'Cloud, Database & Backend', true, 7),
('PostgreSQL', 'Cloud, Database & Backend', true, 8),
('Firebase', 'Cloud, Database & Backend', true, 9),
('REST APIs', 'Cloud, Database & Backend', true, 10),
('Node.js', 'Cloud, Database & Backend', true, 11),
('Vercel Deployment', 'Cloud, Database & Backend', true, 12),
('Agile / Scrum', 'Architecture & Project Leadership', true, 13),
('Product Lifecycle', 'Architecture & Project Leadership', true, 14),
('UI/UX Design', 'Architecture & Project Leadership', true, 15),
('Project Management', 'Architecture & Project Leadership', true, 16),
('Team Mentorship', 'Architecture & Project Leadership', true, 17),
('Git & GitHub', 'Developer Tooling & Workflows', true, 18),
('Figma', 'Developer Tooling & Workflows', true, 19),
('Linux Environment', 'Developer Tooling & Workflows', true, 20);

-- 5. Certifications
INSERT INTO public.certifications (title, issuer, date, is_published, sort_order)
VALUES
('Microsoft AI Developers Program', 'Digital Skills Nigeria', '2025', true, 0),
('Google Cloud Innovator Program', 'Google Developer Groups', '2025', true, 1),
('UI/UX Design Bootcamp Certificate', 'Northern Creative Designers', '2025', true, 2),
('UI/UX Design', 'TrybeX Bootcamp', '2024', true, 3),
('Introduction to Cybersecurity & Digital Forensics', 'Bread of Hope', '2025', true, 4),
('Build with AI 2025', 'Google Developers Group', '2025', true, 5);

-- 6. Community Activities
INSERT INTO public.community_activities (
    title, role, category, period, description, highlights, is_published, sort_order
) VALUES
(
    'Techfort Community',
    'Director of Projects and Programs',
    'Ecosystem Leadership',
    '2025 – Present',
    'Directing technology-driven initiatives focused on digital literacy, tech empowerment, and youth development across northern Nigeria. Coordinating cross-functional teams in frontend, backend, and UI/UX design.',
    ARRAY[
        'Spearheaded regional workshops and technical skills bootcamps',
        'Built structured mentorship pipelines for aspiring developers',
        'Coordinated curriculum delivery and project review sessions'
    ],
    true, 0
),
(
    'Google Developer Groups (GDG) Dutse',
    'Active Member & Contributor',
    'Developer Community',
    '2024 – Present',
    'Participating actively in GDG Dutse developer activities, technical knowledge exchanges, and community meetups to foster collaborative learning in the state.',
    ARRAY[
        'Contributed to tech talks on modern web development practices',
        'Supported local developer ecosystem onboarding',
        'Promoted open-source contribution and developer tooling'
    ],
    true, 1
),
(
    'DevFest',
    'Volunteer & Community Supporter',
    'Conference Volunteering',
    '2024 – Present',
    'Volunteering during annual DevFest gatherings to facilitate attendee experience, session logistics, and developer networking.',
    ARRAY[
        'Assisted in technical track logistics and coordination',
        'Engaged with developers and speakers from across the country',
        'Advocated for inclusive tech participation'
    ],
    true, 2
),
(
    'Coding Technology Digital Learning School',
    'Teaching Staff — Web & Digital Systems',
    'Technical Instruction',
    '2026 – Present',
    'Teaching core programming languages, web fundamentals, and software creation to students eager to build technical careers.',
    ARRAY[
        'Hands-on instruction in HTML5, CSS3, JavaScript, and relational databases',
        'Guiding students through real-world portfolio project creation',
        'Fostering algorithmic problem-solving habits'
    ],
    true, 3
);

-- 7. Insights / Editorial Articles
INSERT INTO public.articles (
    title, slug, category, excerpt, body, read_time, published_date, topics, is_published, sort_order
) VALUES
(
    'Architecting Software for Local Realities: Lessons from Building TraderERP',
    'architecting-software-local-realities',
    'Product & Architecture',
    'How designing business management tools for traders and small retailers requires fundamentally rethinking connectivity resilience, mobile-first data tables, and minimal cognitive load.',
    'When building business management platforms in non-metropolitan hubs and emerging commercial clusters across Nigeria, software architects must challenge standard Silicon Valley assumptions.

Connectivity is variable, screen real estate on mobile devices is constrained, and merchants prioritize rapid balance reconciliation over complex analytical dashboards. In building TraderERP, we stripped out unnecessary abstraction layers to focus on transactional speed, local data caching, and straightforward exportable summaries.

By designing for the merchant''s physical environment, digital adoption becomes seamless rather than intimidating.',
    '5 min read',
    'October 2026',
    ARRAY['Enterprise Systems', 'UX Architecture', 'Emerging Markets'],
    true, 0
),
(
    'The Missing Link in Regional Tech Ecosystems: Sustained Mentorship',
    'missing-link-regional-tech-ecosystems',
    'Community & Education',
    'One-off bootcamps generate excitement, but durable technical careers require ongoing apprenticeships and practical project critiques. Insights from our work at Techfort and coding academies.',
    'Thousands of eager young students graduate from weekend hackathons and one-week digital literacy workshops with enthusiastic aspirations, yet find themselves stranded when attempting to build production software.

The missing ingredient in regional tech ecosystems is not raw ambition; it is structured, sustained apprenticeship. Through our programmatic initiatives at Techfort Community and instructional sessions at Coding Technology Digital Learning School, we pair foundational theory with rigorous project code reviews.

True mastery is formed during the long middle miles of debugging and refactoring.',
    '4 min read',
    'September 2026',
    ARRAY['Education', 'Youth Empowerment', 'Tech Community'],
    true, 1
),
(
    'Pragmatic Full-Stack Architecture: Why Simplicity Wins Over Hype',
    'pragmatic-fullstack-architecture',
    'Engineering',
    'A deep look into why combining standard relational Postgres, modular component boundaries, and lean static frontends offers far higher developer velocity and lower server maintenance.',
    'Modern full-stack development often tempts teams into sprawling microservice meshes and separate custom API servers long before their domain complexity warrants them.

By pairing PostgreSQL and Row-Level Security on Supabase directly with a modular React frontend, you eliminate SSL drift across custom subdomains, collapse CORS friction, and enforce data access rules right inside the database engine where they cannot be bypassed.

Simplicity is not a compromise — it is an operational multiplier.',
    '6 min read',
    'August 2026',
    ARRAY['Web Engineering', 'PostgreSQL', 'Supabase'],
    true, 2
);

-- 8. Site Settings
INSERT INTO public.site_settings (key, value, is_public)
VALUES
('site_title', 'Muhammad Auwal Abubakar | Technology Entrepreneur & Software Developer', true),
('contact_email', 'contact.sardaunatech@gmail.com', true),
('contact_phone', '+234 701 967 2820', true)
ON CONFLICT (key) DO UPDATE SET
    value = EXCLUDED.value,
    is_public = EXCLUDED.is_public;
