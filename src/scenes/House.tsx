import { Beam, Block, TrackPart } from './geometry'
import type { Vec3 } from '../timeline/core'
import {
  Artwork, Bathroom, concrete, dark, Drapery, endGrain, FloorLamp, glass, Grounds, KitchenDetails, lamp,
  linen, paving, plaster, Prop, ResidenceSurfaces, rug, Soft, stone, timber, upholstery,
} from './ResidenceDetails'

function Window({ x, y, z, width, height, angle = 0 }: {
  x: number; y: number; z: number; width: number; height: number; angle?: number
}) {
  const count = Math.ceil(width / 1.21)
  return (
    <group position={[x, y, z]} rotation-y={angle}>
      <Block at={[0, 0, 0]} size={[width, height, .018]} material={glass} shadow={false} />
      {[-1, 1].map((side) => <Block key={side} at={[0, side * height / 2, .025]} size={[width + .06, .059, .101]} material={dark} />)}
      {Array.from({ length: count + 1 }, (_, i) => <Block key={i} at={[-width / 2 + i * width / count, 0, .025]}
        size={[.056, height, .105]} material={dark} />)}
      <Block at={[0, -height/2 + .024, -.068]} size={[width + .035,.030,.037]} material={timber} />
      <Block at={[0, height/2 - .023, -.061]} size={[width + .035,.026,.036]} material={timber} />
    </group>
  )
}

function Planter({ at, size = 1 }: { at: Vec3; size?: number }) {
  return <Prop name="plant" at={at} width={size * .61} />
}

function Chair({ at, angle = 0 }: { at: Vec3; angle?: number }) {
  return <group position={at} rotation-y={angle}>
    {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Block key={x * 2 + z} at={[x * .19, .225, z * .17]} size={[.05, .45, .05]} material={dark} />))}
    <Block at={[0, .45, 0]} size={[.49, .105, .45]} material={linen} />
    <Block at={[0, .68, -.198]} size={[.49, .38, .065]} material={timber} />
  </group>
}

function Lounge() {
  return (
    <TrackPart id="lounge">
      <Block at={[-2.82, .30, .96]} size={[2.64, .042, 2.5]} material={rug} />
      <Soft at={[-3.58, .555, .83]} size={[.98, .38, 2.46]} material={upholstery} />
      <Soft at={[-3.99, .82, .83]} size={[.19, .63, 2.50]} material={upholstery} />
      {[-.33, 1.99].map(z => <Soft key={z} at={[-3.52, .73, z]} size={[.93, .31, .19]} material={upholstery} />)}
      {[-.01, .76, 1.53].map(z => <group key={z}>
        <Soft at={[-3.48, .76, z]} size={[.74, .19, .74]} material={linen} />
        <Soft at={[-3.85, .905, z]} size={[.21, .43, .73]} material={linen} />
      </group>)}
      <Soft at={[-3.72, 1.01, .04]} size={[.18,.33,.30]} material={rug} tilt={.23} />
      <Soft at={[-3.72, .99, 1.68]} size={[.18,.28,.29]} material={endGrain} tilt={-.23} />
      <Soft at={[-2.36, .55, .84]} size={[.76, .095, 1.29]} material={stone} radius={.044} />
      <Block at={[-2.36, .40, .84]} size={[.50, .24, 1.10]} material={endGrain} />
      <Block at={[-2.34, .62, .68]} size={[.24, .055, .33]} material={dark} angle={.14} />
      <Block at={[-2.412, .596, 1.04]} size={[.24, .037, .31]} material={linen} angle={-.31} />
      <Prop name="chair" at={[-1.51, .29, 1.65]} width={.80} yaw={-1.35} />
      <Planter at={[-3.95, .28, 2.51]} size={.73} />
      <FloorLamp at={[-3.97,.29,-.48]} />
      <Artwork at={[-4.34, 1.67, .72]} yaw={Math.PI / 2} />
      <Drapery x={-4.03} y={1.52} z={2.84} width={.60} height={2.36} />
    </TrackPart>
  )
}

