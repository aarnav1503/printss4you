export function SvgDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="gBanner" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1F3A9E" />
          <stop offset=".55" stopColor="#7A1FA0" />
          <stop offset="1" stopColor="#F57A1F" />
        </linearGradient>
        <linearGradient id="gPam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#E4EAFB" />
        </linearGradient>

        <symbol id="a-card" viewBox="0 0 240 140">
          <rect
            x="2"
            y="2"
            width="236"
            height="136"
            rx="12"
            fill="#fff"
            stroke="#E4DCCB"
            strokeWidth="2"
          />
          <rect x="222" y="2" width="16" height="136" rx="0" fill="#1F3A9E" />
          <rect x="226" y="2" width="12" height="136" fill="#12A4DC" />
          <rect x="232" y="2" width="6" height="136" rx="0" fill="#FFC21A" />
          <circle cx="38" cy="38" r="15" fill="#16163A" />
          <path d="M30 44 L38 28 L46 44 Z" fill="#E6177F" />
          <text
            x="62"
            y="36"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="19"
            fill="#1F3A9E"
          >
            printss4you
          </text>
          <text
            x="62"
            y="49"
            fontFamily="DM Sans,sans-serif"
            fontSize="7"
            letterSpacing="1.6"
            fill="#8A8AA6"
          >
            PRINT YOUR IDEAS
          </text>
          <text
            x="22"
            y="86"
            fontFamily="DM Sans,sans-serif"
            fontWeight="700"
            fontSize="13"
            fill="#16163A"
          >
            Your Name
          </text>
          <text x="22" y="100" fontFamily="DM Sans,sans-serif" fontSize="9" fill="#6B6B88">
            Managing Director
          </text>
          <rect x="22" y="112" width="130" height="3" rx="2" fill="#ECE4D6" />
          <rect x="22" y="120" width="90" height="3" rx="2" fill="#ECE4D6" />
          <g fill="#16163A">
            <rect
              x="170"
              y="78"
              width="40"
              height="40"
              rx="4"
              fill="#fff"
              stroke="#16163A"
              strokeWidth="2"
            />
            <rect x="176" y="84" width="10" height="10" />
            <rect x="194" y="84" width="10" height="10" />
            <rect x="176" y="102" width="10" height="10" />
            <rect x="192" y="100" width="4" height="4" />
            <rect x="198" y="106" width="6" height="6" />
          </g>
        </symbol>

        <symbol id="a-card2" viewBox="0 0 240 140">
          <rect x="2" y="2" width="236" height="136" rx="12" fill="#16163A" />
          <path
            d="M200 2 H226 A12 12 0 0 1 238 14 V126 A12 12 0 0 1 226 138 H168 Z"
            fill="#E6177F"
            opacity=".95"
          />
          <path
            d="M220 2 H226 A12 12 0 0 1 238 14 V126 A12 12 0 0 1 226 138 H196 Z"
            fill="#FFC21A"
          />
          <circle cx="82" cy="52" r="22" fill="#fff" />
          <path d="M70 62 L82 38 L94 62 Z" fill="#E6177F" />
          <rect x="78" y="46" width="8" height="20" fill="#12A4DC" />
          <text
            x="34"
            y="104"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="26"
            fill="#fff"
          >
            printss<tspan fill="#FFC21A">4you</tspan>
          </text>
          <text
            x="35"
            y="120"
            fontFamily="DM Sans,sans-serif"
            fontSize="8"
            letterSpacing="2"
            fill="#B6B6D6"
          >
            PRINT YOUR IDEAS
          </text>
        </symbol>

        <symbol id="a-sticker" viewBox="0 0 150 150">
          <circle cx="75" cy="75" r="72" fill="#fff" stroke="#E4DCCB" strokeWidth="2" />
          <circle
            cx="75"
            cy="75"
            r="60"
            fill="none"
            stroke="#E6177F"
            strokeWidth="2"
            strokeDasharray="3 6"
          />
          <text
            x="75"
            y="70"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="27"
            fill="#16163A"
          >
            Thank
          </text>
          <text
            x="75"
            y="98"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="27"
            fill="#E6177F"
          >
            You!
          </text>
          <path
            d="M75 118 c-9-7-14-11-14-16 a7 7 0 0 1 14-3 a7 7 0 0 1 14 3 c0 5-5 9-14 16z"
            fill="#E6177F"
            transform="translate(0,2) scale(.8) translate(18,20)"
          />
        </symbol>

        <symbol id="a-sticker2" viewBox="0 0 150 150">
          <circle cx="75" cy="75" r="72" fill="#1E9150" />
          <circle cx="75" cy="75" r="64" fill="none" stroke="#fff" strokeWidth="2" />
          <text
            x="75"
            y="68"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="22"
            fill="#fff"
            fontStyle="italic"
          >
            Good
          </text>
          <text
            x="75"
            y="92"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="16"
            fill="#fff"
          >
            THINGS
          </text>
          <text
            x="75"
            y="110"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="16"
            fill="#FFC21A"
          >
            TAKE TIME
          </text>
        </symbol>

        <symbol id="a-bill" viewBox="0 0 200 240">
          <path d="M14 30 L186 22 L190 208 L22 222 Z" fill="#FFC21A" />
          <rect
            x="6"
            y="10"
            width="170"
            height="200"
            rx="6"
            fill="#fff"
            stroke="#DCD3C0"
            strokeWidth="1.5"
          />
          <rect x="6" y="10" width="170" height="26" rx="6" fill="#F8B7D6" />
          <text
            x="20"
            y="62"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="16"
            fill="#1F3A9E"
          >
            BILL BOOK
          </text>
          <text
            x="162"
            y="62"
            textAnchor="end"
            fontFamily="DM Sans,sans-serif"
            fontSize="8"
            fill="#E6177F"
            fontWeight="700"
          >
            No. 001
          </text>
          <g stroke="#B9C4EA" strokeWidth="1.2">
            <line x1="20" y1="80" x2="100" y2="80" />
            <line x1="112" y1="80" x2="162" y2="80" />
            <line x1="20" y1="94" x2="162" y2="94" />
          </g>
          <rect
            x="20"
            y="104"
            width="142"
            height="84"
            fill="none"
            stroke="#1F3A9E"
            strokeWidth="1.4"
          />
          <g stroke="#1F3A9E" strokeWidth="1">
            <line x1="20" y1="116" x2="162" y2="116" />
            <line x1="36" y1="104" x2="36" y2="188" />
            <line x1="104" y1="104" x2="104" y2="188" />
            <line x1="124" y1="104" x2="124" y2="188" />
            <line x1="20" y1="132" x2="162" y2="132" />
            <line x1="20" y1="146" x2="162" y2="146" />
            <line x1="20" y1="160" x2="162" y2="160" />
            <line x1="20" y1="174" x2="162" y2="174" />
          </g>
          <text
            x="124"
            y="200"
            fontFamily="DM Sans,sans-serif"
            fontSize="8"
            fontWeight="700"
            fill="#1F3A9E"
          >
            Total ₹
          </text>
        </symbol>

        <symbol id="a-wed" viewBox="0 0 180 240">
          <rect x="4" y="4" width="172" height="232" rx="8" fill="#6E1230" />
          <rect
            x="14"
            y="14"
            width="152"
            height="212"
            rx="4"
            fill="none"
            stroke="#F0C766"
            strokeWidth="2"
          />
          <rect
            x="20"
            y="20"
            width="140"
            height="200"
            rx="2"
            fill="none"
            stroke="#F0C766"
            strokeWidth=".8"
            strokeDasharray="2 3"
          />
          <path
            d="M90 36 c-10-12-26-6-20 6 c3 6 12 8 20 14 c8-6 17-8 20-14 c6-12-10-18-20-6z"
            fill="#F0C766"
            opacity=".9"
          />
          <text
            x="90"
            y="104"
            textAnchor="middle"
            fontFamily="Georgia,serif"
            fontSize="13"
            letterSpacing="2"
            fill="#F0C766"
          >
            WEDDING
          </text>
          <text
            x="90"
            y="120"
            textAnchor="middle"
            fontFamily="Georgia,serif"
            fontSize="10"
            letterSpacing="3"
            fill="#F0C766"
          >
            INVITATION
          </text>
          <text
            x="90"
            y="156"
            textAnchor="middle"
            fontFamily="Georgia,serif"
            fontStyle="italic"
            fontSize="24"
            fill="#FFE9B0"
          >
            Aarav
          </text>
          <text
            x="90"
            y="176"
            textAnchor="middle"
            fontFamily="Georgia,serif"
            fontStyle="italic"
            fontSize="16"
            fill="#F0C766"
          >
            &amp;
          </text>
          <text
            x="90"
            y="198"
            textAnchor="middle"
            fontFamily="Georgia,serif"
            fontStyle="italic"
            fontSize="24"
            fill="#FFE9B0"
          >
            Diya
          </text>
        </symbol>

        <symbol id="a-pam" viewBox="0 0 200 240">
          <rect
            x="22"
            y="14"
            width="168"
            height="220"
            rx="6"
            fill="#FFC21A"
            transform="rotate(6 100 120)"
          />
          <rect
            x="14"
            y="8"
            width="168"
            height="220"
            rx="6"
            fill="#12A4DC"
            transform="rotate(-3 100 120)"
          />
          <rect
            x="10"
            y="14"
            width="168"
            height="220"
            rx="6"
            fill="url(#gPam)"
            stroke="#D5DDF5"
            strokeWidth="1.5"
          />
          <path d="M10 160 L178 120 V234 H10Z" fill="#1F3A9E" />
          <text
            x="26"
            y="58"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="25"
            fill="#1F3A9E"
          >
            GROW
          </text>
          <text
            x="26"
            y="84"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="25"
            fill="#1F3A9E"
          >
            YOUR
          </text>
          <text
            x="26"
            y="110"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="25"
            fill="#E6177F"
          >
            BUSINESS
          </text>
          <g fill="#FFC21A">
            <rect x="104" y="186" width="14" height="36" rx="2" />
            <rect x="126" y="170" width="14" height="52" rx="2" />
            <rect x="148" y="150" width="14" height="72" rx="2" />
          </g>
          <path
            d="M100 178 L150 134"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M138 132 L152 132 L152 146"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </symbol>

        <symbol id="a-banner" viewBox="0 0 360 130">
          <rect x="0" y="0" width="360" height="130" rx="8" fill="url(#gBanner)" />
          <g fill="#fff" opacity=".9">
            <circle cx="10" cy="10" r="4" />
            <circle cx="350" cy="10" r="4" />
            <circle cx="10" cy="120" r="4" />
            <circle cx="350" cy="120" r="4" />
          </g>
          <text
            x="180"
            y="44"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="31"
            fill="#fff"
          >
            WE DESIGN
          </text>
          <text
            x="180"
            y="80"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="31"
            fill="#FFC21A"
          >
            WE PRINT
          </text>
          <text
            x="180"
            y="116"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="31"
            fill="#fff"
          >
            WE DELIVER
          </text>
        </symbol>

        <symbol id="a-poster" viewBox="0 0 150 210">
          <rect
            x="4"
            y="4"
            width="142"
            height="202"
            rx="6"
            fill="#fff"
            stroke="#E4DCCB"
            strokeWidth="2"
          />
          <rect x="14" y="14" width="122" height="104" rx="4" fill="#12A4DC" />
          <circle cx="50" cy="52" r="20" fill="#FFC21A" />
          <path d="M14 118 L60 70 L90 100 L110 80 L136 108 V118Z" fill="#1E9150" />
          <text
            x="75"
            y="150"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque,Trebuchet MS,sans-serif"
            fontWeight="800"
            fontSize="19"
            fill="#16163A"
          >
            BIG SALE
          </text>
          <rect x="35" y="164" width="80" height="20" rx="10" fill="#E6177F" />
          <text
            x="75"
            y="178"
            textAnchor="middle"
            fontFamily="DM Sans,sans-serif"
            fontWeight="700"
            fontSize="10"
            fill="#fff"
          >
            VISIT US
          </text>
        </symbol>
      </defs>
    </svg>
  );
}
