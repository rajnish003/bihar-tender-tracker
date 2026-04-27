import axios from 'axios';

export interface Tender {
    tender_id: string;
    title: string;
    department?: string;
    publish_date: string;
    closing_date: string;
    pdf_url?: string;
}

export const fetchTendersAPI = async (category?: string): Promise<Tender[]> => {
    const url = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api';
    try {
        const query = category ? `?category=${category}` : '';
        const res = await axios.get(`${url}/tenders${query}`);
        return res.data?.data || [];
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch backend data');
    }
};
