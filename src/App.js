import React, { useState } from 'react';

export default function App() {
  const [q, setQ] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = async (e) => {
    e && e.preventDefault();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=20`);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      setBooks(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const shortDesc = (text) => {
    if (!text) return 'No description available.';
    const trimmed = text.replace(/<[^>]+>/g, ''); // remove HTML
    if (trimmed.length <= 220) return trimmed;
    // return ~2-4 lines worth (approx 200 chars) ending at last full sentence if possible
    const slice = trimmed.slice(0, 220);
    const lastPeriod = slice.lastIndexOf('. ');
    return (lastPeriod > 80 ? slice.slice(0, lastPeriod+1) : slice) + '…';
  };

  return (
    <div className="wrap">
      <h1>Book Finder (Simple)</h1>
      <form className="search" onSubmit={search}>
        <input
          placeholder="Search by title, author, or ISBN"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {loading && <div className="msg">Loading…</div>}
      {error && <div className="msg error">Error: {error}</div>}

      <div className="grid">
        {books.map(b => {
          const info = b.volumeInfo || {};
          const thumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
          const authors = info.authors ? info.authors.join(', ') : 'Unknown author';
          return (
            <div className="item" key={b.id}>
              <div className="left">
                {thumb ? <img src={thumb} alt={info.title} /> : <div className="placeholder">No Cover</div>}
              </div>
              <div className="right">
                <div className="title">{info.title || 'Untitled'}</div>
                <div className="author">{authors}</div>
                <div className="desc">{shortDesc(info.description)}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="footer">Simple Book Finder • Uses Google Books API</div>
    </div>
  );
}
