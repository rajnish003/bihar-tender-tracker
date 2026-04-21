import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="hero animate-fade-in">
      <h1>
        Track Bihar Government <br/>
        <span>Tenders in Realtime</span>
      </h1>
      <p>
        Stay ahead of the competition. Our automated engine scrapes the Bihar e-Procurement portal and pushes active tenders directly to your secure dashboard.
      </p>
      <Link href="/tenders" className="btn-primary">
        View Active Tenders
      </Link>
    </div>
  );
}
