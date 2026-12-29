/** The app's radio mark: a green ring with a dot when selected. */
export function RadioDot({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-[#4B8505]" : "border-gray-300"}`}
    >
      {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#4B8505]" />}
    </span>
  );
}
