import { ArrowRight, Check } from "lucide-react";
import { BOOKING_REFERENCE_PREFIX } from "#shared/references";
import { getPhilippineDate, PAYMENT_WINDOW_MINUTES } from "#shared/time";
import iphoneFrame from "@/assets/iphone-16-pro-frame.webp";
import { LogoMark } from "@/components/Logo";
import { QrCode } from "@/components/QrCode";
import { addDaysToDate, formatMonthAndDay } from "@/utils/time";

const SAMPLE_REFERENCE = `${BOOKING_REFERENCE_PREFIX}7K2MX`;

const STEPS = [
  { title: "Pick your exact seat", detail: "on the bus layout." },
  { title: `Pay within ${PAYMENT_WINDOW_MINUTES} minutes`, detail: "with GCash, Maya or a card." },
  { title: "Show your QR code", detail: "when you board — no printing, no counter." },
];

export function TicketPreview() {
  return (
    <div className="relative isolate grid overflow-hidden rounded-[2rem] bg-linear-to-br from-brand-900 via-brand-900 to-brand-950 text-white shadow-xl shadow-brand-950/15 lg:grid-cols-2">
      <div className="pointer-events-none absolute -top-32 -right-24 -z-10 size-[32rem] rounded-full bg-brand-500/20 blur-3xl" />
      <TopographicContours />

      <div className="relative p-6 sm:p-10 lg:self-center">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Your ticket is on your phone
        </h2>
        <ol className="mt-7 flex flex-col gap-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="w-6 shrink-0 font-display text-3xl leading-none font-extrabold text-brand-200/70 tabular-nums">
                {index + 1}
              </span>
              <p>
                <span className="font-semibold">{step.title}</span>{" "}
                <span className="text-brand-100/80">{step.detail}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative -mb-24 px-4 pt-2 pb-0 lg:-mb-28 lg:pt-10">
        <WalletPhone />
      </div>
    </div>
  );
}

function WalletPhone() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-[1406/2822] w-[280px] drop-shadow-[0_28px_48px_rgba(0,0,0,0.55)] sm:w-[296px]"
    >
      {/* Lit mobile screen aligned to the transparent opening of the iPhone 16 Pro frame */}
      <div className="absolute inset-x-[6.6%] inset-y-[3.2%] overflow-hidden rounded-[34px] bg-cream">
        <StatusBar />

        <div className="mt-4 px-3">
          <BoardingPass />
        </div>
      </div>

      {/* Real iPhone 16 Pro Natural Titanium bezel overlay (includes Dynamic Island & buttons) */}
      <img
        src={iphoneFrame}
        alt=""
        loading="lazy"
        className="pointer-events-none relative z-10 h-full w-full select-none"
      />

      <div className="absolute bottom-40 -left-24 z-20 hidden items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-xs text-slate-900 shadow-2xl shadow-black/30 ring-1 ring-slate-900/5 sm:flex">
        <span className="flex size-7 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Check size={15} strokeWidth={3} />
        </span>
        <span>
          <span className="block font-semibold">Paid with GCash</span>
          <span className="text-slate-500">₱800 · {SAMPLE_REFERENCE}</span>
        </span>
      </div>
    </div>
  );
}

