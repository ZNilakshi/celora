import Image from "next/image";

/** A small phone with a picture on its screen. Its corners follow its width. */
export function PhoneView({ src, ground, className, sizes = "(min-width: 1024px) 190px, (min-width: 640px) 26vw, 36vw" }: { src: string; ground?: string; /** Place and width. */ className: string; sizes?: string }) {
  return (
    <span className={`@container absolute block ${className}`}>
      <span className="relative block rounded-[13cqw] bg-[#1f2018] p-[3cqw] shadow-[0_1.25rem_1.75rem_-0.75rem_rgb(60_54_18/0.55)]">
        <Image src={src} alt="" width={720} height={1520} sizes={sizes} style={{ backgroundColor: ground }} className="aspect-9/19 w-full rounded-[10.5cqw]! object-cover object-top" />
        <span className="absolute top-[6cqw] left-1/2 h-[5.5cqw] w-[26cqw] -translate-x-1/2 rounded-full bg-[#1f2018]" />
      </span>
    </span>
  );
}

/** An open computer. */
export function Laptop({ src, className, sizes = "(min-width: 1024px) 300px, 45vw" }: { src?: string; /** Place and width. */ className: string; sizes?: string }) {
  return (
    <span className={`absolute block ${className}`}>
      <span className="block rounded-t-[0.7rem] bg-[#1f2018] p-[0.3rem] pb-[0.45rem]">{src && <Image src={src} alt="" width={1280} height={800} sizes={sizes} className="h-auto w-full rounded-[0.45rem]!" />}</span>
      <span className="relative -left-[7%] block h-2 w-[114%] rounded-b-xl bg-[#b4bec0] shadow-[0_1rem_1.25rem_-0.25rem_rgb(40_48_52/0.35)] md:h-2.5" />
    </span>
  );
}
