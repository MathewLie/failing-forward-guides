import type { IllustrationProps } from '../types'

/**
 * Hand-drawn, stylized side view of a road bike (drive side, facing right).
 * Coordinates live in the viewBox set in topic.json ("60 80 880 545").
 *
 * Conventions every topic illustration follows:
 *  - Each part is one <g {...part('id', tone)}> whose id matches parts.json.
 *  - Draw with `currentColor` for strokes/fills you want to light up when the
 *    part is highlighted. The explorer swaps the color + adds the glow.
 *  - `className="draw"` + pathLength={1} on a stroke gives it the intro draw-on animation.
 */

const REAR = { x: 250, y: 440 }
const FRONT = { x: 750, y: 440 }
const BB = { x: 454, y: 475 }

const RIM_R = 150
const TIRE_R = 166

function spokes(cx: number, cy: number, count = 20) {
  const lines = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    // alternate flange offset so it reads as laced, not a sunburst
    const inner = i % 2 === 0 ? 9 : 13
    const a2 = a + (i % 2 === 0 ? 0.18 : -0.18)
    lines.push(
      <line
        key={i}
        x1={cx + Math.cos(a2) * inner}
        y1={cy + Math.sin(a2) * inner}
        x2={cx + Math.cos(a) * (RIM_R - 9)}
        y2={cy + Math.sin(a) * (RIM_R - 9)}
      />,
    )
  }
  return lines
}

