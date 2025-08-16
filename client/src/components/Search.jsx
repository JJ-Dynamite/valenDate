export default function Search() {
  const clubs = [
    {
      id: "wombkind",
      title: "WOMBKIND",
      time: "Started at 10:20 am",
      desc: "The Wombkind community explores the intersection of art, technology, and consciousness.",
      cover:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop",
      members: [32, 15, 5, 8],
    },
    {
      id: "area-51",
      title: "AREA-51",
      time: "Live now",
      desc: "Area 51 is the common name of a highly classified United States Air Force facility.",
      cover:
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1200&auto=format&fit=crop",
      members: [20, 30, 16, 40],
    },
  ];

  return (
    <div className="search-shell">
      {/* Top search bar */}
      <div className="search-bar">
        <div className="search-pill">
          <span>Design</span>
        </div>
        <button className="search-circle" aria-label="Search">
          <svg className="icon" viewBox="0 0 24 24">
            <path d="M21 20.3 16.7 16A8 8 0 1 0 16 16.7L20.3 21 21 20.3ZM4 11a7 7 0 1 1 7 7 7 7 0 0 1-7-7Z" />
          </svg>
        </button>
      </div>

      {/* Category tabs */}
      <div className="chip-tabs">
        <button className="chip">Live</button>
        <button className="chip">People</button>
        <button className="chip active">Clubs</button>
        <button className="chip">Events</button>
      </div>

      {/* Feed */}
      <div className="feed">
        {clubs.map((c) => (
          <div key={c.id} className="club-card">
            <div className="club-cover">
              <img src={c.cover} alt={c.title} />
            </div>
            <div className="club-body">
              <div className="club-title">
                <span className="live-dot">✦</span> {c.title}
              </div>
              <div className="club-desc">{c.desc}</div>
              <div className="club-footer">
                <div className="mini-avatars">
                  {c.members.map((m, i) => (
                    <img
                      key={i}
                      src={`https://i.pravatar.cc/48?img=${m}`}
                      alt="member"
                    />
                  ))}
                </div>
                <button className="btn-join">Join</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating action */}
      <button className="fab" aria-label="Add">
        <svg className="icon-lg" viewBox="0 0 24 24">
          <path d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7V4Z" />
        </svg>
      </button>
    </div>
  );
}
