export function splitApiError(error, fields) {
  const fieldErrors = {};
  const leftovers = [];

  for (const { field, message } of error.errors ?? []) {
    if (fields.includes(field) && !fieldErrors[field]) {
      fieldErrors[field] = message;
    } else {
      leftovers.push(message);
    }
  }

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  return {
    fieldErrors,
    formError: hasFieldErrors ? (leftovers[0] ?? "") : error.message,
  };
}