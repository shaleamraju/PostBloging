import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './blog.css';

const API_ROOT = import.meta.env.VITE_API_URL || 'https://postbloging.onrender.com';
const API_POSTS = `${API_ROOT}/api/posts`;
const CATEGORIES = ['Technology', 'Lifestyle', 'Business', 'Travel', 'Food', 'Health', 'Education', 'Entertainment'];

function requestOptions(token, options = {}) {
  return { ...options, headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` } };
}

function displayDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? '' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function readTime(content = '') {
  return `${Math.max(1, Math.ceil(content.trim().split(/\s+/).filter(Boolean).length / 200))} min read`;
}

export default function BlogModule() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName') || 'Writer';
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All stories');
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [image, setImage] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_POSTS);
      if (!response.ok) throw new Error('Stories are taking a little longer to load. Please try again.');
      const data = await response.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the blog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const visiblePosts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return posts.filter((post) => {
      const matchesCategory = categoryFilter === 'All stories' || post.category === categoryFilter;
      const text = `${post.title || ''} ${post.content || ''} ${post.author || ''}`.toLocaleLowerCase();
      return matchesCategory && (!term || text.includes(term));
    });
  }, [posts, search, categoryFilter]);

  function clearEditor() {
    setTitle('');
    setContent('');
    setCategory(CATEGORIES[0]);
    setImage(null);
    setEditingId(null);
  }

  function startNewPost() {
    if (!token) return navigate('/auth');
    clearEditor();
    setEditorOpen(true);
    setNotice('');
  }

  function startEdit(post) {
    if (!token) return navigate('/auth');
    setTitle(post.title || '');
    setContent(post.content || '');
    setCategory(post.category || CATEGORIES[0]);
    setEditingId(post._id);
    setImage(null);
    setEditorOpen(true);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitPost(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    const form = new FormData();
    form.append('title', title.trim());
    form.append('content', content.trim());
    form.append('category', category);
    if (image) form.append('image', image);
    try {
      const response = await fetch(`${API_POSTS}${editingId ? `/${editingId}` : ''}`, requestOptions(token, {
        method: editingId ? 'PUT' : 'POST', body: form,
      }));
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Your story could not be saved.');
      clearEditor();
      setEditorOpen(false);
      setNotice(editingId ? 'Story updated.' : 'Your story is published.');
      await fetchPosts();
    } catch (requestError) {
      setNotice(requestError.message || 'Your story could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(postId) {
    if (!window.confirm('Delete this story? This can’t be undone.')) return;
    try {
      const response = await fetch(`${API_POSTS}/${postId}`, requestOptions(token, { method: 'DELETE' }));
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'The story could not be deleted.');
      setPosts((current) => current.filter((post) => post._id !== postId));
      setNotice('Story deleted.');
    } catch (requestError) {
      setNotice(requestError.message || 'The story could not be deleted.');
    }
  }

  async function likePost(postId) {
    if (!token) return navigate('/auth');
    try {
      const response = await fetch(`${API_POSTS}/${postId}/like`, requestOptions(token, { method: 'POST' }));
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'The like could not be saved.');
      setPosts((current) => current.map((post) => post._id === postId ? { ...post, likes: result.likes } : post));
    } catch (requestError) {
      setNotice(requestError.message || 'The like could not be saved.');
    }
  }

  function logout() {
    ['token', 'userName', 'userId'].forEach((key) => localStorage.removeItem(key));
    navigate('/auth', { replace: true });
  }

  return (
    <main className="blog-page">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Postblog home">postblog<span>.</span></a>
        <div className="header-actions">
          {token ? <><span className="user-greeting">Hello, {userName}</span><button className="text-button" type="button" onClick={logout}>Sign out</button></> : <button className="text-button" type="button" onClick={() => navigate('/auth')}>Sign in</button>}
        </div>
      </header>

      <section className="welcome-section">
        <p className="eyebrow">A community of curious minds</p>
        <div className="welcome-row">
          <div>
            <h1>Ideas worth sharing.</h1>
            <p className="welcome-copy">Notes, stories, and perspectives from our community.</p>
          </div>
          <button className="primary-button new-story-button" type="button" onClick={editorOpen ? () => setEditorOpen(false) : startNewPost}>
            {editorOpen ? 'Close editor' : '＋ Write a story'}
          </button>
        </div>
      </section>

      {editorOpen && (
        <section className="editor-panel" aria-labelledby="editor-title">
          <div className="editor-heading">
            <div><p className="eyebrow">Your words, your way</p><h2 id="editor-title">{editingId ? 'Edit your story' : 'Write a story'}</h2></div>
            <button className="icon-button" type="button" aria-label="Close editor" onClick={() => { setEditorOpen(false); clearEditor(); }}>×</button>
          </div>
          <form className="editor-form" onSubmit={submitPost}>
            <label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength="160" placeholder="Give your story a title" required /></label>
            <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="content-label">Your story<textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength="20000" rows="8" placeholder="Start with an idea…" required /></label>
            <label className="image-field">Cover image <span>Optional · JPG, PNG or WebP, up to 5 MB</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setImage(event.target.files?.[0] || null)} /></label>
            {image && <p className="selected-image">Selected: {image.name}</p>}
            <div className="editor-actions"><button className="text-button" type="button" onClick={() => { setEditorOpen(false); clearEditor(); }}>Cancel</button><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish story'}</button></div>
          </form>
        </section>
      )}

      {notice && <p className="notice" role="status">{notice}</p>}

      <section className="story-section" aria-labelledby="stories-title">
        <div className="section-heading"><div><p className="eyebrow">The latest</p><h2 id="stories-title">Community stories</h2></div><span className="story-count">{visiblePosts.length} {visiblePosts.length === 1 ? 'story' : 'stories'}</span></div>
        <div className="story-tools">
          <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search stories" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stories" /></label>
          <select aria-label="Filter by category" className="category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option>All stories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        {loading ? <div className="empty-state">Gathering the latest stories…</div> : error ? (
          <div className="empty-state error-state"><p>{error}</p><button className="text-button" type="button" onClick={fetchPosts}>Try again</button></div>
        ) : visiblePosts.length === 0 ? (
          <div className="empty-state"><h3>{search || categoryFilter !== 'All stories' ? 'No stories found.' : 'The first story is yours.'}</h3><p>{search || categoryFilter !== 'All stories' ? 'Try a different search or category.' : 'Share something you’ve been thinking about.'}</p>{!search && categoryFilter === 'All stories' && <button className="text-button" type="button" onClick={startNewPost}>Write the first story →</button>}</div>
        ) : (
          <div className="story-list">
            {visiblePosts.map((post) => {
              const isOwner = Boolean(userId && post.ownerId && String(post.ownerId) === userId);
              return (
                <article className="story-card" key={post._id}>
                  {post.imageUrl && <img className="story-cover" src={post.imageUrl} alt="" loading="lazy" />}
                  <div className="story-card-body">
                    <div className="story-meta"><span>{post.category || 'Uncategorized'}</span><span>{displayDate(post.createdAt)}</span></div>
                    <h3>{post.title}</h3>
                    <p className="story-author">By {post.author || 'Community member'}</p>
                    <p className="story-excerpt">{post.content}</p>
                    <div className="story-footer"><span>{readTime(post.content)}</span><button className="like-button" type="button" onClick={() => likePost(post._id)} aria-label={`Like ${post.title}`}>♡ <span>{post.likes || 0}</span></button></div>
                  </div>
                  {isOwner && <div className="story-actions"><button className="text-button" type="button" onClick={() => startEdit(post)}>Edit</button><button className="text-button danger-link" type="button" onClick={() => deletePost(post._id)}>Delete</button></div>}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <footer className="site-footer">Made for thoughtful stories.</footer>
    </main>
  );
}
