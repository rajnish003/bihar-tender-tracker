import { Tender } from '../services/api';

interface TenderCardProps {
  tender: Tender;
}

export default function TenderCard({ tender }: TenderCardProps) {
  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const publishDate = formatDate(tender.publish_date);
  const closingDate = formatDate(tender.closing_date);

  // Reverted back to standard raw URL since the backend is directly piping local files to us now!
  const pdfUrl = tender.pdf_url && tender.pdf_url !== '#' ? tender.pdf_url : 'https://eproc2.bihar.gov.in';

  return (
    <div className="tender-card animate-fade-in">
      <span className="tender-id">{tender.tender_id}</span>
      <h3 className="tender-title">{tender.title}</h3>
      <div className="tender-dept">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        </svg>
        {tender.department || "N/A"}
      </div>
      
      <div className="tender-dates" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1rem', marginBottom: '1rem' }}>
        <div className="date-box">
          <span className="date-label">Published</span>
          <span className="date-value">{publishDate}</span>
        </div>
        <div className="date-box" style={{ textAlign: 'right' }}>
          <span className="date-label">Closing Target</span>
          <span className="date-value" style={{ color: '#ef4444' }}>{closingDate}</span>
        </div>
      </div>
      
      <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-pdf">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Download Document directly
      </a>
    </div>
  );
}
