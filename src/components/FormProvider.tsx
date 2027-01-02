import {
    createContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useFormikContext } from 'formik';

export type FormValidationContextValue = {
    validationFailed: boolean;
    lastErrors: Record<string, string> | undefined;
    resetFailure: () => void;
};

const FormValidationContext = createContext<
    FormValidationContextValue | undefined
>(undefined);

export function FormValidationProvider<T>({
    children,
    onValidationFail,
}: {
    children: ReactNode;
    onValidationFail?: (errors?: Record<string, string>, values?: T) => void;
}) {
    const { submitCount, isValid, isSubmitting, errors, values } =
        useFormikContext<T>();
    const lastHandled = useRef(0);

    const [validationFailed, setValidationFailed] = useState(false);
    const [lastErrors, setLastErrors] = useState<Record<string, string>>();

    useEffect(() => {
        if (submitCount > lastHandled.current && !isValid && !isSubmitting) {
            lastHandled.current = submitCount;

            const errs = errors as Record<string, string>;

            setValidationFailed(true);
            setLastErrors(errs);
            onValidationFail?.(errs, values);
        }
    }, [submitCount, isValid, isSubmitting, errors, values, onValidationFail]);

    const resetFailure = () => {
        setValidationFailed(false);
        setLastErrors(undefined);
    };

    return (
        <FormValidationContext.Provider
            value={{ validationFailed, lastErrors, resetFailure }}
        >
            {children}
        </FormValidationContext.Provider>
    );
}
