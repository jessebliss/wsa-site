/** Temporary header so a signed-out request can render /admin and surface the crash. */
export const ADMIN_DIAG_HEADER = "x-wsa-diag";
export const ADMIN_DIAG_TOKEN = "f86358d9a7395fc4cefae32beb46e8c35f3ef2482cb943d3";

export function redactDiag(message: string) {
  return message
    .replace(/postgres(?:ql)?:\/\/\S+/gi, "[db]")
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "[email]")
    .slice(0, 800);
}
