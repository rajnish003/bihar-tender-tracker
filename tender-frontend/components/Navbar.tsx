import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">
        Bihar Tender Tracker
      </Link>
      <div className="navbar-links">
        <Link href="/">Home</Link>
        <Link href="/tenders">Live Feed</Link>
      </div>
    </nav>
  );
}
