import { prepareWithSegments, layoutWithLines } from '@chenglou/pretext'

export interface PositionedChar {
  char: string
  line: number
  x: number
  y: number
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function computeCharacterLayout(
  text: string,
  font: string,
  maxWidth: number,
  lineHeight: number,
): PositionedChar[] {
  const prepared = prepareWithSegments(text, font)
  const { lines } = layoutWithLines(prepared, maxWidth, lineHeight)

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return []
  ctx.font = font

  const positioned: PositionedChar[] = []
  lines.forEach((line, lineIndex) => {
    let x = 0
    for (const { segment } of segmenter.segment(line.text)) {
      positioned.push({ char: segment, line: lineIndex, x, y: lineIndex * lineHeight })
      x += ctx.measureText(segment).width
    }
  })

  return positioned
}
