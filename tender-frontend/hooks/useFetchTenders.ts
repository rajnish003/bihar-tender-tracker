"use client";
import { useState, useEffect } from 'react';
import { fetchTendersAPI, Tender } from '../services/api';

export default function useFetchTenders(category?: string) {
    const [tenders, setTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadTenders = async () => {
            setLoading(true);
            try {
                const data = await fetchTendersAPI(category);
                setTenders(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        loadTenders();
    }, [category]);

    return { tenders, loading, error };
}
