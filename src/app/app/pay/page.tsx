import { EventChooser } from "@/components/account/event-chooser";
import { DataPage } from "@/components/ui/page";

export default function PayPage() {
  return <DataPage><EventChooser title="Which invitation do you want to publish?" base="/app/pay" /></DataPage>;
}
