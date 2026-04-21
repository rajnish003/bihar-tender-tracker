"use client";
import useFetchTenders from '../../hooks/useFetchTenders';
import TenderCard from '../../components/TenderCard';

export default function TendersPage() {
    const { tenders, loading, error } = useFetchTenders();

    return (
        <div className="animate-fade-in">
            <h1 className="page-title">Active Tenders Live Feed</h1>
            
            {loading && <div className="loader"></div>}
            
            {error && (
                <div style={{ color: '#ef4444', textAlign: 'center', margin: '2rem 0', fontWeight: 'bold' }}>
                    Warning: Cannot connect to MySQL Backend at localhost:3000. 
                    <br/><br/><small>Error: {error}</small>
                </div>
            )}
            
            {!loading && !error && tenders.length === 0 && (
                <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '3rem' }}>
                    No tenders available from database. Make sure your background scraper is actively pulling data!
                </div>
            )}
            
            <div className="tenders-grid">
                {tenders.map((tender, i) => (
                    <TenderCard key={i} tender={tender} />
                ))}
            </div>
        </div>
    );
}
