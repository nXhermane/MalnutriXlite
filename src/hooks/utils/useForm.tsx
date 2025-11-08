import { FormHandler, FormSchema } from '@/components/custom';
import { useToast } from '@/src/context';
import {
  DependencyList,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
export interface UseFormArgs<T> {
  submitFn: (data: T) => Promise<void>;
  deps?: DependencyList;
}
export function useForm<T extends FormSchema, FormData = any>(
  args: UseFormArgs<FormData>
) {
  const [onSucess, setOnSucess] = useState<boolean>(false);
  const [onError, setOnError] = useState<boolean>(false);
  const [onSubmit, setOnSubmit] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const formRef = useRef<FormHandler<T>>(null);
  const reset = () => {
    setError(null);
    setOnSucess(false);
    setOnSubmit(false);
  };
  const submit = useCallback(async () => {
    setError(null);
    setOnSucess(false);
    setOnSubmit(true);
    try {
      const data = await formRef.current?.submit();
      if (data) {
        await args.submitFn(data as FormData);
        setOnSucess(true);
      } else {
        setError('Erreur lors de la validation du formulaire.');
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setOnSubmit(false);
    }
  }, [formRef, args.submitFn, ...(args?.deps || [])]);
  useEffect(() => {
    setOnError(!!error);
    if (error) {
      toast.show('Error', 'Erreur de soumission', error, 'top');
    }
  }, [error]);
  return {
    onError,
    onSubmit,
    onSucess,
    handleSubmit: submit,
    formRef,
    reset,
  };
}