function BoardingPass() {
  const tomorrow = addDaysToDate(getPhilippineDate(Date.now()), 1);

  return (
    <div className="text-slate-900 drop-shadow-[0_1px_2px_rgb(10_31_22/0.06)] drop-shadow-[0_6px_16px_rgb(10_31_22/0.08)]">
      <div className="pass-stub-top overflow-hidden rounded-t-2xl bg-white">
        {/* Branded pine header */}
        <div className="bg-brand-700 px-3.5 pt-3.5 pb-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-tight">
              <LogoMark tileColor="fill-white" markColor="stroke-brand-700" className="size-4.5" />
              Highland Liner
            </span>
            <span className="text-[10px] font-medium text-brand-100">Deluxe</span>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-[1.35rem] leading-none font-extrabold tracking-tight">
                Cubao
              </p>
              <p className="mt-1 text-[9px] text-brand-100/80">Metro Manila</p>
            </div>
            <ArrowRight size={16} strokeWidth={2} className="shrink-0 text-brand-200" />
            <div className="text-right">
              <p className="font-display text-[1.35rem] leading-none font-extrabold tracking-tight">
                Baguio
              </p>
              <p className="mt-1 text-[9px] text-brand-100/80">Benguet</p>
            </div>
          </div>
        </div>

        {/* Clean digital trip details */}
        <div className="px-3.5 pt-3.5 pb-4.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[8px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                Departs
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-900 tabular-nums">
                {formatMonthAndDay(tomorrow)} · 10:00 PM
              </p>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                Seat
              </p>
              <p className="mt-0.5 font-display text-lg leading-none font-extrabold text-brand-700 tabular-nums">
                12
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-3">
            <div>
              <p className="text-[8px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                Passenger
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-900">Ana Santos</p>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                Board by
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-900 tabular-nums">9:30 PM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Airy QR code stub with true die-cut notches */}
      <div className="pass-stub-bottom relative flex flex-col items-center rounded-b-2xl bg-white px-4 pt-4 pb-4 before:pointer-events-none before:absolute before:inset-x-3.5 before:top-0 before:border-t before:border-dashed before:border-slate-200">
        <QrCode value={SAMPLE_REFERENCE} className="size-24 text-slate-950" />
        <p className="mt-2.5 text-[10px] font-semibold tracking-[0.24em] text-slate-500 uppercase tabular-nums">
          {SAMPLE_REFERENCE}
        </p>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-[15px] text-[11px] font-semibold tracking-tight text-slate-900">
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <svg viewBox="0 0 15 10" className="h-2.5" aria-hidden="true">
          <rect x="0" y="6.5" width="2.4" height="3.5" rx="0.7" fill="currentColor" />
          <rect x="3.8" y="4.5" width="2.4" height="5.5" rx="0.7" fill="currentColor" />
          <rect x="7.6" y="2.2" width="2.4" height="7.8" rx="0.7" fill="currentColor" />
          <rect x="11.4" y="0" width="2.4" height="10" rx="0.7" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 14 10" className="h-2.5" fill="none" aria-hidden="true">
          <path
            d="M1 3.5C4.3 0.6 9.7 0.6 13 3.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M3.4 5.9C5.5 4.1 8.5 4.1 10.6 5.9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="7" cy="8.5" r="1.1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 22 10" className="h-2.5" aria-hidden="true">
          <rect
            x="0.5"
            y="0.5"
            width="18.5"
            height="9"
            rx="2.5"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.55"
          />
          <rect x="2" y="2" width="13.5" height="6" rx="1.2" fill="currentColor" />
          <path d="M20.2 3.3v3.4a1.2 1.2 0 0 0 0-3.4Z" fill="currentColor" fillOpacity="0.55" />
        </svg>
      </span>
    </div>
  );
}