function Bottle({ x, y, angle, length = 86, flip = false }: { x: number; y: number; angle: number; length?: number; flip?: boolean }) {
  // Local coords: bottle runs along +x, centered on (0,0). Cap at +x end.
  const h = length / 2
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})${flip ? ' scale(1 -1)' : ''}`}>
      <rect x={-h} y={-12} width={length - 10} height={24} rx={8} fill="currentColor" fillOpacity={0.18} stroke="currentColor" strokeWidth={2.5} />
      <rect x={h - 12} y={-6} width={12} height={12} rx={3} fill="currentColor" />
      {/* cage wires */}
      <path d={`M${-h + 8} 13 L${-h + 14} -13 M${h - 26} 13 L${h - 20} -13`} stroke="currentColor" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <path d={`M${-h + 6} 14 L${h - 22} 14`} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

export default function BikeIllustration({ part, showAddons }: IllustrationProps) {
  return (
    <>
      {/* ---------- REAR WHEEL & DRIVETRAIN (back layer) ---------- */}
      <g {...part('tires', 'tire')}>
        <circle className="draw" pathLength={1} cx={REAR.x} cy={REAR.y} r={TIRE_R} fill="none" stroke="currentColor" strokeWidth={14} />
        <circle className="draw" pathLength={1} cx={FRONT.x} cy={FRONT.y} r={TIRE_R} fill="none" stroke="currentColor" strokeWidth={14} />
        {/* tread highlight */}
        <circle cx={REAR.x} cy={REAR.y} r={TIRE_R + 5} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="3 9" />
        <circle cx={FRONT.x} cy={FRONT.y} r={TIRE_R + 5} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="3 9" />
      </g>

      <g {...part('wheels', 'mid')}>
        {/* deep-section rims */}
        <circle className="draw" pathLength={1} cx={REAR.x} cy={REAR.y} r={RIM_R} fill="none" stroke="currentColor" strokeWidth={18} />
        <circle className="draw" pathLength={1} cx={FRONT.x} cy={FRONT.y} r={RIM_R} fill="none" stroke="currentColor" strokeWidth={18} />
        <circle cx={REAR.x} cy={REAR.y} r={RIM_R - 9} fill="none" stroke="var(--bike-bg)" strokeWidth={1.5} />
        <circle cx={FRONT.x} cy={FRONT.y} r={RIM_R - 9} fill="none" stroke="var(--bike-bg)" strokeWidth={1.5} />
        <g stroke="currentColor" strokeWidth={1.4} strokeOpacity={0.75}>
          {spokes(REAR.x, REAR.y)}
          {spokes(FRONT.x, FRONT.y)}
        </g>
      </g>

      <g {...part('hubs', 'mid')}>
        <circle cx={REAR.x} cy={REAR.y} r={15} fill="var(--bike-bg)" stroke="currentColor" strokeWidth={3} />
        <circle cx={REAR.x} cy={REAR.y} r={6} fill="currentColor" />
        <circle cx={FRONT.x} cy={FRONT.y} r={15} fill="var(--bike-bg)" stroke="currentColor" strokeWidth={3} />
        <circle cx={FRONT.x} cy={FRONT.y} r={6} fill="currentColor" />
      </g>

      <g {...part('brakes', 'dark')}>
        {/* rear rotor (non-drive side, so drawn faint) + caliper */}
        <circle cx={REAR.x} cy={REAR.y} r={38} fill="none" stroke="currentColor" strokeWidth={3} strokeOpacity={0.45} />
        <rect x={262} y={392} width={26} height={13} rx={4} fill="currentColor" transform="rotate(-35 275 398)" />
        {/* front rotor + caliper on the back of the fork leg */}
        <circle cx={FRONT.x} cy={FRONT.y} r={38} fill="none" stroke="currentColor" strokeWidth={3.5} />
        <circle cx={FRONT.x} cy={FRONT.y} r={30} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="2 6" />
        <rect x={711} y={404} width={28} height={14} rx={4} fill="currentColor" transform="rotate(-45 725 411)" />
      </g>

      <g {...part('cassette', 'mid')}>
        {[30, 26, 22, 18, 14].map((r) => (
          <circle key={r} cx={REAR.x} cy={REAR.y} r={r} fill="none" stroke="currentColor" strokeWidth={2.6} strokeDasharray="2.2 1.6" />
        ))}
      </g>

      <g {...part('chain', 'mid')}>
        <path
          d="M454 423 L250 418 A22 22 0 0 0 232 453 L240 474 M241 486 L252 506 A8 8 0 0 0 266 516 L454 527"
          fill="none"
          stroke="currentColor"
          strokeWidth={4.5}
          strokeDasharray="5 2.5"
          strokeLinejoin="round"
        />
      </g>

      <g {...part('rear-derailleur', 'mid')}>
        {/* hanger + parallelogram body */}
        <path d="M252 446 L262 458 L240 472" fill="none" stroke="currentColor" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {/* cage plate */}
        <line x1={246} y1={480} x2={259} y2={510} stroke="currentColor" strokeWidth={10} strokeLinecap="round" />
        {/* jockey wheels */}
        <circle cx={246} cy={480} r={7} fill="var(--bike-bg)" stroke="currentColor" strokeWidth={2.5} />
        <circle cx={259} cy={510} r={7} fill="var(--bike-bg)" stroke="currentColor" strokeWidth={2.5} />
      </g>

      {/* ---------- FRAME ---------- */}
      <g {...part('fork', 'light')}>
        <path className="draw" pathLength={1} d="M694 258 C714 322 738 388 750 440" fill="none" stroke="currentColor" strokeWidth={11} strokeLinecap="round" />
      </g>

      <g {...part('frame', 'light')} strokeLinecap="round" fill="none" stroke="currentColor">
        {/* chainstay + seatstay */}
        <line className="draw" pathLength={1} x1={BB.x} y1={BB.y} x2={REAR.x} y2={REAR.y} strokeWidth={10} />
        <line className="draw" pathLength={1} x1={386} y1={250} x2={REAR.x} y2={REAR.y} strokeWidth={8} />
        {/* seat tube */}
        <line className="draw" pathLength={1} x1={BB.x} y1={BB.y} x2={384} y2={238} strokeWidth={14} />
        {/* top tube */}
        <line className="draw" pathLength={1} x1={384} y1={242} x2={676} y2={198} strokeWidth={13} />
        {/* down tube */}
        <line className="draw" pathLength={1} x1={690} y1={240} x2={BB.x} y2={BB.y} strokeWidth={19} />
        {/* head tube */}
        <line x1={673} y1={188} x2={694} y2={256} strokeWidth={21} />
        {/* bottom bracket shell + dropout */}
        <circle cx={BB.x} cy={BB.y} r={13} fill="currentColor" />
        <circle cx={REAR.x} cy={REAR.y} r={9} fill="currentColor" stroke="none" />
      </g>

      <g {...part('bottle-cages', 'mid')}>
        <Bottle x={561} y={340} angle={-45} />
        <Bottle x={436} y={338} angle={-106.5} length={78} flip />
      </g>

      <g {...part('headset', 'mid')}>
        {/* top cup + spacers, bottom cup */}
        <line x1={673} y1={187} x2={670} y2={178} stroke="currentColor" strokeWidth={24} />
        <line x1={694} y1={257} x2={696} y2={264} stroke="currentColor" strokeWidth={24} />
        <line x1={670} y1={178} x2={666} y2={168} stroke="currentColor" strokeWidth={17} strokeDasharray="3 2" />
      </g>

      <g {...part('stem', 'mid')} strokeLinecap="round">
        <line x1={667} y1={176} x2={661} y2={154} stroke="currentColor" strokeWidth={21} />
        <line x1={664} y1={165} x2={722} y2={160} stroke="currentColor" strokeWidth={14} />
      </g>

      <g {...part('handlebars', 'light')}>
        <path
          className="draw"
          pathLength={1}
          d="M714 160 L758 158 C790 156 798 202 770 219 C758 227 744 230 730 228"
          fill="none"
          stroke="currentColor"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <circle cx={722} cy={160} r={8} fill="currentColor" />
      </g>

      <g {...part('brake-shift-levers', 'mid')}>
        {/* hood */}
        <path d="M762 160 C770 147 792 144 801 152 C806 158 803 168 794 171 L774 173 Z" fill="currentColor" />
        {/* lever blade */}
        <path d="M797 168 C810 186 808 210 791 228" fill="none" stroke="currentColor" strokeWidth={6.5} strokeLinecap="round" />
      </g>

      {/* ---------- DRIVETRAIN (front) ---------- */}
      <g {...part('front-derailleur', 'mid')}>
        <rect x={427} y={396} width={14} height={16} rx={3} fill="currentColor" transform="rotate(16 434 404)" />
        <path d="M432 412 C446 402 472 405 484 418 L479 425 C467 414 448 412 436 420 Z" fill="currentColor" />
      </g>

      <g {...part('crankset', 'light')}>
        {/* far-side crank arm (faint) */}
        <line x1={BB.x} y1={BB.y} x2={398} y2={408} stroke="currentColor" strokeOpacity={0.3} strokeWidth={11} strokeLinecap="round" />
        {/* chainrings */}
        <circle cx={BB.x} cy={BB.y} r={52} fill="none" stroke="currentColor" strokeWidth={5} strokeDasharray="2.6 2.2" />
        <circle cx={BB.x} cy={BB.y} r={48} fill="none" stroke="currentColor" strokeWidth={2.5} />
        <circle cx={BB.x} cy={BB.y} r={37} fill="none" stroke="currentColor" strokeWidth={2.5} strokeOpacity={0.6} />
        {/* spider */}
        <g stroke="currentColor" strokeWidth={6} strokeLinecap="round">
          {[0, 72, 144, 216, 288].map((a) => {
            const r = (a * Math.PI) / 180
            return <line key={a} x1={BB.x} y1={BB.y} x2={BB.x + Math.cos(r) * 46} y2={BB.y + Math.sin(r) * 46} />
          })}
        </g>
        {/* drive-side crank arm */}
        <line x1={BB.x} y1={BB.y} x2={510} y2={542} stroke="currentColor" strokeWidth={13} strokeLinecap="round" />
        <circle cx={BB.x} cy={BB.y} r={10} fill="var(--bike-bg)" stroke="currentColor" strokeWidth={3} />
      </g>

      <g {...part('pedals', 'mid')}>
        <rect x={494} y={538} width={34} height={10} rx={4} fill="currentColor" />
        <circle cx={510} cy={543} r={4} fill="var(--bike-bg)" />
        <rect x={384} y={404} width={28} height={8} rx={3} fill="currentColor" fillOpacity={0.35} />
      </g>

      {/* ---------- SEAT ---------- */}
      <g {...part('seatpost', 'mid')}>
        <line x1={384} y1={240} x2={362} y2={160} stroke="currentColor" strokeWidth={10} strokeLinecap="round" />
        <rect x={352} y={152} width={20} height={10} rx={3} fill="currentColor" />
      </g>

      <g {...part('saddle', 'light')}>
        <path d="M326 156 L404 154" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
        <path
          d="M298 141 C300 135 332 135 362 140 L420 145 C430 146 432 152 422 153 L330 155 C310 156 296 151 298 141 Z"
          fill="currentColor"
        />
      </g>

      {/* ---------- TRI ADD-ONS (overlay) ---------- */}
      {showAddons && (
        <g className="addon-in">
          <g {...part('rear-hydration', 'mid')}>
            <path d="M336 156 L292 166 L278 160" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <g opacity={0.45}>
              <Bottle x={276} y={118} angle={-72} length={72} />
            </g>
            <Bottle x={262} y={122} angle={-72} length={72} />
          </g>

          <g {...part('bento-box', 'mid')}>
            <g transform="rotate(-8.6 632 196)">
              <rect x={604} y={172} width={58} height={24} rx={7} fill="currentColor" fillOpacity={0.2} stroke="currentColor" strokeWidth={2.5} />
              <path d="M608 178 L658 178" stroke="currentColor" strokeWidth={2} strokeDasharray="3 2" />
              <rect x={649} y={174} width={8} height={5} rx={1.5} fill="currentColor" />
            </g>
          </g>

          <g {...part('aero-bars', 'light')}>
            {/* risers / brackets */}
            <path d="M712 159 L716 141 M740 158 L742 140" stroke="currentColor" strokeWidth={6} strokeLinecap="round" />
            {/* arm pad */}
            <rect x={698} y={128} width={56} height={10} rx={5} fill="currentColor" />
            {/* extension with ski-bend tip */}
            <path d="M722 146 L822 140 C834 139 842 134 846 124" fill="none" stroke="currentColor" strokeWidth={7} strokeLinecap="round" />
          </g>
        </g>
      )}
    </>
  )
}
