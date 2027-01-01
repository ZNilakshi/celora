/** Stops everything that makes a sound in this page, and in the previews inside it. Videos without sound keep playing. */
export function quiet(page: Document = document) {
  for (const media of page.querySelectorAll<HTMLMediaElement>("audio, video")) if (!media.muted) media.pause();
  for (const frame of page.querySelectorAll("iframe")) {
    try {
      if (frame.contentDocument) quiet(frame.contentDocument);
    } catch { /* a map or another website */ }
  }
}
