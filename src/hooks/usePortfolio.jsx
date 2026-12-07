import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { portfolioService, normalizeSkill } from '../lib/portfolioService';
import {
    DEFAULT_PERSONAL_INFO,
    DEFAULT_EXPERIENCE,
    DEFAULT_PROJECTS,
    DEFAULT_SKILL_ITEMS,
    DEFAULT_CERTIFICATIONS,
    DEFAULT_COMMUNITY,
    DEFAULT_ARTICLES
} from '../data/defaults';

/* ── Portfolio Data Context (100% Supabase Powered) ─────────── */
const PortfolioContext = createContext(null);

export function usePortfolio() {
    const ctx = useContext(PortfolioContext);
    if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
    return ctx;
}

export function PortfolioProvider({ children }) {
    const [personalInfo, setPersonalInfo] = useState(DEFAULT_PERSONAL_INFO);
    const [experience, setExperience] = useState(DEFAULT_EXPERIENCE);
    const [projects, setProjects] = useState(DEFAULT_PROJECTS);
    const [skillItems, setSkillItems] = useState(() => DEFAULT_SKILL_ITEMS.map(normalizeSkill));
    const [certifications, setCertifications] = useState(DEFAULT_CERTIFICATIONS);
    const [community, setCommunity] = useState(DEFAULT_COMMUNITY);
    const [articles, setArticles] = useState(DEFAULT_ARTICLES);

    const [loading, setLoading] = useState(true);
    const [backendType, setBackendType] = useState(isSupabaseConfigured() ? 'supabase' : 'offline');
    const [supabaseConnected, setSupabaseConnected] = useState(false);
    const [dbIsEmpty, setDbIsEmpty] = useState(false);

    // Auth state (Supabase Auth)
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Flat string array derived from skillItems for components like SkillsMarquee
    const skills = skillItems.map(item => item.name);
    const setSkills = useCallback((updater) => {
        setSkillItems(prev => {
            const nextNames = typeof updater === 'function'
                ? updater(prev.map(i => i.name))
                : updater;
            return nextNames.map((entry, idx) => normalizeSkill(entry, idx));
        });
    }, []);

    // ── 1. Supabase Authentication Session & Listener ──
    useEffect(() => {
        let isMounted = true;

        if (!isSupabaseConfigured()) {
            setAuthLoading(false);
            return () => {
                isMounted = false;
            };
        }

        supabase.auth.getSession()
            .then(({ data: { session } }) => {
                if (isMounted) {
                    setUser(session?.user ?? null);
                }
            })
            .catch(() => {
                if (isMounted) setUser(null);
            })
            .finally(() => {
                if (isMounted) setAuthLoading(false);
            });

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            if (isMounted) {
                setUser(session?.user ?? null);
                setAuthLoading(false);
            }
        });

        return () => {
            isMounted = false;
            authListener?.subscription?.unsubscribe();
        };
    }, []);

    // ── 2. Fetch All Portfolio Entities from Supabase ──
    const refreshPortfolio = useCallback(async () => {
        if (!isSupabaseConfigured()) {
            setBackendType('offline');
            setSupabaseConnected(false);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const data = await portfolioService.fetchAllPortfolioData();
            setBackendType('supabase');
            setSupabaseConnected(true);
            setDbIsEmpty(data.isDbEmpty);

            if (data.personalInfo) setPersonalInfo(data.personalInfo);
            if (data.experience) setExperience(data.experience);
            if (data.projects) setProjects(data.projects);
            if (data.skillItems) setSkillItems(data.skillItems);
            if (data.certifications) setCertifications(data.certifications);
            if (data.community) setCommunity(data.community);
            if (data.articles) setArticles(data.articles);
        } catch (err) {
            console.error('Error loading portfolio from Supabase:', err);
            setBackendType('offline');
            setSupabaseConnected(false);
        } finally {
            setLoading(false);
        }
    }, []);

    // Reload whenever auth user changes (so admins see unpublished drafts too)
    useEffect(() => {
        refreshPortfolio();
    }, [refreshPortfolio, user?.id]);

    const value = {
        personalInfo, setPersonalInfo,
        experience, setExperience,
        projects, setProjects,
        skills, setSkills,
        skillItems, setSkillItems,
        certifications, setCertifications,
        community, setCommunity,
        articles, setArticles,
        loading, authLoading,
        user, setUser,
        backendType,
        supabaseConnected,
        dbIsEmpty, setDbIsEmpty,
        refreshPortfolio
    };

    return (
        <PortfolioContext.Provider value={value}>
            {children}
        </PortfolioContext.Provider>
    );
}

export default usePortfolio;
