import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured, slugify } from '../../lib/supabase';
import {
    portfolioService,
    normalizeExperience,
    normalizeProject,
    normalizeSkill,
    normalizeCertification,
    normalizeCommunity,
    normalizeArticle
} from '../../lib/portfolioService';
import { usePortfolio } from '../../hooks/usePortfolio';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import {
    User, Briefcase, FolderGit2, Award, Wrench, Users, BookOpen, Inbox,
    LogOut, Plus, Trash2, Edit2, Upload, Database, CheckCircle, AlertCircle, RefreshCw, Mail, Eye
} from 'lucide-react';

const SKILL_CATEGORIES = [
    'Core Development & Web',
    'Cloud, Database & Backend',
    'Architecture & Project Leadership',
    'Developer Tooling & Workflows'
];

const ENGAGEMENT_TYPES = [
    'Employment',
    'Leadership Appointment',
    'Project-based',
    'Advisory'
];

const PROJECT_STATUSES = ['Live', 'In Development', 'Archived'];

export default function AdminDashboardPage() {
    const {
        personalInfo, setPersonalInfo,
        experience, setExperience,
        projects, setProjects,
        skillItems, setSkillItems,
        certifications, setCertifications,
        community, setCommunity,
        articles, setArticles,
        user, setUser,
        dbIsEmpty, setDbIsEmpty,
        refreshPortfolio
    } = usePortfolio();

    const [activeTab, setActiveTab] = useState('general');
    const [status, setStatus] = useState({ message: '', type: '' });

    // ── 1. General Form State ──
    const buildGenForm = useCallback((info) => ({
        name: info.name || '',
        professional_title: info.professional_title || '',
        headline: info.headline || '',
        availability_status: info.availability_status || '',
        location: info.location || '',
        email: info.email || '',
        phone1: info.phone1 || '',
        phone2: info.phone2 || '',
        github: info.github || '',
        portfolio: info.portfolio || '',
        about: info.about || '',
        medium_bio: info.medium_bio || '',
        roles: (info.roles || []).join(', '),
        profile_pic: info.profile_pic || ''
    }), []);

    const [genForm, setGenForm] = useState(() => buildGenForm(personalInfo));
    const [isProfilePicUploading, setIsProfilePicUploading] = useState(false);

    useEffect(() => {
        setGenForm(buildGenForm(personalInfo));
    }, [personalInfo, buildGenForm]);

    // ── 2–7. Entity Form States ──
    const [expForm, setExpForm] = useState(null);
    const [projForm, setProjForm] = useState(null);
    const [newSkillName, setNewSkillName] = useState('');
    const [newSkillCategory, setNewSkillCategory] = useState(SKILL_CATEGORIES[0]);
    const [certForm, setCertForm] = useState(null);
    const [commForm, setCommForm] = useState(null);
    const [artForm, setArtForm] = useState(null);

    // ── 8. Contact Messages Inbox State ──
    const [messages, setMessages] = useState([]);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [messageFilter, setMessageFilter] = useState('all');

    const setFeedback = (message, type = 'info') => {
        setStatus({ message, type });
        if (type === 'success') {
            setTimeout(() => setStatus({ message: '', type: '' }), 4500);
        }
    };

    const loadMessages = useCallback(async () => {
        if (!isSupabaseConfigured() || user?.is_preview) return;
        setMessagesLoading(true);
        try {
            const data = await portfolioService.fetchContactMessages();
            setMessages(data);
        } catch (err) {
            console.warn('Could not load contact_messages table:', err?.message);
        } finally {
            setMessagesLoading(false);
        }
    }, [user?.is_preview]);

    useEffect(() => {
        loadMessages();
    }, [loadMessages]);

    const unreadCount = messages.filter(m => m.status === 'unread').length;

    const handleLogout = async () => {
        if (isSupabaseConfigured()) {
            try {
                await supabase.auth.signOut();
            } catch {
                // ignore
            }
        }
        setUser(null);
    };

    // ── 0. Seed Empty Supabase Database ──────────────────────────────
    const handleInitializeDatabase = async () => {
        if (!isSupabaseConfigured()) return;
        setFeedback('Seeding Supabase tables with baseline Portfolio 2.0 content...', 'info');
        try {
            await portfolioService.seedEmptyDatabase();
            setDbIsEmpty(false);
            await refreshPortfolio();
            setFeedback('Supabase database initialized successfully!', 'success');
        } catch (err) {
            console.error('Initialization error:', err);
            setFeedback('Failed to seed database: ' + err.message, 'error');
        }
    };

    // ── 1. General Info Handlers ─────────────────────────────────────
    const handleSaveGeneral = async (e) => {
        e.preventDefault();
        setFeedback('Saving profile settings to Supabase...', 'info');

        try {
            const rolesList = genForm.roles.split(',').map(r => r.trim()).filter(Boolean);
            const payload = {
                name: genForm.name.trim(),
                professional_title: genForm.professional_title.trim(),
                headline: genForm.headline.trim(),
                availability_status: genForm.availability_status.trim(),
                location: genForm.location.trim(),
                email: genForm.email.trim(),
                phone1: genForm.phone1.trim(),
                phone2: genForm.phone2.trim(),
                github: genForm.github.trim(),
                portfolio: genForm.portfolio.trim(),
                about: genForm.about.trim(),
                medium_bio: genForm.medium_bio.trim(),
                roles: rolesList,
                profile_pic: genForm.profile_pic
            };

            if (isSupabaseConfigured() && !user?.is_preview) {
                const { data: existing } = await supabase.from('personal_info').select('id').limit(1).maybeSingle();
                const { error } = existing
                    ? await supabase.from('personal_info').update(payload).eq('id', existing.id)
                    : await supabase.from('personal_info').insert(payload);
                if (error) throw error;
            }

            setPersonalInfo(prev => ({ ...prev, ...payload }));
            setFeedback(
                !isSupabaseConfigured() || user?.is_preview
                    ? 'Profile settings saved (Offline Preview Mode)!'
                    : 'Profile settings saved to Supabase!',
                'success'
            );
        } catch (err) {
            console.error(err);
            setFeedback('Failed to save profile settings: ' + err.message, 'error');
        }
    };

    const handleProfilePicUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsProfilePicUploading(true);
        try {
            if (isSupabaseConfigured() && !user?.is_preview) {
                const publicUrl = await portfolioService.uploadAsset(file, 'profile-images');
                setGenForm(prev => ({ ...prev, profile_pic: publicUrl }));
                setFeedback('Profile photo uploaded to Supabase Storage. Click "Save Profile Settings" to persist.', 'success');
            } else {
                const previewUrl = URL.createObjectURL(file);
                setGenForm(prev => ({ ...prev, profile_pic: previewUrl }));
                setFeedback('Profile image loaded for preview. Click "Save Profile Settings" to apply.', 'success');
            }
        } catch (err) {
            console.error(err);
            setFeedback('Profile picture upload failed: ' + err.message, 'error');
        } finally {
            setIsProfilePicUploading(false);
        }
    };

    // ── 2. Experience Handlers ───────────────────────────────────────
    const handleSaveExperience = async (e) => {
        e.preventDefault();
        setFeedback('Saving experience...', 'info');
        try {
            const points = (expForm.descPoints || '').split('\n').map(l => l.trim()).filter(Boolean);
            const payload = {
                role: expForm.role.trim(),
                company: expForm.company.trim(),
                engagement_type: expForm.type || 'Employment',
                date: expForm.date.trim(),
                desc_points: points,
                is_published: expForm.is_published !== false
            };

            if (isSupabaseConfigured() && !user?.is_preview) {
                if (expForm.id) {
                    const { data, error } = await supabase
                        .from('experience')
                        .update(payload)
                        .eq('id', expForm.id)
                        .select()
                        .single();
                    if (error) throw error;
                    setExperience(prev => prev.map(item => item.id === expForm.id ? normalizeExperience(data) : item));
                } else {
                    const { data, error } = await supabase
                        .from('experience')
                        .insert({ ...payload, sort_order: experience.length })
                        .select()
                        .single();
                    if (error) throw error;
                    setExperience(prev => [...prev, normalizeExperience(data)]);
                }
            } else {
                const localItem = normalizeExperience({
                    id: expForm.id || `preview-${Date.now()}`,
                    ...payload
                });
                setExperience(prev => expForm.id
                    ? prev.map(item => item.id === expForm.id ? localItem : item)
                    : [...prev, localItem]
                );
            }

            setExpForm(null);
            setFeedback('Experience saved successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to save experience: ' + err.message, 'error');
        }
    };

    const handleDeleteExperience = async (id) => {
        if (!id) return;
        if (!window.confirm('Are you sure you want to delete this experience entry?')) return;
        setFeedback('Deleting experience...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview && !String(id).startsWith('preview-')) {
                const { error } = await supabase.from('experience').delete().eq('id', id);
                if (error) throw error;
            }
            setExperience(prev => prev.filter(item => item.id !== id));
            setFeedback('Experience deleted successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to delete experience: ' + err.message, 'error');
        }
    };

    // ── 3. Projects & Case Studies Handlers ──────────────────────────
    const handleSaveProject = async (e) => {
        e.preventDefault();
        setFeedback('Saving project...', 'info');
        try {
            const techList = (projForm.tech || '').split(',').map(t => t.trim()).filter(Boolean);
            const cleanSlug = slugify(projForm.slug || projForm.title);
            const payload = {
                title: projForm.title.trim(),
                slug: cleanSlug,
                tagline: (projForm.tagline || '').trim(),
                category: (projForm.category || 'Business Technology').trim(),
                role: (projForm.role || 'Founder & Lead Developer').trim(),
                status: projForm.status || 'In Development',
                desc_text: (projForm.desc || '').trim(),
                problem_statement: (projForm.problem_statement || '').trim(),
                solution: (projForm.solution || '').trim(),
                tech: techList,
                github: (projForm.github || '').trim(),
                demo: (projForm.demo || '').trim(),
                img: projForm.img || '',
                is_featured: Boolean(projForm.is_featured),
                is_published: projForm.is_published !== false
            };

            if (isSupabaseConfigured() && !user?.is_preview) {
                if (projForm.id) {
                    const { data, error } = await supabase
                        .from('projects')
                        .update(payload)
                        .eq('id', projForm.id)
                        .select()
                        .single();
                    if (error) throw error;
                    setProjects(prev => prev.map(item => item.id === projForm.id ? normalizeProject(data) : item));
                } else {
                    const { data, error } = await supabase
                        .from('projects')
                        .insert({ ...payload, sort_order: projects.length })
                        .select()
                        .single();
                    if (error) throw error;
                    setProjects(prev => [...prev, normalizeProject(data)]);
                }
            } else {
                const localProj = normalizeProject({
                    id: projForm.id || `preview-${Date.now()}`,
                    ...payload
                });
                setProjects(prev => projForm.id
                    ? prev.map(item => item.id === projForm.id ? localProj : item)
                    : [...prev, localProj]
                );
            }

            setProjForm(null);
            setFeedback('Project saved successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to save project: ' + err.message, 'error');
        }
    };

    const handleProjectImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setProjForm(prev => ({ ...prev, isUploading: true }));
        try {
            if (isSupabaseConfigured() && !user?.is_preview) {
                const publicUrl = await portfolioService.uploadAsset(file, 'project-images');
                setProjForm(prev => ({ ...prev, img: publicUrl, isUploading: false }));
            } else {
                const previewUrl = URL.createObjectURL(file);
                setProjForm(prev => ({ ...prev, img: previewUrl, isUploading: false }));
            }
        } catch (err) {
            console.error(err);
            setFeedback('Project image upload failed: ' + err.message, 'error');
            setProjForm(prev => ({ ...prev, isUploading: false }));
        }
    };

    const handleDeleteProject = async (id) => {
        if (!id) return;
        if (!window.confirm('Are you sure you want to delete this project?')) return;
        setFeedback('Deleting project...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview && !String(id).startsWith('preview-')) {
                const { error } = await supabase.from('projects').delete().eq('id', id);
                if (error) throw error;
            }
            setProjects(prev => prev.filter(item => item.id !== id));
            setFeedback('Project deleted successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to delete project: ' + err.message, 'error');
        }
    };

    // ── 4. Categorized Skills Handlers ───────────────────────────────
    const handleAddSkill = async (e) => {
        e.preventDefault();
        const trimmed = newSkillName.trim();
        if (!trimmed) return;

        setFeedback('Adding skill...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview) {
                const { data, error } = await supabase
                    .from('skills')
                    .insert({
                        name: trimmed,
                        category: newSkillCategory,
                        is_published: true,
                        sort_order: skillItems.length
                    })
                    .select()
                    .single();
                if (error) throw error;
                setSkillItems(prev => [...prev, normalizeSkill(data)]);
            } else {
                setSkillItems(prev => [
                    ...prev,
                    normalizeSkill({
                        id: `preview-${Date.now()}`,
                        name: trimmed,
                        category: newSkillCategory
                    })
                ]);
            }

            setNewSkillName('');
            setFeedback('Skill added successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to add skill: ' + err.message, 'error');
        }
    };

    const handleDeleteSkill = async (skillObj) => {
        if (!window.confirm(`Delete skill "${skillObj.name}"?`)) return;
        setFeedback('Deleting skill...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview) {
                const query = skillObj.id && !String(skillObj.id).startsWith('skill-')
                    ? supabase.from('skills').delete().eq('id', skillObj.id)
                    : supabase.from('skills').delete().eq('name', skillObj.name);
                const { error } = await query;
                if (error) throw error;
            }

            setSkillItems(prev => prev.filter(s => (skillObj.id ? s.id !== skillObj.id : s.name !== skillObj.name)));
            setFeedback('Skill removed successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to remove skill: ' + err.message, 'error');
        }
    };

    // ── 5. Certifications Handlers ───────────────────────────────────
    const handleSaveCert = async (e) => {
        e.preventDefault();
        setFeedback('Saving certification...', 'info');
        try {
            const payload = {
                title: certForm.title.trim(),
                issuer: certForm.issuer.trim(),
                date: certForm.date.trim(),
                credential_url: (certForm.credential_url || '').trim(),
                is_published: certForm.is_published !== false
            };

            if (isSupabaseConfigured() && !user?.is_preview) {
                if (certForm.id) {
                    const { data, error } = await supabase
                        .from('certifications')
                        .update(payload)
                        .eq('id', certForm.id)
                        .select()
                        .single();
                    if (error) throw error;
                    setCertifications(prev => prev.map(item => item.id === certForm.id ? normalizeCertification(data) : item));
                } else {
                    const { data, error } = await supabase
                        .from('certifications')
                        .insert({ ...payload, sort_order: certifications.length })
                        .select()
                        .single();
                    if (error) throw error;
                    setCertifications(prev => [...prev, normalizeCertification(data)]);
                }
            } else {
                const localCert = normalizeCertification({
                    id: certForm.id || `preview-${Date.now()}`,
                    ...payload
                });
                setCertifications(prev => certForm.id
                    ? prev.map(item => item.id === certForm.id ? localCert : item)
                    : [...prev, localCert]
                );
            }

            setCertForm(null);
            setFeedback('Certification saved successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to save certification: ' + err.message, 'error');
        }
    };

    const handleDeleteCert = async (id) => {
        if (!id) return;
        if (!window.confirm('Delete this certification record?')) return;
        setFeedback('Deleting certification...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview && !String(id).startsWith('preview-')) {
                const { error } = await supabase.from('certifications').delete().eq('id', id);
                if (error) throw error;
            }
            setCertifications(prev => prev.filter(item => item.id !== id));
            setFeedback('Certification deleted successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to delete certification: ' + err.message, 'error');
        }
    };

    // ── 6. Community Initiatives Handlers ────────────────────────────
    const handleSaveCommunity = async (e) => {
        e.preventDefault();
        setFeedback('Saving community initiative...', 'info');
        try {
            const highlights = (commForm.highlightsText || '').split('\n').map(l => l.trim()).filter(Boolean);
            const payload = {
                title: commForm.title.trim(),
                role: commForm.role.trim(),
                category: (commForm.category || 'Ecosystem Leadership').trim(),
                period: (commForm.period || '').trim(),
                description: commForm.description.trim(),
                highlights,
                external_url: (commForm.external_url || '').trim(),
                is_published: commForm.is_published !== false
            };

            if (isSupabaseConfigured() && !user?.is_preview) {
                if (commForm.id) {
                    const { data, error } = await supabase
                        .from('community_activities')
                        .update(payload)
                        .eq('id', commForm.id)
                        .select()
                        .single();
                    if (error) throw error;
                    setCommunity(prev => prev.map(item => item.id === commForm.id ? normalizeCommunity(data) : item));
                } else {
                    const { data, error } = await supabase
                        .from('community_activities')
                        .insert({ ...payload, sort_order: community.length })
                        .select()
                        .single();
                    if (error) throw error;
                    setCommunity(prev => [...prev, normalizeCommunity(data)]);
                }
            } else {
                const localComm = normalizeCommunity({
                    id: commForm.id || `preview-${Date.now()}`,
                    ...payload
                });
                setCommunity(prev => commForm.id
                    ? prev.map(item => item.id === commForm.id ? localComm : item)
                    : [...prev, localComm]
                );
            }

            setCommForm(null);
            setFeedback('Community initiative saved successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to save community initiative: ' + err.message, 'error');
        }
    };

    const handleDeleteCommunity = async (id) => {
        if (!id) return;
        if (!window.confirm('Delete this community initiative?')) return;
        setFeedback('Deleting community initiative...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview && !String(id).startsWith('preview-')) {
                const { error } = await supabase.from('community_activities').delete().eq('id', id);
                if (error) throw error;
            }
            setCommunity(prev => prev.filter(item => item.id !== id));
            setFeedback('Community initiative deleted!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to delete community initiative: ' + err.message, 'error');
        }
    };

    // ── 7. Articles / Insights Handlers ──────────────────────────────
    const handleSaveArticle = async (e) => {
        e.preventDefault();
        setFeedback('Saving essay...', 'info');
        try {
            const topics = (artForm.topicsText || '').split(',').map(t => t.trim()).filter(Boolean);
            const cleanSlug = slugify(artForm.slug || artForm.title);
            const payload = {
                title: artForm.title.trim(),
                slug: cleanSlug,
                category: (artForm.category || 'Engineering').trim(),
                excerpt: artForm.excerpt.trim(),
                body: (artForm.body || '').trim(),
                read_time: (artForm.readTime || '5 min read').trim(),
                published_date: (artForm.date || '').trim(),
                topics,
                is_published: artForm.is_published !== false
            };

            if (isSupabaseConfigured() && !user?.is_preview) {
                if (artForm.id) {
                    const { data, error } = await supabase
                        .from('articles')
                        .update(payload)
                        .eq('id', artForm.id)
                        .select()
                        .single();
                    if (error) throw error;
                    setArticles(prev => prev.map(item => item.id === artForm.id ? normalizeArticle(data) : item));
                } else {
                    const { data, error } = await supabase
                        .from('articles')
                        .insert({ ...payload, sort_order: articles.length })
                        .select()
                        .single();
                    if (error) throw error;
                    setArticles(prev => [...prev, normalizeArticle(data)]);
                }
            } else {
                const localArt = normalizeArticle({
                    id: artForm.id || `preview-${Date.now()}`,
                    ...payload
                });
                setArticles(prev => artForm.id
                    ? prev.map(item => item.id === artForm.id ? localArt : item)
                    : [...prev, localArt]
                );
            }

            setArtForm(null);
            setFeedback('Article saved successfully!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to save article: ' + err.message, 'error');
        }
    };

    const handleDeleteArticle = async (id) => {
        if (!id) return;
        if (!window.confirm('Delete this article?')) return;
        setFeedback('Deleting article...', 'info');
        try {
            if (isSupabaseConfigured() && !user?.is_preview && !String(id).startsWith('preview-')) {
                const { error } = await supabase.from('articles').delete().eq('id', id);
                if (error) throw error;
            }
            setArticles(prev => prev.filter(item => item.id !== id));
            setFeedback('Article deleted!', 'success');
        } catch (err) {
            console.error(err);
            setFeedback('Failed to delete article: ' + err.message, 'error');
        }
    };

    // ── 8. Contact Messages Inbox Handlers ───────────────────────────
    const handleMessageStatus = async (id, nextStatus) => {
        try {
            await portfolioService.updateContactMessageStatus(id, nextStatus);
            setMessages(prev => prev.map(m => m.id === id ? { ...m, status: nextStatus } : m));
        } catch (err) {
            setFeedback('Failed to update message status: ' + err.message, 'error');
        }
    };

    const handleDeleteMessage = async (id) => {
        if (!window.confirm('Permanently delete this message?')) return;
        try {
            await portfolioService.deleteContactMessage(id);
            setMessages(prev => prev.filter(m => m.id !== id));
            setFeedback('Message deleted.', 'success');
        } catch (err) {
            setFeedback('Failed to delete message: ' + err.message, 'error');
        }
    };

    const filteredMessages = messageFilter === 'all'
        ? messages
        : messages.filter(m => m.status === messageFilter);

    // Group skills by category for admin overview
    const skillsByCategory = skillItems.reduce((acc, item) => {
        const cat = item.category || SKILL_CATEGORIES[0];
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(item);
        return acc;
    }, {});

    return (
        <div className="admin-dashboard-page">
            <header className="admin-dashboard-header">
                <div className="container">
                    <div className="admin-dash-top">
                        <div>
                            <span className="eyebrow text-gold">SUPABASE CMS PORTAL</span>
                            <h1 className="h2 font-serif" style={{ margin: 'var(--space-1) 0' }}>
                                Content Management System
                            </h1>
                            <p className="caption text-secondary">
                                Logged in as: <strong>{user?.email || 'Administrator'}</strong>
                                {user?.is_preview ? (
                                    <Badge variant="warning" style={{ marginLeft: 'var(--space-2)' }}>
                                        Offline Preview Mode
                                    </Badge>
                                ) : (
                                    <Badge variant="success" style={{ marginLeft: 'var(--space-2)' }}>
                                        Supabase Live
                                    </Badge>
                                )}
                            </p>
                        </div>

                        <div className="admin-dash-actions">
                            {isSupabaseConfigured() && !user?.is_preview && (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => {
                                        refreshPortfolio();
                                        loadMessages();
                                        setFeedback('Synced latest records from Supabase.', 'success');
                                    }}
                                    title="Refresh all tables from Supabase"
                                >
                                    <RefreshCw size={14} aria-hidden="true" />
                                    <span>Sync</span>
                                </Button>
                            )}

                            {dbIsEmpty && isSupabaseConfigured() && !user?.is_preview && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={handleInitializeDatabase}
                                    title="Seed empty Supabase tables with initial Portfolio 2.0 content"
                                >
                                    <Database size={14} aria-hidden="true" />
                                    <span>Seed Defaults</span>
                                </Button>
                            )}

                            <Button variant="ghost" size="sm" onClick={handleLogout}>
                                <LogOut size={14} aria-hidden="true" />
                                <span>Sign Out</span>
                            </Button>
                        </div>
                    </div>

                    {status.message && (
                        <div className={`status-banner status-banner--${status.type}`} role="status">
                            {status.type === 'success' ? (
                                <CheckCircle size={18} aria-hidden="true" />
                            ) : (
                                <AlertCircle size={18} aria-hidden="true" />
                            )}
                            <span>{status.message}</span>
                        </div>
                    )}

                    {/* Navigation Tabs */}
                    <nav className="admin-tabs" aria-label="CMS Sections">
                        <button
                            className={`admin-tab ${activeTab === 'general' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('general')}
                        >
                            <User size={16} aria-hidden="true" />
                            <span>Profile</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'experience' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('experience')}
                        >
                            <Briefcase size={16} aria-hidden="true" />
                            <span>Experience ({experience.length})</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'projects' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('projects')}
                        >
                            <FolderGit2 size={16} aria-hidden="true" />
                            <span>Projects ({projects.length})</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'skills' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('skills')}
                        >
                            <Wrench size={16} aria-hidden="true" />
                            <span>Skills ({skillItems.length})</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'certifications' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('certifications')}
                        >
                            <Award size={16} aria-hidden="true" />
                            <span>Certifications ({certifications.length})</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'community' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('community')}
                        >
                            <Users size={16} aria-hidden="true" />
                            <span>Community ({community.length})</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'articles' ? 'admin-tab--active' : ''}`}
                            onClick={() => setActiveTab('articles')}
                        >
                            <BookOpen size={16} aria-hidden="true" />
                            <span>Insights ({articles.length})</span>
                        </button>
                        <button
                            className={`admin-tab ${activeTab === 'inbox' ? 'admin-tab--active' : ''}`}
                            onClick={() => {
                                setActiveTab('inbox');
                                loadMessages();
                            }}
                        >
                            <Inbox size={16} aria-hidden="true" />
                            <span>Inbox ({unreadCount > 0 ? `${unreadCount} new` : messages.length})</span>
                        </button>
                    </nav>
                </div>
            </header>

            <main className="container" style={{ padding: 'var(--space-12) var(--space-4) var(--space-24)' }}>
                {/* ── TAB 1: GENERAL PROFILE ── */}
                {activeTab === 'general' && (
                    <Card padded className="admin-panel">
                        <h2 className="h3 font-serif" style={{ marginBottom: 'var(--space-6)' }}>
                            Personal Information &amp; Biography Settings
                        </h2>

                        <form onSubmit={handleSaveGeneral}>
                            <div className="admin-form-grid">
                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.name}
                                        onChange={e => setGenForm({ ...genForm, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Professional Title</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.professional_title}
                                        onChange={e => setGenForm({ ...genForm, professional_title: e.target.value })}
                                        placeholder="Technology Entrepreneur & Software Developer"
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label className="form-label">Hero Headline</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.headline}
                                        onChange={e => setGenForm({ ...genForm, headline: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Location</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.location}
                                        onChange={e => setGenForm({ ...genForm, location: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Availability Banner</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.availability_status}
                                        onChange={e => setGenForm({ ...genForm, availability_status: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={genForm.email}
                                        onChange={e => setGenForm({ ...genForm, email: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">GitHub URL</label>
                                    <input
                                        type="url"
                                        className="form-input"
                                        value={genForm.github}
                                        onChange={e => setGenForm({ ...genForm, github: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Phone 1</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.phone1}
                                        onChange={e => setGenForm({ ...genForm, phone1: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Phone 2</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.phone2}
                                        onChange={e => setGenForm({ ...genForm, phone2: e.target.value })}
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label className="form-label">Roles (comma separated)</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={genForm.roles}
                                        onChange={e => setGenForm({ ...genForm, roles: e.target.value })}
                                        placeholder="Technology Entrepreneur, Software Developer, Project Leader"
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label className="form-label">Short Bio (Summary)</label>
                                    <textarea
                                        rows={3}
                                        className="form-textarea"
                                        value={genForm.about}
                                        onChange={e => setGenForm({ ...genForm, about: e.target.value })}
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label className="form-label">Narrative Biography (About Page Lead)</label>
                                    <textarea
                                        rows={5}
                                        className="form-textarea"
                                        value={genForm.medium_bio}
                                        onChange={e => setGenForm({ ...genForm, medium_bio: e.target.value })}
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label className="form-label">Profile Photograph (Supabase Storage)</label>
                                    <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {genForm.profile_pic ? (
                                            <img
                                                src={genForm.profile_pic}
                                                alt="Profile Preview"
                                                style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-full)', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-full)', background: 'var(--color-surface-alt)', border: '1px dashed var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <User size={24} className="text-tertiary" />
                                            </div>
                                        )}
                                        <div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                id="profile-pic-input"
                                                style={{ display: 'none' }}
                                                onChange={handleProfilePicUpload}
                                                disabled={isProfilePicUploading}
                                            />
                                            <label htmlFor="profile-pic-input" className="btn btn--secondary btn--sm" style={{ cursor: 'pointer' }}>
                                                <Upload size={14} aria-hidden="true" />
                                                <span>{isProfilePicUploading ? 'Uploading...' : 'Upload Authentic Photo'}</span>
                                            </label>
                                            <p className="caption text-tertiary" style={{ marginTop: 'var(--space-1)' }}>
                                                Uploaded directly to the <code>portfolio-uploads</code> bucket in Supabase Storage.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: 'var(--space-8)' }}>
                                <Button type="submit" variant="primary" size="lg">
                                    Save Profile Settings
                                </Button>
                            </div>
                        </form>
                    </Card>
                )}

                {/* ── TAB 2: EXPERIENCE ── */}
                {activeTab === 'experience' && (
                    <div className="admin-panel">
                        <div className="admin-section-header">
                            <h2 className="h3 font-serif">Manage Professional Experience</h2>
                            {!expForm && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setExpForm({
                                        role: '',
                                        company: '',
                                        type: 'Employment',
                                        date: '',
                                        descPoints: '',
                                        is_published: true
                                    })}
                                >
                                    <Plus size={16} aria-hidden="true" />
                                    <span>Add Experience</span>
                                </Button>
                            )}
                        </div>

                        {expForm && (
                            <Card padded className="admin-form-box" style={{ marginBottom: 'var(--space-8)' }}>
                                <h3 className="h4 font-serif" style={{ marginBottom: 'var(--space-4)' }}>
                                    {expForm.id ? 'Edit Experience' : 'New Experience Item'}
                                </h3>
                                <form onSubmit={handleSaveExperience}>
                                    <div className="admin-form-grid">
                                        <div className="form-group">
                                            <label className="form-label">Role / Title</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={expForm.role}
                                                onChange={e => setExpForm({ ...expForm, role: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Company / Organization</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={expForm.company}
                                                onChange={e => setExpForm({ ...expForm, company: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Engagement Type</label>
                                            <select
                                                className="form-input"
                                                value={expForm.type || 'Employment'}
                                                onChange={e => setExpForm({ ...expForm, type: e.target.value })}
                                            >
                                                {ENGAGEMENT_TYPES.map(t => (
                                                    <option key={t} value={t}>{t}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Date Range</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="e.g. 2025 – Present"
                                                required
                                                value={expForm.date}
                                                onChange={e => setExpForm({ ...expForm, date: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Description Points (one per line)</label>
                                            <textarea
                                                rows={4}
                                                className="form-textarea"
                                                value={expForm.descPoints}
                                                onChange={e => setExpForm({ ...expForm, descPoints: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="admin-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={expForm.is_published !== false}
                                                    onChange={e => setExpForm({ ...expForm, is_published: e.target.checked })}
                                                />
                                                <span>Published publicly on website</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
                                        <Button type="submit" variant="primary" size="md">Save Entry</Button>
                                        <Button variant="ghost" size="md" onClick={() => setExpForm(null)}>Cancel</Button>
                                    </div>
                                </form>
                            </Card>
                        )}

                        <div className="admin-item-list">
                            {experience.map((item) => (
                                <Card key={item.id || item.role} padded className="admin-item-row">
                                    <div style={{ flexGrow: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                                            <h4 className="body-base font-medium text-ink" style={{ margin: 0 }}>
                                                {item.role} · <span className="text-gold font-serif">{item.company}</span>
                                            </h4>
                                            {item.type && <Badge variant="neutral">{item.type}</Badge>}
                                            {item.is_published === false && <Badge variant="warning">Draft</Badge>}
                                        </div>
                                        <span className="caption font-mono text-tertiary">{item.date}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                        <button
                                            className="icon-btn"
                                            onClick={() => setExpForm({
                                                id: item.id,
                                                role: item.role,
                                                company: item.company,
                                                type: item.type || 'Employment',
                                                date: item.date,
                                                descPoints: (Array.isArray(item.desc) ? item.desc : []).join('\n'),
                                                is_published: item.is_published !== false
                                            })}
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="icon-btn icon-btn--danger"
                                            onClick={() => handleDeleteExperience(item.id)}
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── TAB 3: PROJECTS & CASE STUDIES ── */}
                {activeTab === 'projects' && (
                    <div className="admin-panel">
                        <div className="admin-section-header">
                            <h2 className="h3 font-serif">Manage Projects &amp; Case Studies</h2>
                            {!projForm && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setProjForm({
                                        title: '',
                                        slug: '',
                                        tagline: '',
                                        category: 'Business Technology',
                                        role: 'Founder & Lead Developer',
                                        status: 'In Development',
                                        desc: '',
                                        problem_statement: '',
                                        solution: '',
                                        tech: '',
                                        github: '',
                                        demo: '',
                                        img: '',
                                        is_featured: false,
                                        is_published: true,
                                        isUploading: false
                                    })}
                                >
                                    <Plus size={16} aria-hidden="true" />
                                    <span>Add Project</span>
                                </Button>
                            )}
                        </div>

                        {projForm && (
                            <Card padded className="admin-form-box" style={{ marginBottom: 'var(--space-8)' }}>
                                <h3 className="h4 font-serif" style={{ marginBottom: 'var(--space-4)' }}>
                                    {projForm.id ? 'Edit Project & Case Study' : 'New Project & Case Study'}
                                </h3>
                                <form onSubmit={handleSaveProject}>
                                    <div className="admin-form-grid">
                                        <div className="form-group">
                                            <label className="form-label">Project Title</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={projForm.title}
                                                onChange={e => setProjForm({ ...projForm, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">URL Slug (auto-generated if blank)</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder={slugify(projForm.title) || 'tradererp'}
                                                value={projForm.slug}
                                                onChange={e => setProjForm({ ...projForm, slug: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Category</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="Business Technology, AI & Automation..."
                                                value={projForm.category}
                                                onChange={e => setProjForm({ ...projForm, category: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Your Role</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="Founder & Lead Developer"
                                                value={projForm.role}
                                                onChange={e => setProjForm({ ...projForm, role: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Operational Status</label>
                                            <select
                                                className="form-input"
                                                value={projForm.status || 'In Development'}
                                                onChange={e => setProjForm({ ...projForm, status: e.target.value })}
                                            >
                                                {PROJECT_STATUSES.map(s => (
                                                    <option key={s} value={s}>{s}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Technologies (comma separated)</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="React, TypeScript, Supabase"
                                                value={projForm.tech}
                                                onChange={e => setProjForm({ ...projForm, tech: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">GitHub Repository URL</label>
                                            <input
                                                type="url"
                                                className="form-input"
                                                value={projForm.github}
                                                onChange={e => setProjForm({ ...projForm, github: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Live Demo URL</label>
                                            <input
                                                type="url"
                                                className="form-input"
                                                value={projForm.demo}
                                                onChange={e => setProjForm({ ...projForm, demo: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Executive Overview (Card &amp; Hero Summary)</label>
                                            <textarea
                                                rows={3}
                                                className="form-textarea"
                                                required
                                                value={projForm.desc}
                                                onChange={e => setProjForm({ ...projForm, desc: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Case Study — The Problem It Addresses</label>
                                            <textarea
                                                rows={3}
                                                className="form-textarea"
                                                value={projForm.problem_statement}
                                                onChange={e => setProjForm({ ...projForm, problem_statement: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Case Study — Solution &amp; Technical Architecture</label>
                                            <textarea
                                                rows={3}
                                                className="form-textarea"
                                                value={projForm.solution}
                                                onChange={e => setProjForm({ ...projForm, solution: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Screenshot / Interface Image (Supabase Storage)</label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleProjectImageUpload}
                                                disabled={projForm.isUploading}
                                            />
                                            {projForm.img && (
                                                <div style={{ marginTop: 'var(--space-2)' }}>
                                                    <img
                                                        src={projForm.img}
                                                        alt="Project preview"
                                                        style={{ width: '140px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border-light)' }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div className="form-group full-width" style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
                                            <label className="admin-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(projForm.is_featured)}
                                                    onChange={e => setProjForm({ ...projForm, is_featured: e.target.checked })}
                                                />
                                                <span>Feature on Home Page ("Selected Work")</span>
                                            </label>
                                            <label className="admin-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={projForm.is_published !== false}
                                                    onChange={e => setProjForm({ ...projForm, is_published: e.target.checked })}
                                                />
                                                <span>Published publicly</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
                                        <Button type="submit" variant="primary" size="md" disabled={projForm.isUploading}>
                                            {projForm.isUploading ? 'Uploading Image...' : 'Save Project'}
                                        </Button>
                                        <Button variant="ghost" size="md" onClick={() => setProjForm(null)}>Cancel</Button>
                                    </div>
                                </form>
                            </Card>
                        )}

                        <div className="admin-item-list">
                            {projects.map((p) => (
                                <Card key={p.id || p.title} padded className="admin-item-row">
                                    <div style={{ flexGrow: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                                            <h4 className="body-base font-medium text-ink" style={{ margin: 0 }}>
                                                {p.title}
                                            </h4>
                                            <Badge variant={p.status === 'Live' ? 'success' : 'neutral'}>
                                                {p.status || 'In Development'}
                                            </Badge>
                                            {p.is_featured && <Badge variant="accent">Featured</Badge>}
                                            {p.is_published === false && <Badge variant="warning">Draft</Badge>}
                                        </div>
                                        <p className="caption text-secondary" style={{ margin: 'var(--space-1) 0' }}>
                                            {p.desc}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                        <button
                                            className="icon-btn"
                                            onClick={() => setProjForm({
                                                id: p.id,
                                                title: p.title,
                                                slug: p.slug || '',
                                                tagline: p.tagline || '',
                                                category: p.category || 'Business Technology',
                                                role: p.role || 'Founder & Lead Developer',
                                                status: p.status || 'In Development',
                                                desc: p.desc || '',
                                                problem_statement: p.problem_statement || '',
                                                solution: p.solution || '',
                                                tech: (p.tech || []).join(', '),
                                                github: p.github || '',
                                                demo: p.demo || '',
                                                img: p.img || '',
                                                is_featured: Boolean(p.is_featured),
                                                is_published: p.is_published !== false,
                                                isUploading: false
                                            })}
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="icon-btn icon-btn--danger"
                                            onClick={() => handleDeleteProject(p.id)}
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── TAB 4: SKILLS ── */}
                {activeTab === 'skills' && (
                    <Card padded className="admin-panel">
                        <h2 className="h3 font-serif" style={{ marginBottom: 'var(--space-6)' }}>
                            Manage Categorized Skills
                        </h2>

                        <form onSubmit={handleAddSkill} className="admin-skill-form">
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Skill name (e.g. PostgreSQL, System Design)"
                                value={newSkillName}
                                onChange={e => setNewSkillName(e.target.value)}
                                style={{ flex: '1 1 240px' }}
                            />
                            <select
                                className="form-input"
                                value={newSkillCategory}
                                onChange={e => setNewSkillCategory(e.target.value)}
                                style={{ flex: '1 1 240px' }}
                            >
                                {SKILL_CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            <Button type="submit" variant="primary" size="md">
                                <Plus size={16} aria-hidden="true" />
                                <span>Add Skill</span>
                            </Button>
                        </form>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                            {Object.entries(skillsByCategory).map(([category, items]) => (
                                <div key={category}>
                                    <h3 className="caption text-gold" style={{ marginBottom: 'var(--space-2)' }}>
                                        {category} ({items.length})
                                    </h3>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                                        {items.map((skillObj, idx) => (
                                            <span key={skillObj.id || idx} className="skill-admin-tag">
                                                <span>{skillObj.name}</span>
                                                <button
                                                    type="button"
                                                    className="skill-remove-btn"
                                                    onClick={() => handleDeleteSkill(skillObj)}
                                                    title={`Remove ${skillObj.name}`}
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* ── TAB 5: CERTIFICATIONS ── */}
                {activeTab === 'certifications' && (
                    <div className="admin-panel">
                        <div className="admin-section-header">
                            <h2 className="h3 font-serif">Manage Certifications</h2>
                            {!certForm && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setCertForm({ title: '', issuer: '', date: '', credential_url: '', is_published: true })}
                                >
                                    <Plus size={16} aria-hidden="true" />
                                    <span>Add Certification</span>
                                </Button>
                            )}
                        </div>

                        {certForm && (
                            <Card padded className="admin-form-box" style={{ marginBottom: 'var(--space-8)' }}>
                                <h3 className="h4 font-serif" style={{ marginBottom: 'var(--space-4)' }}>
                                    {certForm.id ? 'Edit Certification' : 'New Certification'}
                                </h3>
                                <form onSubmit={handleSaveCert}>
                                    <div className="admin-form-grid">
                                        <div className="form-group full-width">
                                            <label className="form-label">Certification Title</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={certForm.title}
                                                onChange={e => setCertForm({ ...certForm, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Issuing Organization</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={certForm.issuer}
                                                onChange={e => setCertForm({ ...certForm, issuer: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Year / Date</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={certForm.date}
                                                onChange={e => setCertForm({ ...certForm, date: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Verification URL (optional)</label>
                                            <input
                                                type="url"
                                                className="form-input"
                                                placeholder="https://..."
                                                value={certForm.credential_url || ''}
                                                onChange={e => setCertForm({ ...certForm, credential_url: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
                                        <Button type="submit" variant="primary" size="md">Save Certification</Button>
                                        <Button variant="ghost" size="md" onClick={() => setCertForm(null)}>Cancel</Button>
                                    </div>
                                </form>
                            </Card>
                        )}

                        <div className="admin-item-list">
                            {certifications.map((c) => (
                                <Card key={c.id || c.title} padded className="admin-item-row">
                                    <div style={{ flexGrow: 1 }}>
                                        <h4 className="body-base font-medium text-ink" style={{ margin: 0 }}>
                                            {c.title}
                                        </h4>
                                        <span className="caption text-secondary">
                                            {c.issuer} · <span className="font-mono text-tertiary">{c.date}</span>
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                        <button
                                            className="icon-btn"
                                            onClick={() => setCertForm({
                                                id: c.id,
                                                title: c.title,
                                                issuer: c.issuer,
                                                date: c.date,
                                                credential_url: c.credential_url || '',
                                                is_published: c.is_published !== false
                                            })}
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="icon-btn icon-btn--danger"
                                            onClick={() => handleDeleteCert(c.id)}
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── TAB 6: COMMUNITY INITIATIVES ── */}
                {activeTab === 'community' && (
                    <div className="admin-panel">
                        <div className="admin-section-header">
                            <h2 className="h3 font-serif">Manage Community Leadership &amp; Roles</h2>
                            {!commForm && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setCommForm({
                                        title: '',
                                        role: '',
                                        category: 'Ecosystem Leadership',
                                        period: '',
                                        description: '',
                                        highlightsText: '',
                                        external_url: '',
                                        is_published: true
                                    })}
                                >
                                    <Plus size={16} aria-hidden="true" />
                                    <span>Add Initiative</span>
                                </Button>
                            )}
                        </div>

                        {commForm && (
                            <Card padded className="admin-form-box" style={{ marginBottom: 'var(--space-8)' }}>
                                <h3 className="h4 font-serif" style={{ marginBottom: 'var(--space-4)' }}>
                                    {commForm.id ? 'Edit Community Initiative' : 'New Community Initiative'}
                                </h3>
                                <form onSubmit={handleSaveCommunity}>
                                    <div className="admin-form-grid">
                                        <div className="form-group">
                                            <label className="form-label">Organization / Community</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={commForm.title}
                                                onChange={e => setCommForm({ ...commForm, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Role / Appointment</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={commForm.role}
                                                onChange={e => setCommForm({ ...commForm, role: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Category Badge</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="Ecosystem Leadership, Developer Community..."
                                                value={commForm.category}
                                                onChange={e => setCommForm({ ...commForm, category: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Period</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="2025 – Present"
                                                value={commForm.period}
                                                onChange={e => setCommForm({ ...commForm, period: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Overview Description</label>
                                            <textarea
                                                rows={3}
                                                className="form-textarea"
                                                required
                                                value={commForm.description}
                                                onChange={e => setCommForm({ ...commForm, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Key Highlights (one per line)</label>
                                            <textarea
                                                rows={4}
                                                className="form-textarea"
                                                value={commForm.highlightsText}
                                                onChange={e => setCommForm({ ...commForm, highlightsText: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="admin-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={commForm.is_published !== false}
                                                    onChange={e => setCommForm({ ...commForm, is_published: e.target.checked })}
                                                />
                                                <span>Published publicly</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
                                        <Button type="submit" variant="primary" size="md">Save Initiative</Button>
                                        <Button variant="ghost" size="md" onClick={() => setCommForm(null)}>Cancel</Button>
                                    </div>
                                </form>
                            </Card>
                        )}

                        <div className="admin-item-list">
                            {community.map((item) => (
                                <Card key={item.id || item.title} padded className="admin-item-row">
                                    <div style={{ flexGrow: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                                            <h4 className="body-base font-medium text-ink" style={{ margin: 0 }}>
                                                {item.title} · <span className="text-gold font-serif">{item.role}</span>
                                            </h4>
                                            <Badge variant="neutral">{item.category}</Badge>
                                            {item.is_published === false && <Badge variant="warning">Draft</Badge>}
                                        </div>
                                        <span className="caption font-mono text-tertiary">{item.period}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                        <button
                                            className="icon-btn"
                                            onClick={() => setCommForm({
                                                id: item.id,
                                                title: item.title,
                                                role: item.role,
                                                category: item.category || 'Ecosystem Leadership',
                                                period: item.period || '',
                                                description: item.description || '',
                                                highlightsText: (item.highlights || []).join('\n'),
                                                external_url: item.external_url || '',
                                                is_published: item.is_published !== false
                                            })}
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="icon-btn icon-btn--danger"
                                            onClick={() => handleDeleteCommunity(item.id)}
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── TAB 7: INSIGHTS / ARTICLES ── */}
                {activeTab === 'articles' && (
                    <div className="admin-panel">
                        <div className="admin-section-header">
                            <h2 className="h3 font-serif">Manage Essays &amp; Technical Insights</h2>
                            {!artForm && (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setArtForm({
                                        title: '',
                                        slug: '',
                                        category: 'Engineering',
                                        date: '',
                                        readTime: '5 min read',
                                        topicsText: '',
                                        excerpt: '',
                                        body: '',
                                        is_published: true
                                    })}
                                >
                                    <Plus size={16} aria-hidden="true" />
                                    <span>New Essay</span>
                                </Button>
                            )}
                        </div>

                        {artForm && (
                            <Card padded className="admin-form-box" style={{ marginBottom: 'var(--space-8)' }}>
                                <h3 className="h4 font-serif" style={{ marginBottom: 'var(--space-4)' }}>
                                    {artForm.id ? 'Edit Essay' : 'Publish New Essay'}
                                </h3>
                                <form onSubmit={handleSaveArticle}>
                                    <div className="admin-form-grid">
                                        <div className="form-group full-width">
                                            <label className="form-label">Essay Title</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                required
                                                value={artForm.title}
                                                onChange={e => setArtForm({ ...artForm, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Category</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="Product & Architecture, Engineering..."
                                                value={artForm.category}
                                                onChange={e => setArtForm({ ...artForm, category: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">URL Slug (optional)</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder={slugify(artForm.title)}
                                                value={artForm.slug}
                                                onChange={e => setArtForm({ ...artForm, slug: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Display Date</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="December 2026"
                                                value={artForm.date}
                                                onChange={e => setArtForm({ ...artForm, date: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Estimated Read Time</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="5 min read"
                                                value={artForm.readTime}
                                                onChange={e => setArtForm({ ...artForm, readTime: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Topics / Tags (comma separated)</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="PostgreSQL, Supabase, Emerging Markets"
                                                value={artForm.topicsText}
                                                onChange={e => setArtForm({ ...artForm, topicsText: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Summary Excerpt</label>
                                            <textarea
                                                rows={3}
                                                className="form-textarea"
                                                required
                                                value={artForm.excerpt}
                                                onChange={e => setArtForm({ ...artForm, excerpt: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="form-label">Full Essay Body (separate paragraphs with a blank line)</label>
                                            <textarea
                                                rows={8}
                                                className="form-textarea"
                                                value={artForm.body}
                                                onChange={e => setArtForm({ ...artForm, body: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group full-width">
                                            <label className="admin-checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={artForm.is_published !== false}
                                                    onChange={e => setArtForm({ ...artForm, is_published: e.target.checked })}
                                                />
                                                <span>Published publicly</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
                                        <Button type="submit" variant="primary" size="md">Save Essay</Button>
                                        <Button variant="ghost" size="md" onClick={() => setArtForm(null)}>Cancel</Button>
                                    </div>
                                </form>
                            </Card>
                        )}

                        <div className="admin-item-list">
                            {articles.map((art) => (
                                <Card key={art.id || art.slug} padded className="admin-item-row">
                                    <div style={{ flexGrow: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                                            <h4 className="body-base font-medium text-ink" style={{ margin: 0 }}>
                                                {art.title}
                                            </h4>
                                            <Badge variant="neutral">{art.category}</Badge>
                                            {art.is_published === false && <Badge variant="warning">Draft</Badge>}
                                        </div>
                                        <span className="caption font-mono text-tertiary">
                                            {art.date} · {art.readTime}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                        <button
                                            className="icon-btn"
                                            onClick={() => setArtForm({
                                                id: art.id,
                                                title: art.title,
                                                slug: art.slug || '',
                                                category: art.category || 'Engineering',
                                                date: art.date || '',
                                                readTime: art.readTime || '5 min read',
                                                topicsText: (art.topics || []).join(', '),
                                                excerpt: art.excerpt || '',
                                                body: art.body || '',
                                                is_published: art.is_published !== false
                                            })}
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className="icon-btn icon-btn--danger"
                                            onClick={() => handleDeleteArticle(art.id)}
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── TAB 8: CONTACT MESSAGES INBOX ── */}
                {activeTab === 'inbox' && (
                    <div className="admin-panel">
                        <div className="admin-section-header">
                            <div>
                                <h2 className="h3 font-serif" style={{ marginBottom: 'var(--space-1)' }}>
                                    Contact Inquiries Inbox
                                </h2>
                                <p className="caption text-secondary">
                                    Messages submitted through your public Contact Form are stored directly in Supabase <code>contact_messages</code> protected by Row-Level Security.
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                                {['all', 'unread', 'read', 'replied', 'archived'].map(f => (
                                    <button
                                        key={f}
                                        type="button"
                                        onClick={() => setMessageFilter(f)}
                                        className={`inbox-filter-pill ${messageFilter === f ? 'inbox-filter-pill--active' : ''}`}
                                    >
                                        {f.charAt(0).toUpperCase() + f.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {messagesLoading ? (
                            <Card padded>
                                <p className="body-sm text-secondary">Loading messages from Supabase...</p>
                            </Card>
                        ) : filteredMessages.length === 0 ? (
                            <Card padded className="text-center">
                                <Inbox size={28} className="text-tertiary" style={{ marginBottom: 'var(--space-2)' }} />
                                <p className="body-base text-secondary" style={{ margin: 0 }}>
                                    {user?.is_preview
                                        ? 'Connect your live Supabase project in .env to view incoming contact submissions.'
                                        : 'No contact inquiries match this filter yet.'}
                                </p>
                            </Card>
                        ) : (
                            <div className="admin-item-list">
                                {filteredMessages.map((msg) => (
                                    <Card key={msg.id} padded className="inbox-message-card">
                                        <div className="inbox-message-top">
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                                                    <h4 className="body-base font-medium text-ink" style={{ margin: 0 }}>
                                                        {msg.name}
                                                    </h4>
                                                    <a href={`mailto:${msg.email}`} className="caption inline-link">
                                                        &lt;{msg.email}&gt;
                                                    </a>
                                                    <Badge variant={msg.status === 'unread' ? 'warning' : msg.status === 'replied' ? 'success' : 'neutral'}>
                                                        {msg.status}
                                                    </Badge>
                                                </div>
                                                {msg.subject && (
                                                    <p className="body-sm font-medium text-gold" style={{ margin: 'var(--space-1) 0 0' }}>
                                                        Subject: {msg.subject}
                                                    </p>
                                                )}
                                            </div>
                                            <span className="caption font-mono text-tertiary">
                                                {msg.created_at ? new Date(msg.created_at).toLocaleString() : ''}
                                            </span>
                                        </div>

                                        <p className="body-sm text-ink inbox-message-body">
                                            {msg.message}
                                        </p>

                                        <div className="inbox-message-actions">
                                            <a
                                                href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject || 'Your Inquiry to Muhammad Auwal Abubakar'}`)}`}
                                                className="btn btn--primary btn--sm"
                                                onClick={() => {
                                                    if (msg.status !== 'replied') {
                                                        handleMessageStatus(msg.id, 'replied');
                                                    }
                                                }}
                                            >
                                                <Mail size={14} aria-hidden="true" />
                                                <span>Reply via Email</span>
                                            </a>

                                            {msg.status === 'unread' && (
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={() => handleMessageStatus(msg.id, 'read')}
                                                >
                                                    <Eye size={14} aria-hidden="true" />
                                                    <span>Mark Read</span>
                                                </Button>
                                            )}

                                            {msg.status !== 'archived' && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleMessageStatus(msg.id, 'archived')}
                                                >
                                                    <span>Archive</span>
                                                </Button>
                                            )}

                                            <button
                                                type="button"
                                                className="icon-btn icon-btn--danger"
                                                onClick={() => handleDeleteMessage(msg.id)}
                                                title="Delete message"
                                                style={{ marginLeft: 'auto' }}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>

            <style>{`
                .admin-dashboard-header {
                    background-color: var(--color-surface);
                    border-bottom: 1px solid var(--color-border-light);
                    padding-top: var(--space-8);
                }
                .admin-dash-top {
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    margin-bottom: var(--space-6);
                    gap: var(--space-4);
                }
                @media (min-width: 640px) {
                    .admin-dash-top {
                        flex-direction: row;
                        align-items: flex-start;
                    }
                }
                .admin-dash-actions {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: var(--space-3);
                }
                .admin-section-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    flex-wrap: wrap;
                    gap: var(--space-4);
                    margin-bottom: var(--space-6);
                }
                .status-banner {
                    display: flex;
                    align-items: center;
                    gap: var(--space-3);
                    padding: var(--space-3) var(--space-4);
                    border-radius: var(--radius-sm);
                    margin-bottom: var(--space-6);
                    font-size: var(--text-sm);
                }
                .status-banner--success {
                    background-color: rgba(39, 174, 96, 0.1);
                    color: var(--color-success);
                    border: 1px solid rgba(39, 174, 96, 0.2);
                }
                .status-banner--error {
                    background-color: rgba(192, 57, 43, 0.1);
                    color: var(--color-error);
                    border: 1px solid rgba(192, 57, 43, 0.2);
                }
                .status-banner--info {
                    background-color: var(--color-surface-alt);
                    color: var(--color-ink);
                    border: 1px solid var(--color-border);
                }
                .admin-tabs {
                    display: flex;
                    gap: var(--space-1);
                    overflow-x: auto;
                    border-bottom: 1px solid var(--color-border-light);
                }
                .admin-tab {
                    display: inline-flex;
                    align-items: center;
                    gap: var(--space-2);
                    padding: var(--space-3) var(--space-4);
                    font-size: var(--text-sm);
                    font-weight: var(--weight-medium);
                    color: var(--color-secondary);
                    background: none;
                    border: none;
                    border-bottom: 2px solid transparent;
                    cursor: pointer;
                    white-space: nowrap;
                    transition: all var(--transition-fast);
                }
                .admin-tab:hover {
                    color: var(--color-ink);
                }
                .admin-tab--active {
                    color: var(--color-ink);
                    border-bottom-color: var(--color-gold);
                }
                .admin-form-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: var(--space-4);
                }
                @media (min-width: 640px) {
                    .admin-form-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
                .full-width {
                    grid-column: 1 / -1;
                }
                .admin-checkbox-label {
                    display: inline-flex;
                    align-items: center;
                    gap: var(--space-2);
                    font-size: var(--text-sm);
                    color: var(--color-ink);
                    cursor: pointer;
                }
                .admin-skill-form {
                    display: flex;
                    flex-wrap: wrap;
                    gap: var(--space-3);
                    margin-bottom: var(--space-8);
                }
                .admin-item-list {
                    display: flex;
                    flex-direction: column;
                    gap: var(--space-3);
                }
                .admin-item-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: var(--space-4);
                }
                .icon-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 34px;
                    height: 34px;
                    border-radius: var(--radius-sm);
                    background-color: var(--color-surface-alt);
                    border: 1px solid var(--color-border-light);
                    color: var(--color-secondary);
                    cursor: pointer;
                    transition: all var(--transition-fast);
                }
                .icon-btn:hover {
                    color: var(--color-ink);
                    border-color: var(--color-border);
                }
                .icon-btn--danger:hover {
                    color: var(--color-error);
                    border-color: var(--color-error);
                    background-color: rgba(192, 57, 43, 0.05);
                }
                .skill-admin-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: var(--space-2);
                    padding: 0.25rem 0.625rem;
                    background-color: var(--color-surface);
                    border: 1px solid var(--color-border-light);
                    border-radius: var(--radius-full);
                    font-size: var(--text-sm);
                    color: var(--color-ink);
                }
                .skill-remove-btn {
                    border: none;
                    background: none;
                    cursor: pointer;
                    font-size: 1rem;
                    line-height: 1;
                    color: var(--color-tertiary);
                    padding: 0;
                }
                .skill-remove-btn:hover {
                    color: var(--color-error);
                }
                .inbox-filter-pill {
                    padding: 0.35rem 0.75rem;
                    border-radius: var(--radius-full);
                    border: 1px solid var(--color-border-light);
                    background: var(--color-surface);
                    color: var(--color-secondary);
                    font-size: var(--text-xs);
                    font-weight: var(--weight-medium);
                    cursor: pointer;
                }
                .inbox-filter-pill--active {
                    border-color: var(--color-gold);
                    color: var(--color-ink);
                    background: var(--color-gold-subtle);
                }
                .inbox-message-card {
                    display: flex;
                    flex-direction: column;
                    gap: var(--space-3);
                }
                .inbox-message-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    flex-wrap: wrap;
                    gap: var(--space-2);
                }
                .inbox-message-body {
                    white-space: pre-wrap;
                    background: var(--color-surface-alt);
                    padding: var(--space-4);
                    border-radius: var(--radius-sm);
                    border-left: 3px solid var(--color-gold);
                    margin: 0;
                    line-height: var(--leading-relaxed);
                }
                .inbox-message-actions {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: var(--space-2);
                    padding-top: var(--space-2);
                }
            `}</style>
        </div>
    );
}
