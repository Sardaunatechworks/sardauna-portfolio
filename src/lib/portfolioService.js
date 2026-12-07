import { supabase, isSupabaseConfigured, STORAGE_BUCKET, slugify } from './supabase';
import {
    DEFAULT_PERSONAL_INFO,
    DEFAULT_EXPERIENCE,
    DEFAULT_PROJECTS,
    DEFAULT_SKILL_ITEMS,
    DEFAULT_CERTIFICATIONS,
    DEFAULT_COMMUNITY,
    DEFAULT_ARTICLES,
    ROLES_ARRAY
} from '../data/defaults';

/* ── Row Normalizers ─────────────────────────────────────────── */

export function normalizePersonalInfo(row) {
    if (!row) return { ...DEFAULT_PERSONAL_INFO };
    return {
        ...DEFAULT_PERSONAL_INFO,
        ...row,
        roles: Array.isArray(row.roles) && row.roles.length > 0 ? row.roles : ROLES_ARRAY,
        medium_bio: row.medium_bio || row.about || DEFAULT_PERSONAL_INFO.medium_bio,
        extended_bio: row.extended_bio || DEFAULT_PERSONAL_INFO.extended_bio
    };
}

export function normalizeExperience(row) {
    return {
        id: row.id,
        role: row.role || '',
        company: row.company || '',
        type: row.engagement_type || row.type || 'Employment',
        location: row.location || '',
        date: row.date || '',
        desc: Array.isArray(row.desc_points)
            ? row.desc_points
            : Array.isArray(row.desc)
                ? row.desc
                : [row.desc].filter(Boolean),
        is_current: row.is_current ?? true,
        is_published: row.is_published ?? true,
        sort_order: row.sort_order ?? 0
    };
}

export function normalizeProject(row) {
    const rawTech = Array.isArray(row.tech) ? row.tech : [];
    const legacyUnderDev = rawTech.includes('UNDERDEVELOPMENT');
    const cleanTech = rawTech.filter(t => t !== 'UNDERDEVELOPMENT');

    return {
        id: row.id,
        title: row.title || '',
        slug: row.slug || slugify(row.title),
        tagline: row.tagline || '',
        desc: row.desc_text ?? row.desc ?? '',
        problem_statement: row.problem_statement || '',
        solution: row.solution || '',
        category: row.category || 'Business Technology',
        role: row.role || 'Founder & Lead Developer',
        status: row.status || (legacyUnderDev ? 'In Development' : 'Live'),
        tech: cleanTech,
        github: row.github || '',
        demo: row.demo || '',
        img: row.img || '',
        is_featured: Boolean(row.is_featured),
        is_published: row.is_published ?? true,
        sort_order: row.sort_order ?? 0
    };
}

export function normalizeSkill(row, idx = 0) {
    if (typeof row === 'string') {
        return {
            id: `skill-${idx}`,
            name: row,
            category: 'Core Development & Web',
            proficiency: '',
            is_published: true,
            sort_order: idx
        };
    }
    return {
        id: row.id,
        name: row.name || '',
        category: row.category || 'Core Development & Web',
        proficiency: row.proficiency || '',
        is_published: row.is_published ?? true,
        sort_order: row.sort_order ?? idx
    };
}

export function normalizeCertification(row) {
    return {
        id: row.id,
        title: row.title || '',
        issuer: row.issuer || '',
        date: row.date || '',
        credential_id: row.credential_id || '',
        credential_url: row.credential_url || '',
        badge_url: row.badge_url || '',
        is_published: row.is_published ?? true,
        sort_order: row.sort_order ?? 0
    };
}

export function normalizeCommunity(row) {
    return {
        id: row.id,
        title: row.title || '',
        role: row.role || '',
        category: row.category || row.type || 'Ecosystem Leadership',
        period: row.period || '',
        description: row.description || row.desc || '',
        highlights: Array.isArray(row.highlights) ? row.highlights : [],
        external_url: row.external_url || '',
        is_published: row.is_published ?? true,
        sort_order: row.sort_order ?? 0
    };
}

export function normalizeArticle(row) {
    return {
        id: row.id,
        title: row.title || '',
        slug: row.slug || slugify(row.title),
        category: row.category || 'Engineering',
        excerpt: row.excerpt || '',
        body: row.body || '',
        readTime: row.read_time || row.readTime || '5 min read',
        date: row.published_date || row.date || '',
        topics: Array.isArray(row.topics) ? row.topics : [],
        cover_image: row.cover_image || '',
        is_published: row.is_published ?? true,
        sort_order: row.sort_order ?? 0
    };
}

/* ── Unified Supabase Portfolio & Admin Service ──────────────── */

