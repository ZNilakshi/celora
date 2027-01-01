import { EventChooser } from "@/components/account/event-chooser";
import { DataPage } from "@/components/ui/page";

export default function StudioPage() {
  return <DataPage><EventChooser title="Which invitation do you want to open?" base="/app/studio" /></DataPage>;
}
