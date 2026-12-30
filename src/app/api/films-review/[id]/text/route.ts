// LOCAL REVIEW ONLY: mirrors the app API's GET /intro-videos/:id/text with unpublished languages shown.
// Returns 404 in production and whenever FILMS_REVIEW_BUNDLE / FILMS_REVIEW_MEDIA_URL are not set.
import { reviewEnabled, reviewText } from "@/lib/films/reviewBundle";

const LANG = /^[a-z]{2,3}(-[A-Z]{2})?$/;
const VIDEO = /^(0[1-9]|1[0-3])$/; // films 01-13 (12 = the App Manual, 13 = the How-To guides)

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!reviewEnabled()) return new Response("Not found", { status: 404 });
  const { id } = await params;
  const lang = new URL(request.url).searchParams.get("lang") ?? "en";
  if (!VIDEO.test(id)) return new Response("Not found", { status: 404 });
  const text = reviewText(id, LANG.test(lang) ? lang : "en");
  return text ? Response.json(text) : new Response("Not found", { status: 404 });
}
