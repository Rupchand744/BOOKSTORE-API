import { HttpErrorResponse } from '@angular/common/http';

/** Maps backend RFC 9457 problem responses to a short user-facing message. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Cannot reach the server.';
    const detail = (err.error as { detail?: string } | null)?.detail;
    if (detail) return detail;
    switch (err.status) {
      case 400: return 'Invalid request. Please check the entered values.';
      case 401: return 'Please sign in.';
      case 403: return 'You do not have permission to do that.';
      case 404: return 'Not found.';
      case 409: return 'Request conflicts with existing data.';
    }
  }
  return 'Something went wrong. Please try again.';
}
