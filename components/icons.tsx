import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

// The sections of the app and what can be logged, with the pen of the cast.
// Each one has its own gesture, for when the mouse is on its link.

type IconProps = { className?: string };

function Drawing({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={cn(
        "size-7 shrink-0 overflow-visible drawn *:[transform-origin:24px_40px] *:[transform-box:view-box]",
        className,
      )}
      fill="none"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path
        className="fill-card"
        d="M10 22V39Q10 43 14 43H35Q38 43 38 39V22Z"
      />
      <path className="fill-teal" d="M19 43V33Q19 29 24 29T29 33V43Z" />
      <path
        className="fill-coral pointed:animate-lift"
        d="M5 23.5 22 7.5Q24 5.5 26 7.5L43 23Q45 26 41 26H7Q3 26 5 23.5Z"
      />
    </Drawing>
  );
}

export function TripsIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <g className="pointed:animate-rock">
        <path className="fill-card" d="M25 5.5Q40 14 42 29.5H25Z" />
        <path className="fill-sun" d="M19 12Q8.5 18 7 29.5H19Z" />
        <path
          className="fill-coral"
          d="M4.5 34.5H43.5Q42 44 32 44H16Q6 44 4.5 34.5Z"
        />
      </g>
    </Drawing>
  );
}

export function BestiaryIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path className="fill-card" d="M8 37V11Q8 5 14 5H40V43H14Q8 43 8 37Z" />
      <path className="fill-teal" d="M8 36V11Q8 5 14 5H40V35H14Q9 35 8 39Z" />
      <path
        className="[transform-origin:24px_20px]! fill-sun pointed:animate-rock"
        d="M31 20Q26 12.5 19.5 17L14.5 14V26L19.5 23Q26 27.5 31 20Z"
        strokeWidth="3.2"
      />
    </Drawing>
  );
}

export function SpotsIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <g className="pointed:animate-lift">
        <path
          className="fill-coral"
          d="M24 44Q8.5 29 8.5 19.5A15.5 15 0 0 1 39.5 19.5Q39.5 29 24 44Z"
        />
        <circle className="fill-card" cx="24" cy="19.5" r="5.5" />
      </g>
    </Drawing>
  );
}

export function ChestIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path className="fill-deep" d="M9 23V18H39V23Z" />
      <path
        className="[transform-origin:8px_22px]! fill-coral pointed:animate-lid-ajar"
        d="M6 22V18.5Q6 8 16 8H32Q42 8 42 18.5V22Z"
      />
      <path
        className="fill-coral"
        d="M6 22.5H42V38Q42 42 38.5 42H9.5Q6 42 6 38Z"
      />
      <path className="fill-sun" d="M19 18.5H29V26Q29 30 24 30T19 26Z" />
    </Drawing>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <g className="pointed:animate-rock">
        <path d="M24 4V12M24 38V44.5" strokeWidth="4.6" />
        <circle className="fill-card" cx="24" cy="25" r="13.5" />
        <path
          className="fill-coral"
          d="M10.5 25A13.5 13.5 0 0 1 37.5 25Q24 29 10.5 25Z"
        />
      </g>
    </Drawing>
  );
}

export function StatsIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path
        className="[transform-origin:10px_43px]! fill-gobul pointed:animate-grow"
        d="M5 43V30Q5 27.5 7.5 27.5H13Q15.5 27.5 15.5 30V43Z"
      />
      <path
        className="[transform-origin:24px_43px]! fill-sun pointed:animate-grow pointed:[animation-direction:reverse]"
        d="M18.8 43V19Q18.8 16.5 21.3 16.5H26.8Q29.3 16.5 29.3 19V43Z"
      />
      <path
        className="[transform-origin:38px_43px]! fill-teal pointed:animate-grow"
        d="M32.5 43V8.5Q32.5 6 35 6H40.5Q43 6 43 8.5V43Z"
      />
    </Drawing>
  );
}

export function RankingIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <g className="pointed:animate-rock">
        <path
          className="fill-sun"
          d="M13 10H6Q5 22 16 24M35 10H42Q43 22 32 24"
        />
        <path className="fill-sun" d="M12 5.5H36V19Q36 31 24 31T12 19Z" />
        <path className="fill-coral" d="M14 43Q14.5 36.5 24 36.5T34 43Z" />
        <path d="M24 31V36" />
      </g>
    </Drawing>
  );
}

export function PeopleIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path className="fill-teal" d="M7 44Q7.5 32 24 32T41 44Z" />
      <g className="pointed:animate-rock">
        <path className="fill-card" d="M14 21V24A10 9.5 0 0 0 34 24V21Z" />
        <path
          className="fill-sun"
          d="M7.5 21.5Q13 18.5 14 14 15.5 4.5 24 4.5T34 14Q35 18.5 40.5 21.5 24 26 7.5 21.5Z"
        />
      </g>
    </Drawing>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <g className="[transform-origin:24px_24px]! pointed:animate-steer">
        <path
          d="M24 4.5V43.5M4.5 24H43.5M10.2 10.2 37.8 37.8M37.8 10.2 10.2 37.8"
          strokeWidth="5"
        />
        <circle className="fill-coral" cx="24" cy="24" r="13.5" />
        <circle className="fill-card" cx="24" cy="24" r="7.5" />
      </g>
    </Drawing>
  );
}

export function MoreIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <circle className="fill-coral" cx="9" cy="24" r="6" />
      <circle className="fill-sun" cx="24" cy="24" r="6" />
      <circle className="fill-teal" cx="39" cy="24" r="6" />
    </Drawing>
  );
}

export function CatchIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <g className="[transform-origin:24px_24px]! pointed:animate-rock">
        <path
          className="fill-coral"
          d="M14 24 5 15Q2.5 24 5 33ZM22 14Q25 8 33 8.5L32 15Z"
        />
        <path
          className="fill-gobul"
          d="M45 23.5Q37 11.5 26 12.5 17 13.5 11.5 24 17 35 26 35.5 37 36 45 23.5Z"
        />
        <path
          className="fill-white"
          d="M43 27.5Q30 31 15 29.5 21 35 27 35.5 37 35.5 43 27.5Z"
        />
        <circle className="fill-deep stroke-none" cx="35.5" cy="21" r="2.7" />
      </g>
    </Drawing>
  );
}

export function PastTripIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path className="fill-card" d="M6 14H42V39Q42 43 38 43H10Q6 43 6 39Z" />
      <path
        className="fill-coral"
        d="M6 21V13Q6 8.5 10 8.5H38Q42 8.5 42 13V21Z"
      />
      <path d="M15.5 5V12M32.5 5V12" />
      <path
        className="pointed:animate-lift"
        d="M16 32 22 37 33 27"
        strokeWidth="4.6"
      />
    </Drawing>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path
        className="[transform-origin:24px_24px]! fill-sun pointed:animate-steer"
        d="M24 3.5 29.4 10.9 38.5 9.5 37.1 18.6 44.5 24 37.1 29.4 38.5 38.5 29.4 37.1 24 44.5 18.6 37.1 9.5 38.5 10.9 29.4 3.5 24 10.9 18.6 9.5 9.5 18.6 10.9Z"
      />
      <circle className="fill-card" cx="24" cy="24" r="7" />
    </Drawing>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Drawing {...props}>
      <path
        className="[transform-origin:24px_24px]! fill-sun pointed:animate-rock"
        d="M29 6A18.5 18.5 0 1 0 42.5 30.5Q29 33.5 25 23 22.5 14 29 6Z"
      />
    </Drawing>
  );
}
