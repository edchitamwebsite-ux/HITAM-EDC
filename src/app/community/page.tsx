'use client';

import * as React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Users, Search, MessageSquare, Heart, Plus, Share2, Clock } from 'lucide-react';
import { MaskedReveal, MagneticButton } from '@/components/motion/MotionPrimitives';

interface Post {
  id: string;
  author: string;
  role: string;
  category: string;
  title: string;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: string;
}

const INITIAL_POSTS: Post[] = [];

export default function CommunityPage() {
  const [posts, setPosts] = React.useState<Post[]>(INITIAL_POSTS);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('edc_community_posts');
      if (saved) setPosts(JSON.parse(saved));
    } catch {}
  }, []);
  const [selectedCat, setSelectedCat] = React.useState<string>('All');
  const [searchQuery, setSearchQuery] = React.useState<string>('');

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newAuthor, setNewAuthor] = React.useState('');
  const [newCategory, setNewCategory] = React.useState('Ideation');
  const [newContent, setNewContent] = React.useState('');
  const [newTags, setNewTags] = React.useState('');

  const categories = ['All', 'Co_Founder_Hunt', 'Ideation', 'Tech_Stack', 'Funding', 'Feedback'];

  const filtered = posts.filter((post) => {
    const matchesCat = selectedCat === 'All' || post.category === selectedCat;
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleLike = (id: string) => {
    const updated = posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p));
    setPosts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('edc_community_posts', JSON.stringify(updated));
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent || !newAuthor) return;

    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: newAuthor,
      role: 'Student Innovator (HITAM)',
      category: newCategory,
      title: newTitle,
      content: newContent,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      likes: 1,
      comments: 0,
      createdAt: 'Just now',
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('edc_community_posts', JSON.stringify(updated));
    }
    setIsModalOpen(false);
    setNewTitle('');
    setNewContent('');
    setNewAuthor('');
    setNewTags('');
  };

  return (
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen pb-16">
      <PageHeader
        eyebrow="HITAM Student Innovation Forum"
        title="Founder & Builder Community"
        description="Connect with co-founders, post engineering blockers, share grant opportunities, and collaborate across HITAM departments."
        actions={
          <MagneticButton>
            <Button variant="white-primary" size="md" onClick={() => setIsModalOpen(true)} className="text-xs gap-1.5">
              <Plus className="h-4 w-4 text-[#65A88A]" />
              Start a Discussion
            </Button>
          </MagneticButton>
        }
      >
        <div className="mt-8 pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-white text-[#15191A]'
                    : 'bg-[#15191A]/60 border border-white/15 text-white/80 hover:text-white'
                }`}
              >
                {cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/50" />
            <input
              type="text"
              placeholder="Search discussions or creators..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#15191A] border border-white/20 rounded-full text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#65A88A] font-mono"
            />
          </div>
        </div>
      </PageHeader>

      <section className="py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {filtered.length > 0 ? (
            filtered.map((post, idx) => (
              <MaskedReveal key={post.id} delay={0.04 * idx}>
                <Card className="border-[#15191A]/10 bg-white p-6 space-y-4 hover:border-[#65A88A] transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-[#102F35] text-white font-semibold text-xs flex items-center justify-center">
                        {post.author
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-[#15191A] leading-tight">{post.author}</h4>
                        <p className="text-[11px] font-mono text-[#424B4D]">{post.role}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant="teal" className="text-[10px]">
                        {post.category.replace(/_/g, ' ')}
                      </Badge>
                      <span className="text-[11px] font-mono text-[#424B4D] flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#65A88A]" />
                        {post.createdAt}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-[#15191A] font-heading">{post.title}</h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#424B4D] leading-relaxed">{post.content}</p>
                  </div>

                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-0.5 rounded-full bg-[#F5F2E9] border border-[#15191A]/10 text-[10px] font-mono text-[#15191A]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#15191A]/10 flex items-center justify-between text-xs text-[#424B4D]">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleLike(post.id)}
                        className="flex items-center gap-1.5 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Heart className="h-4 w-4" />
                        <span>{post.likes}</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <MessageSquare className="h-4 w-4 text-[#65A88A]" />
                        <span>{post.comments} comments</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => alert('Discussion link copied to clipboard!')}
                      className="flex items-center gap-1 hover:text-[#15191A] transition-colors cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Share</span>
                    </button>
                  </div>
                </Card>
              </MaskedReveal>
            ))
          ) : (
            <div className="bg-white border border-dashed border-[#15191A]/20 rounded-2xl p-10 text-center max-w-lg mx-auto space-y-3 shadow-card">
              <Users className="h-8 w-8 text-[#65A88A] mx-auto" />
              <h3 className="text-base font-semibold text-[#15191A] font-heading">
                No Community Discussions Yet
              </h3>
              <p className="text-xs text-[#424B4D] leading-relaxed">
                Start a discussion to find co-founders, ask prototyping questions, or share opportunities with fellow students.
              </p>
              <div className="pt-2">
                <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
                  Start a Discussion
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="md" surface="dark">
        <div>
          <div className="mb-4 border-b border-white/10 pb-3">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#65A88A]/15 border border-[#65A88A]/35 text-[10px] font-mono text-[#65A88A] mb-1.5">
              Campus Discourse
            </span>
            <h3 className="text-lg font-semibold text-white font-heading">Start a Discussion</h3>
            <p className="text-xs text-[#F5F2E9]/75 mt-0.5">
              Engage with other student founders, faculty mentors, and maker leads.
            </p>
          </div>

          <form onSubmit={handleCreatePost} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-white/90 block mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="e.g. Student Innovator"
                className="w-full px-3 py-2 bg-[#15191A] border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#65A88A]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/90 block mb-1">Category *</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#15191A] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#65A88A]"
              >
                <option value="Co_Founder_Hunt">Co-Founder Hunt</option>
                <option value="Ideation">Ideation &amp; Concept</option>
                <option value="Tech_Stack">Tech Stack &amp; Hardware</option>
                <option value="Funding">Funding &amp; Grants</option>
                <option value="Feedback">Product Feedback</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-white/90 block mb-1">Discussion Topic / Title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="What do you want to collaborate on?"
                className="w-full px-3 py-2 bg-[#15191A] border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#65A88A]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/90 block mb-1">Details &amp; Message *</label>
              <textarea
                rows={4}
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Share context, technical requirements, or meeting schedule..."
                className="w-full px-3 py-2 bg-[#15191A] border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#65A88A]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/90 block mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="e.g. Flutter, IoT, Grant, Pitch"
                className="w-full px-3 py-2 bg-[#15191A] border border-white/15 rounded-xl text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#65A88A]"
              />
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <Button type="button" variant="outline-dark" size="sm" onClick={() => setIsModalOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" variant="white-primary" size="sm" className="text-xs">
                Post Discussion
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
