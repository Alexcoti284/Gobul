import { requireUser } from "@/lib/auth";

export default async function FeedPage() {
  const user = await requireUser();
  return <h1 className="text-3xl">{user.name}</h1>;
}
