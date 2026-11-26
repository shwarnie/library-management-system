/**
 * Shani's little reading companion.
 *
 * Drawn as an inline SVG doodle so it keeps the hand-drawn, slightly wobbly
 * ink-and-marker look of the Shani finds banner (same red, black outlines and
 * cream paper). No gradients or 3D shading on purpose.
 *
 * The `mood` prop drives the CSS: idle, reach, pull, cheer and shy.
 */
function Mascot({ mood = 'idle', message = '' }) {
  return (
    <div className={`mascot mascot-${mood}`}>
      {message && (
        <p className="mascot-say" aria-hidden="true">
          {message}
        </p>
      )}

      <svg
        className="mascot-art"
        viewBox="0 0 200 232"
        aria-hidden="true"
        focusable="false"
      >
        <ellipse className="mascot-shadow" cx="101" cy="216" rx="52" ry="9" />

        <g className="mascot-rig">
          <g className="mascot-figure">
            <g className="mascot-legs">
              <path d="M85 178 C83 188 81 196 80 202" />
              <path d="M115 178 C117 188 119 196 120 202" />
              <path d="M80 202 C74 205 67 204 62 201" />
              <path d="M120 202 C126 205 133 204 138 201" />
            </g>

            <path
              className="mascot-jumper"
              d="M69 129 C82 117 120 117 133 129 C140 147 141 166 138 181 C118 189 84 189 64 181 C61 166 62 147 69 129 Z"
            />

            <path className="mascot-collar" d="M87 123 C93 132 109 132 115 123" />
            <path className="mascot-crease" d="M78 161 C86 165 96 166 101 166" />
            <path className="mascot-crease" d="M124 161 C118 165 110 167 106 167" />

            <g className="mascot-head">
              <path
                className="mascot-face"
                d="M55 82 C55 48 75 31 101 31 C127 31 147 48 147 82 C147 111 128 129 101 129 C74 129 55 111 55 82 Z"
              />
              <path
                className="mascot-hair"
                d="M56 74 C56 45 76 27 102 27 C128 27 146 44 146 72"
              />
              <path className="mascot-hair-thin" d="M72 48 C84 37 99 33 112 36" />
              <path className="mascot-hair-thin" d="M117 37 C129 42 137 51 140 63" />
              <path className="mascot-hair-thin" d="M104 27 C107 18 114 14 121 15" />

              <g className="mascot-eyes">
                <circle cx="86" cy="86" r="5" />
                <circle cx="117" cy="84" r="5" />
              </g>
              <path className="mascot-brow" d="M77 73 C82 69 89 69 94 72" />
              <path className="mascot-brow" d="M109 71 C115 68 122 69 127 73" />
              <path className="mascot-smile" d="M90 103 C97 111 106 111 113 102" />
              <ellipse className="mascot-cheek" cx="73" cy="98" rx="7" ry="4" />
              <ellipse className="mascot-cheek" cx="130" cy="96" rx="7" ry="4" />
              <path className="mascot-ear" d="M54 86 C49 84 46 88 48 92" />
              <path className="mascot-ear" d="M148 84 C153 82 156 86 154 90" />
            </g>

            <g className="mascot-arm mascot-arm-reach">
              <path d="M78 142 C69 150 55 157 43 157" />
              <path d="M43 157 C36 156 31 151 33 145" />
              <path d="M41 149 C36 154 38 159 44 160" opacity="0.7" />
            </g>

            <g className="mascot-arm mascot-arm-hold">
              <path d="M130 142 C141 148 149 156 152 163" />
            </g>

            <g className="mascot-handbook">
              <rect x="141" y="157" width="29" height="21" rx="3" transform="rotate(-8 155 167)" />
              <path d="M147 162 H166" />
              <path d="M147 168 H161" opacity="0.55" />
            </g>

            <g className="mascot-sparkles">
              <path d="M34 52 L37.4 60.6 L46 64 L37.4 67.4 L34 76 L30.6 67.4 L22 64 L30.6 60.6 Z" />
              <path d="M166 64 L168.6 70.4 L175 73 L168.6 75.6 L166 82 L163.4 75.6 L157 73 L163.4 70.4 Z" />
              <path d="M150 20 L152 25 L157 27 L152 29 L150 34 L148 29 L143 27 L148 25 Z" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

export default Mascot;
