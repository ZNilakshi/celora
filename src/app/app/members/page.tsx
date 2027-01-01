import { LeaveButton, Members } from "@/components/account/members";
import { DataPage } from "@/components/ui/page";
import { helpingWith, listMembers } from "@/server/services/members";
import { pageUser } from "@/server/session";

async function MembersContent() {
  const user = await pageUser();
  const [members, helping] = await Promise.all([listMembers(user), helpingWith(user)]);
  return (
    <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6">
      <div><h1 className="text-4xl">Members</h1><p className="mt-2">Invite your partner or family to manage guests and planning for all your events. They cannot pay, publish or change the invitation.</p></div>
      <Members members={members} />
      {helping.length > 0 && <section><h2 className="mb-2 text-2xl">You help</h2><ul className="divide-y divide-line border-y border-line">{helping.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><span className="wrap-anywhere">{item.owner}</span><LeaveButton {...item} /></li>)}</ul></section>}
    </div>
  );
}

export default function MembersPage() {
  return <DataPage><MembersContent /></DataPage>;
}
