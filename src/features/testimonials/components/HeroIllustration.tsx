export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md select-none" aria-hidden="true">
      <div className="rounded-2xl border border-[#E5EAF2] bg-[#F5F8FF] p-6 shadow-xs">
        <div className="space-y-4">
          {/* Primary mock review card illustration */}
          <div className="rounded-xl border border-[#E5EAF2] bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 20 20"
                    className="h-4 w-4 fill-[#F59E0B]"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
                  </svg>
                ))}
              </div>
              <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
                Published
              </span>
            </div>

            <div className="mt-4 space-y-2">
              <div className="h-2.5 w-full rounded-full bg-[#E5EAF2]" />
              <div className="h-2.5 w-5/6 rounded-full bg-[#E5EAF2]" />
              <div className="h-2.5 w-2/3 rounded-full bg-[#E5EAF2]" />
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-[#E5EAF2] pt-3.5">
              <div className="h-8 w-8 rounded-full bg-[#2563EB]/15 flex items-center justify-center">
                <div className="h-3.5 w-3.5 rounded-full bg-[#2563EB]" />
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-24 rounded-full bg-[#101828]/80" />
                <div className="h-2 w-32 rounded-full bg-[#667085]/40" />
              </div>
            </div>
          </div>

          {/* Secondary compact feedback workflow strip */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-[#E5EAF2] bg-white px-3 py-2.5">
              <div className="h-2 w-10 rounded-full bg-[#2563EB]/30" />
              <div className="mt-2 h-2.5 w-14 rounded-full bg-[#101828]/70" />
            </div>
            <div className="rounded-lg border border-[#E5EAF2] bg-white px-3 py-2.5">
              <div className="h-2 w-12 rounded-full bg-[#F59E0B]/40" />
              <div className="mt-2 h-2.5 w-12 rounded-full bg-[#101828]/70" />
            </div>
            <div className="rounded-lg border border-[#E5EAF2] bg-white px-3 py-2.5">
              <div className="h-2 w-10 rounded-full bg-[#16A34A]/35" />
              <div className="mt-2 h-2.5 w-14 rounded-full bg-[#101828]/70" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
