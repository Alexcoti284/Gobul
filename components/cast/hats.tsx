import type { ReactNode } from "react";

import type { Hat } from "@/data/rewards";

import { Limb, Oval, Part } from "../ink/parts";

// All of them rest on the head of Gobul, whose top is at 128 109.
export const hats: Record<Hat, ReactNode> = {
  none: null,
  felt: (
    <>
      <path
        fill="#f3cd85"
        d="M101 96L98 40C98 27 111 26 119 31C125 35 131 35 137 31C145 26 158 27 158 40L155 96Z"
      />
      <path
        className="fill-coral"
        d="M100 76C117 82 139 82 156 76L155 97C140 102 116 102 101 97Z"
      />
      <path
        className="dark:stroke-ink"
        d="M82 86C86 97 106 101 128 101C150 101 170 97 174 86"
      />
    </>
  ),
  rain: (
    <g className="fill-sun">
      <path d="M58 107C64 92 84 84 128 84C172 84 192 92 198 107C178 98 158 101 128 101C98 101 78 98 58 107Z" />
      <path d="M84 88C84 54 102 34 128 34C154 34 172 54 172 88C146 95 110 95 84 88Z" />
      <path d="M128 34V70M86 76C112 83 144 83 170 76" fill="none" />
    </g>
  ),
  beanie: (
    <>
      <path
        className="fill-coral"
        d="M80 90C80 54 102 36 128 36C154 36 176 54 176 90Z"
      />
      <path d="M112 40C104 52 102 66 103 82M144 40C152 52 154 66 153 82" />
      <path
        className="fill-white"
        d="M76 82H180Q188 82 188 90V98Q188 106 180 106H76Q68 106 68 98V90Q68 82 76 82Z"
      />
      <path d="M98 84V104M128 84V104M158 84V104" strokeWidth="6" />
      <Oval className="fill-white" at={[128, 26]} r={14} />
    </>
  ),
  captain: (
    <>
      <path
        className="fill-white"
        d="M84 76L66 58C70 40 98 32 128 32C158 32 186 40 190 58L172 76Z"
      />
      <path fill="#2c5063" d="M84 72H172V98H84Z" />
      <path
        className="fill-deep"
        d="M88 98C104 114 152 114 168 98C144 92 112 92 88 98Z"
      />
      <path
        className="stroke-sun"
        d="M128 77V92M119 85C120 95 136 95 137 85"
        strokeWidth="5"
      />
    </>
  ),
  straw: (
    <>
      <path
        fill="#f8dd9e"
        d="M40 95C56 83 92 78 128 78C164 78 200 83 216 95C200 105 164 109 128 109C92 109 56 105 40 95Z"
      />
      <path
        fill="#f8dd9e"
        d="M90 90C88 60 106 46 128 46C150 46 168 60 166 90C146 97 110 97 90 90Z"
      />
      <path
        className="fill-teal"
        d="M90 74C110 81 146 81 166 74V90C146 97 110 97 90 90Z"
      />
    </>
  ),
  bucket: (
    <>
      <g fill="#93ab7c">
        <path d="M88 82C70 86 60 96 54 108C78 101 102 101 128 101C154 101 178 101 202 108C196 96 186 86 168 82Z" />
        <path d="M88 86L95 48C97 39 108 36 128 36C148 36 159 39 161 48L168 86C146 93 110 93 88 86Z" />
      </g>
      <path d="M93 66C112 72 144 72 163 66" strokeWidth="6" />
      <g strokeWidth="5">
        <path d="M112 78V84M144 78V84" />
        <Oval className="fill-coral" at={[112, 72]} r={7} />
        <Oval className="fill-sun" at={[144, 72]} r={7} />
      </g>
    </>
  ),
  barretina: (
    <>
      <path
        className="fill-coral"
        d="M86 92C82 50 108 24 146 26C184 28 208 52 204 80C202 92 184 92 182 80C180 68 172 62 162 64C169 74 170 82 170 92Z"
      />
      <path d="M162 64C156 58 150 55 144 54" />
      <path
        fill="#2c5063"
        d="M86 88H170Q177 88 177 95V99Q177 106 170 106H86Q79 106 79 99V95Q79 88 86 88Z"
      />
    </>
  ),
  buoy: (
    <>
      <path className="dark:stroke-ink" d="M128 44V20" />
      <Oval className="fill-sun" at={[128, 14]} r={8} />
      <path
        className="fill-coral"
        d="M72 103C68 64 94 42 128 42C162 42 188 64 184 103C150 111 106 111 72 103Z"
      />
      <path
        className="fill-white"
        d="M72 80C106 89 150 89 184 80Q186 92 184 103C150 111 106 111 72 103Q70 92 72 80Z"
      />
    </>
  ),
  snorkel: (
    <>
      <path d="M196 116V52Q196 38 210 38" strokeWidth="24" />
      <path
        className="stroke-coral"
        d="M196 116V52Q196 38 210 38"
        strokeWidth="10"
      />
      <path d="M50 128C54 118 60 110 70 104M206 128C202 118 196 110 186 104" />
      <path
        className="fill-teal"
        d="M82 78H174Q186 78 186 90V106Q186 120 172 120H148Q138 120 128 108Q118 120 108 120H84Q70 120 70 106V90Q70 78 82 78Z"
      />
      <path
        fill="#dfebf1"
        d="M88 90H116V101Q111 108 104 108H90Q83 108 83 101V95Q83 90 88 90ZM140 90H168Q173 90 173 95V101Q173 108 166 108H152Q145 108 140 101Z"
        strokeWidth="5"
      />
    </>
  ),
  crown: (
    <>
      <path
        className="fill-sun"
        d="M80 102L72 54L100 76L128 42L156 76L184 54L176 102C146 109 110 109 80 102Z"
      />
      <g strokeWidth="6">
        <Oval className="fill-white" at={[72, 50]} r={7} />
        <Oval className="fill-white" at={[128, 38]} r={7} />
        <Oval className="fill-white" at={[184, 50]} r={7} />
        <Oval className="fill-coral" at={[128, 88]} r={7} />
      </g>
      <path d="M100 87h.01M156 87h.01" strokeWidth="11" />
    </>
  ),
  cap: (
    <>
      <path
        className="fill-teal"
        d="M78 100C74 60 98 40 128 40C158 40 182 60 178 100C148 92 108 92 78 100Z"
      />
      <path d="M128 40C116 54 112 74 113 92M128 40C140 54 144 74 143 92" />
      <path
        className="fill-teal-edge"
        d="M78 100C98 84 158 84 178 100C184 112 168 116 128 116S72 112 78 100Z"
      />
      <path d="M124 39H132" strokeWidth="13" />
    </>
  ),
  headlamp: (
    <>
      <Limb
        d="M54 124C72 102 98 94 128 94C158 94 184 102 202 124"
        colour="#e67a5e"
        width={11}
      />
      <path
        fill="#dfebf1"
        d="M104 70H152Q160 70 160 78V104Q160 112 152 112H104Q96 112 96 104V78Q96 70 104 70Z"
      />
      <Oval className="fill-sun" at={[128, 91]} r={13} />
      <path className="stroke-sun" d="M128 56V42M98 58L88 46M158 58L168 46" />
    </>
  ),
  sailor: (
    <>
      <path
        className="fill-white"
        d="M90 74C90 50 106 38 128 38C150 38 166 50 166 74Z"
      />
      <path
        className="fill-white"
        d="M72 104C68 88 70 72 78 64C108 74 148 74 178 64C186 72 188 88 184 104C152 114 104 114 72 104Z"
      />
      <path
        stroke="#2c5063"
        d="M80 93C110 102 146 102 176 93"
        strokeWidth="6"
      />
    </>
  ),
  pirate: (
    <>
      <path
        fill="#33536a"
        d="M40 104C46 74 82 40 128 40C174 40 210 74 216 104C190 92 160 108 128 108C96 108 66 92 40 104Z"
      />
      <path
        className="stroke-sun"
        d="M62 90C80 86 104 98 128 98C152 98 176 86 194 90"
        strokeWidth="5"
      />
      {/* The bones of a fish. */}
      <path
        className="stroke-white"
        d="M108 70H146M118 63V77M128 61V79M138 64V76M146 70L154 63M146 70L154 77M106 70h.01"
        strokeWidth="6"
      />
    </>
  ),
};

/** The same hats on someone else: where the head ends and how big it is. */
export function HatOn({
  hat,
  at: [x, y],
  size,
  tilt = 0,
}: {
  hat?: Hat;
  at: readonly [number, number];
  size: number;
  tilt?: number;
}) {
  return (
    <Part name="hat" at={[x, y]} loose={0.5}>
      {hat && (
        <g
          transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size}) translate(-128 -109)`}
        >
          {hats[hat]}
        </g>
      )}
    </Part>
  );
}
