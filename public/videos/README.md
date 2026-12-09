# Original Property Videos

Place your original property videos in this folder.

## Add a video
1. Copy your video file here (MP4 recommended, H.264 for best browser support).
   - Example: `public/videos/property-one.mp4`
2. (Optional) Add a poster image here (JPG/WebP).
   - Example: `public/videos/property-one-poster.jpg`
3. Edit `src/data/videos.ts` and add an entry:

```ts
{
  id: "vid-3",
  title: "My Property Walkthrough",
  description: "Short description.",
  src: "/videos/my-video.mp4",
  thumbnail: "/videos/my-video-poster.jpg", // optional
  propertyId: "prop_01", // optional: show on that property page
  featured: true, // optional: show on homepage
}
```
4. Save and refresh/redeploy.

## Replace a video
- Replace the MP4 file in `public/videos/` (keep the same filename), or update `src` in `src/data/videos.ts`.

## Remove a video
- Delete its entry from `src/data/videos.ts` (and optionally delete the file from `public/videos/`).

## Notes
- Keep filenames simple (no spaces).
- The player preserves the original video aspect ratio.
- Do not commit very large files unless your hosting/Git LFS setup supports them.
