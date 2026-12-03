/** The SVG follows the transformed edges of the real radio cards and their enlarged readouts. */
export function bindSignalWires(stage: HTMLElement) {
  const plane = stage.querySelector<SVGSVGElement>('.hero-wires')
  const wires = ['cell', 'radio'].flatMap((id) => {
    const source = stage.querySelector('[data-wire-source="' + id + '"]')
    const target = stage.querySelector('[data-wire-target="' + id + '"]')
    const paths = stage.querySelectorAll('[data-wire="' + id + '"] path')
    return source && target && paths.length ? [{ source, target, paths }] : []
  })
  if (!plane || !wires.length) return undefined

  return () => {
    const area = plane.getBoundingClientRect()
    if (area.width <= 0 || area.height <= 0) return
    const coordinates = (pin: Element) => {
      const { left, top } = pin.getBoundingClientRect()
      return {
        x: ((left - area.left) / area.width) * 1000,
        y: ((top - area.top) / area.height) * 1000,
      }
    }
    const paths = wires.map((wire) => {
      const start = coordinates(wire.source)
      const end = coordinates(wire.target)
      const reach = Math.max(0, end.x - start.x) * 0.47
      const point = (x: number, y: number) => x.toFixed(1) + ' ' + y.toFixed(1)
      return (
        'M' +
        point(start.x, start.y) +
        'C' +
        point(start.x + reach, start.y) +
        ' ' +
        point(end.x - reach, end.y) +
        ' ' +
        point(end.x, end.y)
      )
    })
    for (const [index, wire] of wires.entries()) {
      for (const path of wire.paths) {
        const shape = paths[index]!
        if (path.getAttribute('d') !== shape) path.setAttribute('d', shape)
      }
    }
  }
}
