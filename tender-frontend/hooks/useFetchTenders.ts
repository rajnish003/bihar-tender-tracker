"use client";
import { useState, useEffect } from 'react';
import { fetchTendersAPI, Tender } from '../services/api';

export default function useFetchTenders() {
    const [tenders, setTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadTenders = async () => {
            try {
                const data = await fetchTendersAPI();
                setTenders(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        loadTenders();
    }, []);

    return { tenders, loading, error };
}
