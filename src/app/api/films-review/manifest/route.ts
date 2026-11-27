// LOCAL REVIEW ONLY: mirrors the app API's GET /intro-videos/manifest with unpublished languages shown.
// Returns 404 in production and whenever FILMS_REVIEW_BUNDLE / FILMS_REVIEW_MEDIA_URL are not set.
import { reviewEnabled, reviewManifest } from "@/lib/films/reviewBundle";

const LANG = /^[a-z]{2,3}(-[A-Z]{2})?$/;

export async function GET(request: Request) {
  if (!reviewEnabled()) return new Response("Not found", { status: 404 });
  const lang = new URL(request.url).searchParams.get("lang") ?? "en";
  return Response.json(reviewManifest(LANG.test(lang) ? lang : "en"));
}
