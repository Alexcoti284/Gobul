import type { ReactNode } from "react";

import type { Move, Moves } from "./move";
import { Looks } from "./parts";

const conch = (
  <>
    <path
      className="fill-white"
      d="M0 0C8 3 11 8 11 14C20 16 24 22 23 30C36 31 46 40 47 54C48 76 32 96 6 104C-18 96 -34 74 -33 50C-32 39 -28 33 -22 30C-23 22 -19 16 -10 14C-10 8 -8 3 0 0Z"
    />
    <path
      fill="#f3cd85"
      stroke="none"
      d="M-30 50C-29 40 -26 36 -20 33C-8 37 -4 38 6 37C-14 44 -18 70 -8 94C-22 86 -30 70 -30 50Z"
    />
    <path
      fill="#f2937f"
      d="M14 44C26 36 46 38 47 54C48 76 32 96 6 104C-2 84 -2 58 14 44Z"
    />
    <path
      d="M-10 14C-3 18 4 18 11 14M-22 30C-8 37 8 37 23 30"
      strokeWidth="6"
    />
  </>
);

const fin = (
  <>
    <path
      className="fill-coral"
      d="M6 -8C-14 -18 -38 -10 -48 12C-28 22 -4 20 8 6Z"
    />
    <path d="M-34 6L-18 4" strokeWidth="6" />
  </>
);

const drop = (
  <path
    fill="#8fd0ea"
    d="M0 -12C8 -2 10 4 6 9C2 13 -4 12 -7 8C-9 3 -6 -3 0 -12Z"
    strokeWidth="5"
  />
);

const note = (
  <g className="dark:stroke-ink">
    <path d="M0 0V-28L18 -33V-6" strokeWidth="6" />
    <path d="M-7 1H-3M11 -5H15" strokeWidth="10" />
  </g>
);

type PoseProps = Record<"body" | "belly" | "rings", string> & {
  shell: string; // where he holds the conch
  look: string; // how he holds his head
  reach: string; // and his fin
  face: ReactNode;
  children?: ReactNode;
};

function Pose({
  body,
  belly,
  rings,
  shell,
  look,
  reach,
  face,
  children,
}: PoseProps) {
  return (
    <>
      <path
        className="fill-coral"
        d="M166 116C202 106 220 136 206 168C190 168 174 160 162 146Z"
      />
      <path d="M182 126L204 128M176 144L206 150" strokeWidth="6" />
      <g transform={shell}>{conch}</g>
      {children}
      <path className="fill-sun" d={body} />
      <path fill="#f8dd9e" stroke="none" d={belly} />
      <path d={rings} strokeWidth="6" />
      <path d={body} />
      <g transform={look}>
        <path
          className="fill-sun"
          d="M120 27L119 10Q132 8 139 19L148 1Q162 4 165 21L181 12Q190 24 183 40C187 46 188 54 188 62C190 90 174 108 148 110C134 112 120 108 110 98L64 98C54 104 42 96 44 80C46 64 62 62 68 70L102 62C101 47 108 35 120 27Z"
        />
        {face}
      </g>
      <g transform={`translate(144 132) ${reach}`}>{fin}</g>
    </>
  );
}

function Eyes({ shine }: { shine: string }) {
  return (
    <>
      <g className="fill-deep" stroke="none">
        <ellipse cx="148" cy="63" rx="9.5" ry="12.5" />
        <ellipse cx="119" cy="62" rx="8" ry="11.5" />
      </g>
      <path className="stroke-white" d={shine} strokeWidth="7.5" />
    </>
  );
}

