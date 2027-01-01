import { PlaceTop } from "@/components/account/places";
import { LeaveButton, Members } from "@/components/account/members";
import { DataPage } from "@/components/ui/page";
import { helpingWith, listMembers } from "@/server/services/members";
import { pageUser } from "@/server/session";

async function MembersContent() {
  const user = await pageUser();
  const [members, helping] = await Promise.all([listMembers(user), helpingWith(user)]);
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <PlaceTop title="Family"><p>Invite someone to help with guests and planning. They cannot pay, publish or change the invitation.</p></PlaceTop>
      <Members members={members} />
      {helping.length > 0 && <section><h2 className="mb-2 text-2xl">You help</h2><ul className="divide-y divide-line border-y border-line">{helping.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><span className="wrap-anywhere">{item.owner}</span><LeaveButton {...item} /></li>)}</ul></section>}
    </div>
  );
}

export default function MembersPage() {
  return <DataPage><MembersContent /></DataPage>;
}
