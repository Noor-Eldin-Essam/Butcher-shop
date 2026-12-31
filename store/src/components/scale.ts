const DIALS = [4, 8, 20, 40, 100, 200, 400]
const SWEEP = 240 // degrees, with the gap at the bottom

/** The smallest dial that the weight fits on. All of them divide into four, for the numbers. */
export const getDialKilos = (kilos: number) => DIALS.find((dial) => kilos <= dial) ?? Math.ceil(kilos / 400) * 400

/** From the top of the dial, which is half of what it can weigh. */
export const getAngle = (kilos: number, dialKilos: number) => (kilos / dialKilos) * SWEEP - SWEEP / 2
