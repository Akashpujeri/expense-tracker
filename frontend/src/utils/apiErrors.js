export function getApiErrorMessage(data, fallback = 'Something went wrong') {
  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  if (data.username?.[0]) return data.username[0]
  if (data.email?.[0]) return data.email[0]
  if (data.password?.[0]) return data.password[0]
  if (data.non_field_errors?.[0]) return data.non_field_errors[0]
  return fallback
}
