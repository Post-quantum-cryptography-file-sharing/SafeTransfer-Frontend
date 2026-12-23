export function buildShareUrl(linkId: string, secret: string): string {
  return `${window.location.origin}/s/${linkId}#${secret}`;
}
