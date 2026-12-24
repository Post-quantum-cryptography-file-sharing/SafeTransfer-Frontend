export type PreviewKind = 'image' | 'pdf' | 'video' | 'audio' | 'text';

const byExt: Record<string, PreviewKind> = {
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', bmp: 'image', svg: 'image',
  pdf: 'pdf', mp4: 'video', webm: 'video', mp3: 'audio', wav: 'audio', ogg: 'audio',
  txt: 'text', md: 'text', csv: 'text', json: 'text', log: 'text',
};

export function getPreviewKind(fileName: string): PreviewKind | null {
  return byExt[fileName.split('.').pop()?.toLowerCase() ?? ''] ?? null;
}
