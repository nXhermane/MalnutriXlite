import { DependencyList, useCallback, useEffect, useState } from "react";

export function useAsyncData<T>(fetchingFn: () => Promise<T>,deps:DependencyList) {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<T | undefined>();
    const fn = useCallback(async () => {
        setLoading(true)
        setData(undefined)
        setError(null);
        try {
            const result = await fetchingFn();
            setData(result);
        } catch (e: any) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }, [fetchingFn,...deps])
    useEffect(() => {
        fn();
    }, [fn])

    return { error, onError: !!error, onLoading: loading, data,refresh: fn };
}