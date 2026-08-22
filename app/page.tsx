import { redirect } from "next/navigation";

// Unauthenticated requests never reach this component — proxy.ts redirects
// them to /login before rendering starts. Anything landing here is signed in.
export default function RootPage() {
  redirect("/chat");
}
