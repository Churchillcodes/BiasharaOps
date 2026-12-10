import { useCallback, useState } from 'react';

export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
    setServerError('');
  }, []);

  const setFieldValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev));
    setServerError('');
  }, []);

  const reset = useCallback(
    (nextValues = initialValues) => {
      setValues(nextValues);
      setErrors({});
      setServerError('');
    },
    [initialValues]
  );

  const handleSubmit = useCallback(
    (onSubmit) => async (e) => {
      e.preventDefault();
      setServerError('');
      if (validate) {
        const nextErrors = validate(values) || {};
        if (Object.keys(nextErrors).length > 0) {
          setErrors(nextErrors);
          return;
        }
      }
      setSubmitting(true);
      try {
        await onSubmit(values);
      } catch (err) {
        setServerError(err?.message || 'Unable to save changes');
      } finally {
        setSubmitting(false);
      }
    },
    [validate, values]
  );

  return {
    values,
    errors,
    submitting,
    serverError,
    setErrors,
    setServerError,
    handleChange,
    setFieldValue,
    reset,
    handleSubmit,
  };
}
