/**
 * Puts YouTube's player in the place of a video's button, once someone taps it. Nothing is asked of YouTube before that.
 * `beforePlaying` runs on the tap. The function that comes back takes the player away again, if it is there.
 */
export function playOnTap(video: HTMLElement, beforePlaying?: () => void): () => void {
  const screen = video.querySelector<HTMLElement>('.lesson-screen')!;
  const button = screen.querySelector('button')!;
  button.addEventListener('click', () => {
    beforePlaying?.();
    const player = document.createElement('iframe');
    const settings = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', hl: video.dataset.language! });
    // Shows the captions from the start, if the video has them in this language.
    if (video.dataset.captions) {
      settings.set('cc_load_policy', '1');
      settings.set('cc_lang_pref', video.dataset.captions);
    }
    // YouTube's address that keeps no cookies until the video plays. public/_headers allows this one only.
    player.src = `https://www.youtube-nocookie.com/embed/${video.dataset.video}?${settings}`;
    player.title = video.dataset.title!;
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    // YouTube refuses to play (error 153) if it can't see which site asks.
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.replaceChildren(player);
    player.focus();
  });
  video.hidden = false;
  return () => {
    if (!button.isConnected) screen.replaceChildren(button);
  };
}
