"use client";

import { useState } from "react";
import { BottomBar } from "@/components/ui/bottom-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextArea, TextField } from "@/components/ui/field";

const COLOURS = [["Burgundy", "#4b2382"], ["Rose, accents only", "#5457e0"], ["Cream", "#fffdfa"]];

export function DesignSystemDemo() {
  const [open, setOpen] = useState(false);
  const [chip, setChip] = useState<"a" | "b">("a");
  return (
    <div className="grid gap-12">
      <section>
        <h2 className="mb-4 text-2xl">Colour and type</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {COLOURS.map(([name, hex]) => (
            <li key={hex}><span className="block h-20 border border-line" style={{ background: hex }} />{name} {hex}</li>
          ))}
        </ul>
        <p className="mt-5 font-display text-4xl">Playfair Display, සිංහල, தமிழ்</p>
        <p>IBM Plex Sans for reading and IBM Plex Mono for labels and buttons, with Noto for සිංහල and தமிழ்.</p>
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Buttons and chips</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="quiet">Quiet</Button><Button disabled>Disabled</Button>
        </div>
        <ChipGroup className="mt-4" label="Sample choice" value={chip} onChange={setChip} options={[{ value: "a", label: "Wedding" }, { value: "b", label: "Homecoming" }]} />
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Card and inputs</h2>
        <Card className="grid max-w-md gap-4">
          <TextField label="Venue" hint="As it should appear on the invitation" />
          <TextField label="Phone" defaultValue="07" error="Enter all 10 digits" />
          <TextArea label="Message" />
        </Card>
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Bottom sheet and bottom bar</h2>
        <Button variant="secondary" onClick={() => setOpen(true)}>Open sheet</Button>
        <BottomSheet open={open} onClose={() => setOpen(false)} title="Guest actions"><Button className="w-full" onClick={() => setOpen(false)}>Done</Button></BottomSheet>
        <BottomBar current="home" className="mt-5 max-w-lg" />
      </section>
    </div>
  );
}
