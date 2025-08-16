export default function Notifications({ onBack, hideHeader = false }) {
  const sections = [
    {
      title: "Today",
      items: [
        {
          id: 1,
          name: "Jenny Wilson",
          text: "Set a Request.",
          actions: "request",
        },
        { id: 2, name: "Cody", text: "Like your post." },
        { id: 3, name: "Carla_fisher", text: "Mentioned you in a post." },
      ],
    },
    {
      title: "Yesterday",
      items: [
        { id: 4, name: "katie_ber", text: "Mentioned you in a post." },
        {
          id: 5,
          name: "annette_fritsch",
          text: "Sent a Request.",
          actions: "request",
        },
      ],
    },
    {
      title: "November 03,2025",
      items: [
        { id: 6, name: "Lily", text: "Like your post." },
        {
          id: 7,
          name: "Jenny Wilson",
          text: "Set a Request.",
          actions: "request",
        },
      ],
    },
  ];

  return (
    <div className="notif">
      {!hideHeader && (
        <div className="notif-header">
          <button className="notif-back" onClick={onBack} aria-label="Back">
            <svg className="icon" viewBox="0 0 24 24">
              <path
                d="M15 19 8 12l7-7"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="notif-title">Notification</div>
          <div className="notif-requests">68 Requests</div>
        </div>
      )}

      {sections.map((s) => (
        <div key={s.title} className="notif-section">
          <div className="notif-section-title">{s.title}</div>
          <div className="notif-list">
            {s.items.map((it) => (
              <div key={it.id} className="notif-item">
                <div className="notif-avatar" />
                <div className="notif-body">
                  <div className="notif-name">{it.name}</div>
                  <div className="notif-text">{it.text}</div>
                </div>
                {it.actions === "request" ? (
                  <div className="seg">
                    <button className="seg-btn">Accept</button>
                    <button className="seg-btn">Decline</button>
                  </div>
                ) : (
                  <div className="notif-mini-avatar" />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
