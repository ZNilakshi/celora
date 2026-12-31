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
      <h1 className="text-4xl">Bank details</h1>
      <p className="mt-2 max-w-lg">Customers see these on the payment page. Check the account number carefully.</p>
      <Settings />
    </DataPage>
  );
}
