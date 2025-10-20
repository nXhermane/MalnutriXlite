import { DependencyList, useCallback, useEffect, useState } from "react";

export function useAsync<T>(fetchingFn: () => Promise<T>, deps: DependencyList) {
    const [loading, setLoading] = useState<boolean>(false);
    const [sucess, setSucess] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<T | undefined>();
    const reset = () => {
        setLoading(false);
        setSucess(false);
        setError(null);
        setData(undefined)
    }
    const fn = useCallback(async () => {
        setLoading(true)
        setData(undefined)
        setError(null);
        setSucess(false)
        try {
            const result = await fetchingFn();
            setData(result);
            setSucess(true)
        } catch (e: any) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }, [fetchingFn, ...deps])

    return { error, onError: !!error, onLoading: loading, data, handle: fn, onSucess: sucess,reset };
}