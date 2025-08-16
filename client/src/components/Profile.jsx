export default function Profile() {
  return (
    <div className="container">
      <div className="toolbar">
        <div className="heading">Profile</div>
      </div>
      <div className="card">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              background: "rgba(255,255,255,0.06)",
            }}
          />
          <div>
            <div className="heading" style={{ fontSize: 16 }}>
              Your Name
            </div>
            <div className="subtle">@username</div>
          </div>
        </div>
      </div>
    </div>
  );
}
