export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <h1>TaskFlow MERN</h1>
      {user && (
        <div className="nav-right">
          <span>Hi, {user.name}</span>
          <button onClick={onLogout} className="btn-secondary">Logout</button>
        </div>
      )}
    </header>
  );
}