function Kitchen() {
  return (
    <TrackPart id="kitchen">
      <Block at={[.45, .75, -2.52]} size={[3.34, .92, .65]} material={timber} />
      <Block at={[.45, 1.24, -2.52]} size={[3.43, .105, .73]} material={stone} />
      <Block at={[.44, 2.21, -2.78]} size={[3.42, .63, .34]} material={endGrain} />
      <Block at={[.46, 1.89, -2.75]} size={[3.06, .043, .076]} material={lamp} shadow={false} />
      <Block at={[.12, .72, -.87]} size={[2.01, .86, .80]} material={endGrain} />
      <Block at={[.12, 1.19, -.87]} size={[2.17, .10, .94]} material={stone} />
      <Block at={[.58, 1.251, -.89]} size={[.53, .023, .42]} material={dark} />
      <Block at={[.84, 1.39, -1.12]} size={[.055, .31, .055]} material={dark} />
      <Block at={[.76, 1.53, -1.12]} size={[.19, .054, .055]} material={dark} />
      <Chair at={[-.6, .29, .02]} angle={Math.PI} />
      <Chair at={[.17, .29, .02]} angle={Math.PI} />
      <KitchenDetails />
    </TrackPart>
  )
}

export default function House() {
  return (
    <>
      <ResidenceSurfaces />
      <Grounds />
      <TrackPart id="foundation">
        <Block at={[0, .105, .2]} size={[9.88, .28, 6.82]} material={concrete} />
        <Block at={[0, .25, 0]} size={[9.10, .10, 5.93]} material={paving} />
        <Block at={[.32, .12, 3.73]} size={[3.17, .20, .46]} material={stone} />
        <Block at={[.32, .05, 4.07]} size={[3.4, .13, .29]} material={concrete} />
        <Planter at={[4.38, .25, 2.65]} />
        <Planter at={[-4.51, .25, 3.04]} size={.82} />
      </TrackPart>
      <TrackPart id="frame">
        {[-4.36, 4.36].flatMap(x => [-2.78, 2.78].map(z => <Block key={x + ':' + z} at={[x, 1.62, z]}
          size={[.18, 2.66, .18]} material={dark} />))}
        {[-2.91, 2.94].map(z => <Block key={z} at={[0, 2.83, z]} size={[8.98, .28, .22]} material={dark} />)}
        {[-4.47, 4.47].map(x => <Block key={x} at={[x, 2.83, 0]} size={[.24, .28, 6.02]} material={dark} />)}
      </TrackPart>
      <TrackPart id="ground-walls">
        <Block at={[0, 1.56, -2.96]} size={[9.04, 2.58, .19]} material={plaster} />
        <Block at={[-4.45, 1.56, -.84]} size={[.18, 2.58, 4.09]} material={concrete} />
        <Block at={[4.48, 1.55, -.92]} size={[.18, 2.58, 3.97]} material={stone} />
        <Block at={[-3.22, .36, -2.78]} size={[2.36, .15, .11]} material={timber} />
        <Block at={[.12, 2.58, -1.55]} size={[4.8, .035, .058]} material={lamp} shadow={false} />
      </TrackPart>
      <TrackPart id="stair">
        {Array.from({ length: 15 }, (_, i) => {
          const z = 1.45 - i * .253
          const top = .46 + i * .178
          return <Block key={i} at={[2.65, top - .063, z]} size={[1.50, .126, .281]} material={timber} />
        })}
        {[-1, 1].map(side => <Beam key={side} from={[2.65 + side * .64, .35, 1.52]} to={[2.65 + side * .64, 2.91, -2.21]} width={.105} material={dark} />)}
        <Beam from={[3.48, 1.22, 1.48]} to={[3.48, 3.87, -2.25]} width={.052} material={dark} />
        {[0, 4, 8, 12, 14].map(i => <Block key={i} at={[3.48, .82 + i * .178, 1.45 - i * .253]}
          size={[.035, .80, .042]} material={dark} />)}
      </TrackPart>
      <TrackPart id="upper-deck">
        <Block at={[-1.45, 2.99, 0]} size={[6.24, .28, 6.10]} material={stone} />
        <Block at={[4.14, 2.99, 0]} size={[1.00, .28, 6.10]} material={stone} />
        <Block at={[2.63, 2.99, 2.34]} size={[2.01, .28, 1.43]} material={stone} />
        <Block at={[2.63, 2.99, -2.71]} size={[2.01, .28, .68]} material={stone} />
        <Block at={[-1.45, 3.132, 0]} size={[6.22, .018, 6.05]} material={timber} />
        {[-2.91, 2.98].map(z => <Block key={z} at={[0, 2.944, z]} size={[9.34, .17, .16]} material={concrete} />)}
      </TrackPart>
      <TrackPart id="upper-walls">
        <Block at={[-1.37, 4.42, -2.96]} size={[6.46, 2.54, .18]} material={plaster} />
        <Block at={[4.29, 4.42, -2.96]} size={[.62, 2.54, .18]} material={plaster} />
        <Block at={[2.91, 3.61, -2.96]} size={[2.14, .92, .18]} material={plaster} />
        <Block at={[2.91, 5.38, -2.96]} size={[2.14, .62, .18]} material={plaster} />
        <Block at={[-4.57, 4.42, 0]} size={[.17, 2.54, 5.93]} material={stone} />
        <Block at={[4.55, 4.42, -.96]} size={[.18, 2.54, 3.97]} material={plaster} />
        <Block at={[-1.04, 4.42, -2.14]} size={[.12, 2.54, 1.54]} material={plaster} />
        <Block at={[-2.84, 3.25, -.38]} size={[2.66, .055, 2.70]} material={rug} />
        <Block at={[1.70, 3.69, -.41]} size={[.045, 1.03, 3.04]} material={glass} shadow={false} />
        <Block at={[1.69, 4.20, -.42]} size={[.073, .069, 3.04]} material={dark} />
      </TrackPart>
      <TrackPart id="facade">
        <Window x={-2.44} y={1.56} z={3.02} width={3.89} height={2.47} />
        <Window x={2.59} y={1.56} z={3.02} width={3.51} height={2.47} />
        <Window x={4.47} y={1.56} z={1.9} width={2.20} height={2.47} angle={Math.PI / 2} />
        <Window x={-.31} y={4.39} z={2.77} width={7.55} height={2.44} />
        <Window x={4.54} y={4.39} z={1.79} width={1.96} height={2.44} angle={Math.PI / 2} />
        <Window x={2.91} y={4.555} z={-2.96} width={2.14} height={.97} />
        <Block at={[.14, 2.75, 3.02]} size={[1.27, .087, .13]} material={dark} />
      </TrackPart>
      <TrackPart id="entry">
        <Block at={[-.60, 1.22, 0]} size={[1.18, 2.40, .105]} material={endGrain} />
        {[-.96, -.75, -.54, -.33].map(x => <Block key={x} at={[x, 1.23, .058]} size={[.035, 2.36, .02]} material={timber} />)}
        <Beam from={[-1.025, 1.04, .086]} to={[-1.025, 1.46, .086]} width={.026} material={dark} />
        <Block at={[-1.025,1.42,.061]} size={[.049,.055,.07]} material={dark} />
        <Block at={[-1.025,1.09,.061]} size={[.049,.055,.07]} material={dark} />
      </TrackPart>
      <TrackPart id="cladding">
        <Block at={[4.12, 4.42, 2.97]} size={[.69, 2.55, .18]} material={dark} />
        <Block at={[-4.19, 4.45, 2.97]} size={[.83, 2.47, .17]} material={endGrain} />
        {Array.from({ length: 13 }, (_, i) => <Block key={i} at={[-4.45 + i * .131, 4.38, 3.13]}
          size={[.066, 2.42, .16]} material={timber} />)}
        <Block at={[-3.64, 2.63, 3.18]} size={[1.62, .042, .055]} material={lamp} shadow={false} />
      </TrackPart>
      <TrackPart id="roof">
        <Block at={[-.20, 5.74, .07]} size={[9.62, .24, 6.55]} material={stone} />
        <Block at={[-.20, 5.865, .07]} size={[9.49, .075, 6.41]} material={concrete} />
        <Block at={[.12, 5.615, 3.20]} size={[8.72, .045, .105]} material={timber} />
        {[-2.9, .2, 3.06].map(x => <Block key={x} at={[x, 5.598, 3.25]} size={[.55, .022, .055]} material={lamp} shadow={false} />)}
      </TrackPart>
      <Lounge />
      <Kitchen />
      <TrackPart id="dining">
        <Block at={[-2.50, 1.07, -1.74]} size={[1.30, .105, .84]} material={timber} />
        <Block at={[-2.50, .69, -1.74]} size={[.13, .72, .48]} material={dark} />
        <Chair at={[-2.9, .29, -2.34]} /><Chair at={[-2.1, .29, -2.34]} />
        <Chair at={[-2.9, .29, -1.15]} angle={Math.PI} /><Chair at={[-2.1, .29, -1.15]} angle={Math.PI} />
        <Block at={[-2.50, 2.45, -1.74]} size={[.72, .075, .20]} material={lamp} shadow={false} />
      </TrackPart>
      <TrackPart id="study">
        <Block at={[.16, 3.94, -.63]} size={[1.61, .105, .70]} material={timber} />
        {[-.59, .91].map(x => <Block key={x} at={[x, 3.56, -.63]} size={[.07, .80, .64]} material={dark} />)}
        <Block at={[.41, 4.21, -.86]} size={[.65, .39, .08]} material={dark} />
        <Block at={[.41, 4.225, -.809]} size={[.57, .30, .025]} material={upholstery} />
        <Chair at={[.21, 3.15, -.07]} angle={Math.PI} />
        <Planter at={[1.29, 3.15, .84]} size={.66} />
        <Soft at={[.77,3.998,-.44]} size={[.26,.038,.21]} material={linen} yaw={.12} />
        <FloorLamp at={[-.46,3.15,-1.10]} />
        <Artwork at={[.15,4.49,-2.83]} />
      </TrackPart>
      <Bathroom />
      <TrackPart id="bedroom">
        <Soft at={[-2.78, 3.43, -.17]} size={[1.63, .44, 2.18]} material={endGrain} radius={.07} />
        <Soft at={[-2.78, 3.70, -.17]} size={[1.59, .19, 2.04]} material={linen} radius={.064} />
        <Soft at={[-2.78, 3.84, -1.055]} size={[1.69, .75, .12]} material={upholstery} radius={.06} />
        {[-3.15, -2.40].map(x => <Soft key={x} at={[x, 3.89, -.69]} size={[.57, .18, .46]} material={linen} radius={.082} tilt={.23} yaw={.10} />)}
        <Soft at={[-2.78, 3.81, .25]} size={[1.64, .09, 1.22]} material={upholstery} radius={.042} />
        <Soft at={[-2.78, 3.872, .65]} size={[1.52,.057,.27]} material={rug} radius={.028} />
        <Block at={[-4.12, 3.74, -.78]} size={[.61, .92, .58]} material={timber} />
        <FloorLamp at={[-4.19,3.15,1.08]} />
        <Artwork at={[-3.05,4.55,-1.23]} />
        <Drapery x={-3.86} y={4.43} z={2.61} width={.67} height={2.39} />
        <Drapery x={-.62} y={4.43} z={2.61} width={.60} height={2.39} />
      </TrackPart>
      <TrackPart id="terrace">
        <Block at={[.15, 2.98, 3.17]} size={[7.76, .225, .55]} material={concrete} />
        <Block at={[.15, 3.59, 3.43]} size={[7.70, .86, .046]} material={glass} shadow={false} />
        <Block at={[.15, 4.03, 3.43]} size={[7.82, .069, .077]} material={dark} />
        {[-3.67, -1.8, .15, 2.02, 4.01].map(x => <Block key={x} at={[x, 3.55, 3.43]}
          size={[.054, .90, .061]} material={dark} />)}
      </TrackPart>
    </>
  )
}