export const portfolioService = {
    /**
     * Fetch all portfolio tables concurrently from Supabase.
     * Gracefully tolerates newly-added v2 tables if migrations haven't run yet.
     */
    async fetchAllPortfolioData() {
        const [
            infoRes,
            expRes,
            projRes,
            skillsRes,
            certRes,
            commRes,
            artRes
        ] = await Promise.all([
            supabase.from('personal_info').select('*').limit(1).maybeSingle(),
            supabase.from('experience').select('*').order('sort_order', { ascending: true }),
            supabase.from('projects').select('*').order('sort_order', { ascending: true }),
            supabase.from('skills').select('*').order('sort_order', { ascending: true }),
            supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
            supabase.from('community_activities').select('*').order('sort_order', { ascending: true }),
            supabase.from('articles').select('*').order('sort_order', { ascending: true })
        ]);

        // Surface connection errors on core tables
        if (infoRes.error && expRes.error && projRes.error) {
            throw new Error(infoRes.error.message || 'Unable to connect to Supabase database.');
        }

        const isDbEmpty =
            !infoRes.data &&
            (!expRes.data || expRes.data.length === 0) &&
            (!projRes.data || projRes.data.length === 0);

        return {
            isDbEmpty,
            personalInfo: infoRes.data ? normalizePersonalInfo(infoRes.data) : null,
            experience: expRes.data && expRes.data.length > 0 ? expRes.data.map(normalizeExperience) : null,
            projects: projRes.data && projRes.data.length > 0 ? projRes.data.map(normalizeProject) : null,
            skillItems: skillsRes.data && skillsRes.data.length > 0 ? skillsRes.data.map(normalizeSkill) : null,
            certifications: certRes.data && certRes.data.length > 0 ? certRes.data.map(normalizeCertification) : null,
            community: !commRes.error && commRes.data && commRes.data.length > 0 ? commRes.data.map(normalizeCommunity) : null,
            articles: !artRes.error && artRes.data && artRes.data.length > 0 ? artRes.data.map(normalizeArticle) : null
        };
    },

    /**
     * Upload an asset to Supabase Storage ('portfolio-uploads' bucket) and return its public URL.
     */
    async uploadAsset(file, folder = 'general') {
        const rawExt = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
        const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const filePath = `${folder}/${uniqueId}.${rawExt}`;

        const { error: uploadError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
            .from(STORAGE_BUCKET)
            .getPublicUrl(filePath);

        return data.publicUrl;
    },

    /**
     * Submit a public contact form inquiry directly into Supabase `contact_messages`
     * (and optionally trigger `/api/contact` email notification if deployed on Vercel with SMTP).
     */
    async submitContactMessage({ name, email, subject = '', message, honeypot = '' }) {
        // Silent bot trap
        if (honeypot) {
            return { success: true, message: 'Thank you. Your message has been received.' };
        }

        const cleanName = (name || '').trim();
        const cleanEmail = (email || '').trim();
        const cleanSubject = (subject || '').trim();
        const cleanMessage = (message || '').trim();

        if (!cleanName || !cleanEmail || !cleanMessage) {
            throw new Error('Please complete all required fields (Full Name, Email Address, and Message).');
        }

        if (!isSupabaseConfigured()) {
            throw new Error('Supabase connection is not configured yet.');
        }

        // IMPORTANT: Do NOT chain .select() here — anonymous visitors have INSERT-only RLS on contact_messages.
        const { error } = await supabase.from('contact_messages').insert({
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject || null,
            message: cleanMessage,
            status: 'unread'
        });

        if (error) throw error;

        // Best-effort non-blocking email notification relay via Vercel serverless function if configured
        fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: cleanName,
                email: cleanEmail,
                subject: cleanSubject,
                message: cleanMessage
            })
        }).catch(() => {
            // Optional email notification; primary message is safely persisted in Supabase
        });

        return {
            success: true,
            message: 'Thank you. Your message has been stored securely in my inbox. I will review and reply within 24–48 hours.'
        };
    },

    /**
     * Admin: Fetch contact messages inbox
     */
    async fetchContactMessages() {
        const { data, error } = await supabase
            .from('contact_messages')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    /**
     * Admin: Update contact message status ('unread' | 'read' | 'replied' | 'archived')
     */
    async updateContactMessageStatus(id, status) {
        const { data, error } = await supabase
            .from('contact_messages')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Admin: Delete a contact message
     */
    async deleteContactMessage(id) {
        const { error } = await supabase
            .from('contact_messages')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    /**
     * Admin: Seed empty Supabase database tables with Portfolio 2.0 defaults
     */
    async seedEmptyDatabase() {
        // 1. Personal Info
        const { data: infoData } = await supabase.from('personal_info').select('id').limit(1).maybeSingle();
        if (!infoData) {
            const { error } = await supabase.from('personal_info').insert({
                name: DEFAULT_PERSONAL_INFO.name,
                professional_title: DEFAULT_PERSONAL_INFO.professional_title,
                headline: DEFAULT_PERSONAL_INFO.headline,
                location: DEFAULT_PERSONAL_INFO.location,
                email: DEFAULT_PERSONAL_INFO.email,
                phone1: DEFAULT_PERSONAL_INFO.phone1,
                phone2: DEFAULT_PERSONAL_INFO.phone2,
                github: DEFAULT_PERSONAL_INFO.github,
                portfolio: DEFAULT_PERSONAL_INFO.portfolio,
                profile_pic: DEFAULT_PERSONAL_INFO.profile_pic,
                about: DEFAULT_PERSONAL_INFO.about,
                medium_bio: DEFAULT_PERSONAL_INFO.medium_bio,
                extended_bio: DEFAULT_PERSONAL_INFO.extended_bio,
                roles: DEFAULT_PERSONAL_INFO.roles || ROLES_ARRAY,
                availability_status: DEFAULT_PERSONAL_INFO.availability_status
            });
            if (error) throw error;
        }

        // 2. Experience
        const { data: expData } = await supabase.from('experience').select('id').limit(1);
        if (!expData || expData.length === 0) {
            const { error } = await supabase.from('experience').insert(
                DEFAULT_EXPERIENCE.map((e, idx) => ({
                    role: e.role,
                    company: e.company,
                    engagement_type: e.type || 'Employment',
                    date: e.date,
                    desc_points: e.desc,
                    is_current: e.is_current ?? true,
                    is_published: true,
                    sort_order: idx
                }))
            );
            if (error) throw error;
        }

        // 3. Projects
        const { data: projData } = await supabase.from('projects').select('id').limit(1);
        if (!projData || projData.length === 0) {
            const { error } = await supabase.from('projects').insert(
                DEFAULT_PROJECTS.map((p, idx) => ({
                    title: p.title,
                    slug: p.slug || slugify(p.title),
                    tagline: p.tagline || '',
                    category: p.category || 'Business Technology',
                    role: p.role || 'Founder & Lead Developer',
                    status: p.status || 'In Development',
                    desc_text: p.desc,
                    problem_statement: p.problem_statement || '',
                    solution: p.solution || '',
                    tech: p.tech || [],
                    github: p.github || '',
                    demo: p.demo || '',
                    img: p.img || '',
                    is_featured: Boolean(p.is_featured),
                    is_published: true,
                    sort_order: idx
                }))
            );
            if (error) throw error;
        }

        // 4. Skills
        const { data: skillsData } = await supabase.from('skills').select('id').limit(1);
        if (!skillsData || skillsData.length === 0) {
            const { error } = await supabase.from('skills').insert(
                DEFAULT_SKILL_ITEMS.map((item, idx) => ({
                    name: item.name,
                    category: item.category,
                    is_published: true,
                    sort_order: idx
                }))
            );
            if (error) throw error;
        }

        // 5. Certifications
        const { data: certData } = await supabase.from('certifications').select('id').limit(1);
        if (!certData || certData.length === 0) {
            const { error } = await supabase.from('certifications').insert(
                DEFAULT_CERTIFICATIONS.map((c, idx) => ({
                    title: c.title,
                    issuer: c.issuer,
                    date: c.date,
                    credential_url: c.credential_url || '',
                    is_published: true,
                    sort_order: idx
                }))
            );
            if (error) throw error;
        }

        // 6. Community Activities
        const { data: commData, error: commCheckErr } = await supabase.from('community_activities').select('id').limit(1);
        if (!commCheckErr && (!commData || commData.length === 0)) {
            await supabase.from('community_activities').insert(
                DEFAULT_COMMUNITY.map((c, idx) => ({
                    title: c.title,
                    role: c.role,
                    category: c.category,
                    period: c.period,
                    description: c.description,
                    highlights: c.highlights || [],
                    external_url: c.external_url || '',
                    is_published: true,
                    sort_order: idx
                }))
            );
        }

        // 7. Articles
        const { data: artData, error: artCheckErr } = await supabase.from('articles').select('id').limit(1);
        if (!artCheckErr && (!artData || artData.length === 0)) {
            await supabase.from('articles').insert(
                DEFAULT_ARTICLES.map((a, idx) => ({
                    title: a.title,
                    slug: a.slug || slugify(a.title),
                    category: a.category,
                    excerpt: a.excerpt,
                    body: a.body || '',
                    read_time: a.readTime || '5 min read',
                    published_date: a.date || '',
                    topics: a.topics || [],
                    is_published: true,
                    sort_order: idx
                }))
            );
        }
    }
};

export default portfolioService;