function TopographicContours() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 900 560"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="white"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    >
      {/* True iso-elevation contours from a 2-peak Cordillera heightfield (non-intersecting) */}
      <path
        d="M321 -20 C312 -16 282 -6 266 7 C251 19 234 37 225 56 C216 75 214 98 213 119 C211 141 217 162 216 184 C214 205 212 229 203 248 C194 267 177 284 163 300 C149 316 132 329 118 344 C104 360 90 375 78 392 C66 410 54 431 45 451 C37 472 30 495 28 516 C26 536 31 565 32 575"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
      <path
        d="M920 188 C911 183 885 167 868 154 C850 142 832 128 816 114 C799 99 783 82 766 66 C750 50 734 32 717 18 C700 3 673 -13 664 -19"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
      <path
        d="M530 580 C536 577 552 568 565 563 C578 559 593 554 607 554 C621 554 635 558 648 562 C662 566 679 576 685 579"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
      <path
        d="M920 247 C911 241 885 225 868 213 C851 202 835 191 818 178 C802 165 784 149 769 134 C753 120 741 104 727 90 C713 76 702 62 685 49 C668 36 647 21 628 12 C608 3 590 -2 570 -5 C550 -9 528 -10 507 -10 C487 -10 466 -9 445 -6 C423 -3 399 1 379 7 C359 13 341 18 325 29 C308 41 289 59 279 76 C269 94 268 115 266 135 C264 156 269 179 267 200 C265 220 264 240 256 259 C248 277 232 296 218 312 C204 328 188 341 173 356 C159 371 143 386 130 403 C118 420 106 438 98 457 C90 476 83 495 83 516 C83 536 97 568 100 579"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M454 580 C462 574 485 558 502 545 C519 533 539 516 557 505 C575 494 592 483 612 480 C631 478 655 484 675 492 C694 499 711 515 730 526 C748 538 766 550 784 559 C803 568 832 576 842 579"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M920 294 C911 288 884 270 867 259 C849 247 832 236 816 224 C799 211 783 198 767 184 C752 169 736 151 722 135 C707 119 695 102 679 87 C663 72 646 57 628 46 C609 36 590 29 570 24 C550 19 528 17 507 17 C487 17 466 18 445 22 C424 25 401 30 381 39 C361 48 340 60 328 76 C315 92 308 115 304 135 C300 156 305 179 304 200 C303 220 304 239 297 259 C290 278 274 301 261 318 C248 334 233 345 218 360 C203 376 185 392 171 409 C157 426 144 443 137 462 C129 481 122 502 125 521 C127 540 148 567 152 577"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M401 580 C409 575 434 560 450 548 C466 536 482 522 497 509 C512 495 525 481 540 468 C556 454 570 438 588 430 C606 422 630 416 648 418 C667 420 684 432 701 442 C717 452 732 466 749 478 C766 491 784 506 802 516 C821 526 839 533 857 538 C876 542 905 542 915 542"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M920 343 C912 337 888 319 870 307 C853 295 833 283 816 271 C799 259 784 248 769 235 C754 221 740 205 726 189 C712 172 698 152 684 135 C670 119 659 104 643 91 C628 78 610 65 591 57 C572 49 549 44 528 41 C507 39 487 39 466 42 C445 45 422 50 403 59 C384 68 364 82 353 98 C341 114 337 136 334 157 C331 177 337 201 335 221 C334 242 333 261 325 280 C317 299 301 317 287 334 C273 350 256 363 241 378 C226 393 209 408 197 425 C184 441 171 459 166 478 C161 497 160 521 168 537 C176 554 207 571 215 578"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
      <path
        d="M339 580 C349 576 380 564 398 554 C415 544 429 534 445 520 C461 507 478 489 492 473 C507 457 519 439 534 423 C548 407 563 388 581 377 C598 367 618 359 638 359 C658 360 682 369 701 378 C719 387 731 400 748 414 C764 428 782 447 800 460 C817 473 833 484 852 490 C871 497 904 496 915 497"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
      <path
        d="M460 65 C440 70 419 76 403 88 C387 101 373 122 366 141 C360 159 364 179 363 200 C363 220 368 243 364 264 C359 285 347 307 335 324 C323 341 309 352 293 367 C278 382 258 398 244 414 C230 430 214 443 208 462 C201 481 197 510 204 526 C211 543 233 554 252 560 C270 566 293 565 314 561 C335 558 358 549 377 539 C396 529 413 515 429 501 C445 487 458 471 471 455 C484 438 493 421 505 403 C517 386 529 364 544 350 C560 335 581 325 600 318 C619 310 639 310 659 305 C679 299 714 300 722 287 C729 274 712 246 704 226 C696 207 686 189 675 171 C663 153 651 134 636 119 C622 104 604 90 586 81 C568 71 549 66 528 63 C507 61 481 61 460 65 Z"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M821 359 C815 362 819 379 822 387 C826 395 834 403 842 409 C851 414 867 424 873 421 C879 418 882 401 880 392 C877 384 865 377 855 371 C846 366 826 357 821 359 Z"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M471 86 C451 91 428 100 415 114 C401 127 394 148 391 168 C388 187 396 210 397 232 C398 253 403 276 397 296 C390 316 373 334 358 350 C343 366 325 378 309 392 C293 406 276 418 265 435 C253 452 236 478 238 494 C240 511 260 528 278 533 C296 538 326 532 346 525 C366 519 382 507 398 494 C413 480 428 464 440 446 C452 428 460 406 469 387 C479 368 484 349 497 334 C510 318 531 307 550 296 C569 285 595 280 612 269 C629 257 647 244 651 226 C655 209 644 181 635 162 C625 143 610 126 594 114 C578 101 557 92 537 87 C516 83 491 82 471 86 Z"
        strokeWidth="1"
        strokeOpacity="0.08"
      />
      <path
        d="M481 108 C463 112 443 120 433 135 C423 151 419 179 422 200 C424 220 434 246 448 259 C461 271 483 274 502 273 C522 272 547 262 565 252 C583 241 604 227 609 210 C614 194 606 168 595 151 C584 135 563 120 544 113 C525 105 500 104 481 108 Z"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
      <path
        d="M387 392 C378 388 354 404 340 414 C326 424 306 438 301 451 C296 465 300 490 311 494 C321 499 349 487 363 478 C378 469 394 453 398 439 C402 424 397 396 387 392 Z"
        strokeWidth="1.3"
        strokeOpacity="0.14"
      />
    </svg>
  );
}
