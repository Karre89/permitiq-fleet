import { notFound } from "next/navigation";

/**
 * This route previously rendered a Supabase connection-test page that
 * displayed backend project details in production (QA blocker B1,
 * 2026-12-04). The route is neutralized: it now returns a 404.
 *
 * The GitHub snapshot-push flow cannot delete files, so this stub
 * remains in the tree. Delete the route outright with a delete-capable
 * flow, and confirm no other test/debug routes ship.
 */
export default function TestSupabasePage() {
  notFound();
}
