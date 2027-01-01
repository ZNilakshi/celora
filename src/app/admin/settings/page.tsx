import { PlaceTop } from "@/components/account/places";
import { BankForm } from "@/components/admin/bank-form";
import { DataPage } from "@/components/ui/page";
import { getBankDetails } from "@/server/services/settings";
import { pageAdmin } from "@/server/session";

async function Settings() {
  await pageAdmin();
  return <BankForm bank={await getBankDetails()} />;
}

export default function AdminSettingsPage() {
  return (
    <DataPage>
      <PlaceTop title="Bank details"><p>Customers see these on the payment page. Check the account number carefully.</p></PlaceTop>
      <Settings />
    </DataPage>
  );
}
