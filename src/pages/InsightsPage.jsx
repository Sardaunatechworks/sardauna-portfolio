import { useState } from 'react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { usePortfolio } from '../hooks/usePortfolio';
import { useSEO } from '../hooks/useSEO';
import { BookOpen, Clock, Calendar, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

export default function InsightsPage() {
    useSEO({
        title: 'Insights & Perspectives | Muhammad Auwal Abubakar',
        description: 'Reflections and articles on technology entrepreneurship, digital systems architecture, and community empowerment in Africa.'
    });

    const { articles: rawArticles } = usePortfolio();
    const articles = (rawArticles || []).filter(a => a.is_published !== false);
    const [expandedSlug, setExpandedSlug] = useState(null);

    const toggleArticle = (key) => {
        setExpandedSlug(prev => (prev === key ? null : key));
    };

    return (
        <div className="insights-page">
            <header className="page-header bg-surface-alt">
                <div className="container">
                    <span className="eyebrow text-gold" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>
                        THOUGHTS &amp; PERSPECTIVES
                    </span>
                    <h1 className="h1 font-serif" style={{ marginBottom: 'var(--space-4)' }}>
                        Essays &amp; Technical Insights
                    </h1>
                    <p className="body-lg text-secondary" style={{ maxWidth: '720px' }}>
                        Reflections on product engineering, operational leadership, technology policy in Northern Nigeria, and cultivating developer communities.
                    </p>
                </div>
            </header>

            <div className="container" style={{ padding: 'var(--space-16) var(--space-4)' }}>
                <div className="articles-list">
                    {articles.map((article, idx) => {
                        const key = article.slug || article.id || idx;
                        const isExpanded = expandedSlug === key;
                        const paragraphs = (article.body || '')
                            .split(/\n\s*\n/)
                            .map(p => p.trim())
                            .filter(Boolean);

                        return (
                            <article key={key} className="article-entry">
                                <Card padded hoverable>
                                    <div className="article-entry__meta">
                                        <Badge variant="accent">{article.category}</Badge>
                                        <div className="article-entry__time-info caption text-tertiary">
                                            {article.date && (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                    <Calendar size={12} aria-hidden="true" />
                                                    {article.date}
                                                </span>
                                            )}
                                            {article.date && article.readTime && <span>·</span>}
                                            {article.readTime && (
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                    <Clock size={12} aria-hidden="true" />
                                                    {article.readTime}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <h2 className="article-entry__title h2 font-serif">
                                        {article.title}
                                    </h2>

                                    <p className="body-base text-secondary article-entry__excerpt">
                                        {article.excerpt}
                                    </p>

                                    {isExpanded && paragraphs.length > 0 && (
                                        <div className="article-entry__body">
                                            {paragraphs.map((para, pIdx) => (
                                                <p key={pIdx} className="body-base text-ink" style={{ marginBottom: 'var(--space-4)', lineHeight: 'var(--leading-relaxed)' }}>
                                                    {para}
                                                </p>
                                            ))}
                                        </div>
                                    )}

                                    <div className="article-entry__footer">
                                        <div className="article-entry__tags">
                                            {(article.topics || []).map((t, tIdx) => (
                                                <span key={tIdx} className="caption font-mono text-tertiary">
                                                    #{t.toLowerCase().replace(/\s+/g, '-')}
                                                </span>
                                            ))}
                                        </div>

                                        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                                            {paragraphs.length > 0 && (
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={() => toggleArticle(key)}
                                                >
                                                    <span>{isExpanded ? 'Collapse Essay' : 'Read Full Essay'}</span>
                                                    {isExpanded ? (
                                                        <ChevronUp size={14} aria-hidden="true" />
                                                    ) : (
                                                        <ChevronDown size={14} aria-hidden="true" />
                                                    )}
                                                </Button>
                                            )}

                                            <Button to="/contact" variant="ghost" size="sm">
                                                <span>Discuss This Topic</span>
                                                <ArrowRight size={14} aria-hidden="true" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </article>
                        );
                    })}
                </div>

                <div className="newsletter-card" style={{ marginTop: 'var(--space-16)' }}>
                    <Card padded className="bg-surface-alt text-center">
                        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                            <BookOpen size={28} className="text-gold" style={{ marginBottom: 'var(--space-3)' }} aria-hidden="true" />
                            <h3 className="h3 font-serif" style={{ marginBottom: 'var(--space-2)' }}>
                                Looking for Technical Writing or Panel Contributions?
                            </h3>
                            <p className="body-sm text-secondary" style={{ marginBottom: 'var(--space-6)' }}>
                                Muhammad contributes perspectives on digital adoption, tech startups in Northern Nigeria, and software development methodologies.
                            </p>
                            <Button to="/contact" variant="primary" size="md">
                                Inquire for Guest Commentary
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>

            <style>{`
                .articles-list {
                    display: flex;
                    flex-direction: column;
                    gap: var(--space-8);
                    max-width: 860px;
                    margin: 0 auto;
                }
                .article-entry__meta {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: var(--space-3);
                    flex-wrap: wrap;
                    gap: var(--space-2);
                }
                .article-entry__time-info {
                    display: flex;
                    align-items: center;
                    gap: var(--space-2);
                }
                .article-entry__title {
                    font-size: var(--text-2xl);
                    margin-bottom: var(--space-3);
                    color: var(--color-ink);
                    line-height: var(--leading-snug);
                }
                .article-entry__excerpt {
                    margin-bottom: var(--space-6);
                    line-height: var(--leading-relaxed);
                }
                .article-entry__body {
                    margin-bottom: var(--space-6);
                    padding: var(--space-5);
                    background-color: var(--color-surface-alt);
                    border-left: 3px solid var(--color-gold);
                    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
                }
                .article-entry__body p:last-child {
                    margin-bottom: 0 !important;
                }
                .article-entry__footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: var(--space-4);
                    padding-top: var(--space-4);
                    border-top: 1px solid var(--color-border-light);
                }
                .article-entry__tags {
                    display: flex;
                    flex-wrap: wrap;
                    gap: var(--space-3);
                }
            `}</style>
        </div>
    );
}
