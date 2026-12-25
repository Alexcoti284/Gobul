import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type Mood = "calm" | "happy" | "lost" | "asleep";

const hatPosition: Record<Mood, string> = {
  calm: "",
  happy: "translate(0 -16) rotate(-9 128 96)",
  lost: "translate(10 4) rotate(13 128 96)",
  asleep: "translate(-6 3) rotate(-7 128 96)",
};

// The catfish of the logo in colour, for empty states and celebrations.
export function Mascot({
  mood = "calm",
  className,
  ...props
}: ComponentProps<"svg"> & { mood?: Mood }) {
  return (
    <svg
      viewBox="0 -12 256 256"
      aria-hidden
      className={cn("size-32 overflow-visible text-deep", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path
        className="dark:stroke-ink"
        d="M42 82C26 76 13 94 11 124C8 160 26 186 58 182M198 182C230 186 248 160 245 124C243 94 230 76 214 82"
      />
      <g stroke="none">
        <path
          fill="#79bbe3"
          d="M44 158C44 127 80 109 128 109C176 109 212 127 212 158C212 168 206 178 198 182C174 179 158 166 128 166C98 166 82 179 58 182C50 178 44 168 44 158Z"
        />
        <path
          fill="#dfebf1"
          d="M58 182C82 179 98 166 128 166C158 166 174 179 198 182C204 188 206 196 204 202C190 222 162 231 128 231C94 231 66 222 52 202C50 196 52 188 58 182Z"
        />
        <path
          fill="#a5d3ef"
          d="M66 134C78 121 100 116 122 116C100 120 82 127 74 138C70 143 62 140 66 134Z"
        />
      </g>

      <path d="M58 182C82 179 98 166 128 166C158 166 174 179 198 182" />
      <path d="M44 158C44 127 80 109 128 109C176 109 212 127 212 158M52 202C66 222 94 231 128 231C162 231 190 222 204 202" />
      <path d="M115 147h.01M141 147h.01" strokeWidth="7" />

      {mood === "happy" ? (
        <>
          <path
            fill="currentColor"
            d="M92 184C110 177 146 177 164 184C161 207 148 218 128 218C108 218 95 207 92 184Z"
          />
          <path
            className="fill-coral"
            stroke="none"
            d="M107 209C113 200 143 200 149 209C144 215 137 218 128 218C119 218 112 215 107 209Z"
          />
          <path d="M66 148C70 138 84 138 88 148M168 148C172 138 186 138 190 148" />
        </>
      ) : (
        <path
          d="M109 194C108 205 104 212 97 217M147 194C148 205 152 212 159 217"
          strokeWidth="7"
        />
      )}
      {mood === "calm" && (
        <>
          <path d="M66 142H88M168 142H190" />
          <path d="M77 148h.01M179 148h.01" strokeWidth="14" />
        </>
      )}
      {mood === "lost" && (
        <>
          <path d="M64 132C70 127 80 127 86 131M170 131C176 127 186 127 192 132" />
          <path d="M80 148h.01M183 148h.01" strokeWidth="14" />
        </>
      )}
      {mood === "asleep" && (
        <>
          <path d="M66 143C70 151 84 151 88 143M168 143C172 151 186 151 190 143" />
          <g strokeWidth="6">
            <circle cx="206" cy="66" r="7" />
            <circle cx="226" cy="38" r="11" />
          </g>
        </>
      )}

      <g transform={hatPosition[mood]}>
        <path
          fill="#f3cd85"
          d="M101 96L98 40C98 27 111 26 119 31C125 35 131 35 137 31C145 26 158 27 158 40L155 96Z"
        />
        <path
          className="fill-coral"
          d="M100 76C117 82 139 82 156 76L155 97C140 102 116 102 101 97Z"
        />
        <path d="M82 86C86 97 106 101 128 101C150 101 170 97 174 86" />
      </g>
    </svg>
  );
}