/** The seahorse with a conch: he plays it for every arrival and every catch. */
export function Rumbo() {
  return (
    <Looks
      of="pose"
      rest={
        <g transform="translate(4 -4)">
          <Pose
            body="M132 90C130 94 120 105 115 115C111 125 103 138 104 150C105 163 115 180 123 190C131 200 144 205 150 210C157 215 161 217 161 221C162 225 159 232 154 235C148 238 139 240 129 242C119 243 106 244 96 242C85 241 74 237 67 232C59 226 53 218 51 210C49 203 53 191 53 187A5.5 5.5 0 0 0 43 185C42 190 35 204 37 214C40 224 48 237 57 244C66 252 80 257 92 260C105 263 119 263 131 262C143 262 157 261 166 255C176 249 186 236 189 225C191 214 185 200 182 190C178 179 171 170 169 162C167 155 168 151 168 146C168 141 168 140 169 133C169 126 171 110 172 106Z"
            belly="M129 95C127 98 121 107 117 112C113 118 109 121 107 130C105 139 105 155 107 164C110 174 117 183 123 190C129 197 138 202 142 206C147 209 149 209 152 212C155 214 158 218 159 219C158 218 155 214 152 212C149 209 145 211 142 206C140 201 137 190 135 182C134 174 132 166 131 158C131 150 132 143 132 137C133 130 135 125 136 119C137 113 138 103 138 99Z"
            rings="M111 124Q125 121 134 132M105 155Q118 146 132 151M118 183Q126 171 139 173M140 204Q142 192 154 191"
            shell="translate(103 146) rotate(18) scale(.87)"
            look=""
            reach=""
            face={
              <>
                <path
                  d="M52 88C66 93 85 93 96 88C102 85 105 81 105 75"
                  strokeWidth="7"
                />
                <Eyes shine="M144 58h.01M116 57h.01" />
                <path
                  d="M135 38C142 30 156 32 162 40M111 45C116 42 121 42 126 44"
                  strokeWidth="7"
                />
              </>
            }
          />
        </g>
      }
      record={
        <g transform="translate(28 14) scale(.94)">
          <Pose
            body="M133 90C130 95 120 106 115 116C111 126 105 141 106 153C108 165 120 180 126 189C133 197 142 198 146 203C149 207 149 212 146 216C142 221 134 227 125 228C117 229 105 226 95 221C86 216 75 206 68 196C60 186 55 174 50 161C45 149 43 134 40 120C36 107 34 91 28 79C23 68 12 55 9 51A6 6 0 0 0 -1 57C2 62 11 74 16 85C20 96 21 110 24 124C27 137 29 153 34 167C39 181 44 196 52 208C61 220 72 232 85 239C97 246 113 253 127 252C140 251 157 245 166 236C175 226 181 209 182 197C184 185 176 172 174 163C172 154 170 148 170 143C169 138 169 138 169 132C169 126 171 110 171 106Z"
            belly="M129 95C127 98 120 107 117 113C113 119 108 124 107 133C106 142 108 158 111 168C114 177 121 183 126 189C131 195 138 200 142 203C145 205 145 202 146 203C147 205 147 210 147 211C147 210 147 205 146 203C145 202 143 206 142 203C141 199 140 189 139 182C138 174 135 166 134 159C133 151 133 144 133 137C134 131 135 125 136 119C137 113 138 103 138 99Z"
            rings="M111 126Q125 122 135 132M108 158Q119 148 134 152M123 183Q130 172 143 173M140 201Q144 190 156 190"
            shell="rotate(24 150 100) translate(44 80) rotate(94) scale(.94)"
            look="rotate(24 150 100)"
            reach="rotate(38)"
            face={
              <>
                <path d="M137 65C141 53 156 53 160 65M110 64C113 53 125 53 128 64" />
                <path
                  d="M136 42C143 34 154 34 161 41M111 43C115 38 121 37 126 40"
                  strokeWidth="7"
                />
                <ellipse
                  cx="108"
                  cy="84"
                  rx="10"
                  ry="8"
                  fill="#f0a18b"
                  stroke="none"
                />
              </>
            }
          />
          <g transform="translate(78 168)">{note}</g>
          <g transform="translate(222 20) scale(.85)">{note}</g>
        </g>
      }
      error={
        <g transform="translate(6 0)">
          <Pose
            body="M132 90C130 94 120 105 115 115C111 125 103 138 104 150C105 163 115 180 122 189C130 199 142 203 147 208C152 212 154 213 153 216C153 219 150 225 143 226C137 228 125 227 116 224C107 221 98 213 91 207C83 201 78 192 72 186C65 181 55 175 52 173A6 6 0 0 0 44 183C47 185 55 191 60 198C66 204 70 213 77 221C85 229 96 239 108 244C120 249 137 252 149 250C160 247 173 237 179 228C184 218 182 203 181 192C179 181 172 171 170 163C167 155 168 151 168 146C168 141 168 140 169 133C169 126 171 110 172 106Z"
            belly="M129 95C127 98 121 107 117 112C113 118 109 121 107 130C105 139 105 155 107 165C110 175 117 183 122 189C128 196 137 202 141 205C145 208 146 207 148 209C150 210 151 213 152 214C151 213 150 210 148 209C146 207 143 209 141 205C139 200 137 190 135 182C134 174 132 166 131 158C131 151 132 143 132 137C133 130 135 125 136 119C137 113 138 103 138 99Z"
            rings="M111 124Q125 121 134 132M106 156Q117 147 132 151M118 183Q126 171 139 172M139 203Q141 192 153 191"
            shell="translate(80 142) rotate(62) scale(.94)"
            look="rotate(-8 150 100)"
            reach="rotate(-14)"
            face={
              <>
                <path
                  d="M54 90C64 87 74 94 85 90C93 87 98 87 103 83"
                  strokeWidth="7"
                />
                <Eyes shine="M143 68h.01M114 67h.01" />
                <path
                  d="M136 36C143 28 156 30 162 38M110 47C115 45 121 45 126 47"
                  strokeWidth="7"
                />
              </>
            }
          >
            <g transform="translate(30 222)">{drop}</g>
            <g transform="translate(52 244) scale(.8)">{drop}</g>
          </Pose>
        </g>
      }
    />
  );
}

const pose = (name: string, loops?: boolean): Move => ({
  seconds: 3,
  loops,
  still: 0,
  looks: { pose: `0 ${name}` },
});

export const rumbo: Moves = {
  idle: pose("rest"),
  hello: pose("rest"),
  catch: pose("record"),
  record: pose("record"),
  wait: pose("rest", true),
  empty: pose("rest", true),
  error: pose("error", true),
  whims: [pose("rest")],
};
