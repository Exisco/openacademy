/** What counts as done, with no browser needed, so it can be tested. */

/** Things that are picked one after another. A single right answer is an order of one. */
export type Picked = 'right' | 'already' | 'other';
export const judgePick = (order: string[], found: number, id: string): Picked => {
  const place = order.indexOf(id);
  return place === found ? 'right' : place >= 0 && place < found ? 'already' : 'other';
};

/** How much of a thing has been rubbed. The thing is 100 wide, and `high` tall. Its corners don't count if it is round. */
export class Coverage {
  private readonly cells: { x: number; y: number; rubbed: boolean }[] = [];

  constructor(high: number, round: boolean, private readonly brush: number, private readonly needed: number) {
    const cell = 5;
    for (let y = cell / 2; y < high; y += cell)
      for (let x = cell / 2; x < 100; x += cell)
        if (!round || ((x - 50) / 50) ** 2 + ((y - high / 2) / (high / 2)) ** 2 <= 0.9) this.cells.push({ x, y, rubbed: false });
  }

  /** Rubs from one point to another. Gives back whether anything new was reached. */
  rub(fromX: number, fromY: number, x: number, y: number): boolean {
    const long = (x - fromX) ** 2 + (y - fromY) ** 2;
    let fresh = false;
    for (const cell of this.cells) {
      if (cell.rubbed) continue;
      const along = long ? Math.min(1, Math.max(0, ((cell.x - fromX) * (x - fromX) + (cell.y - fromY) * (y - fromY)) / long)) : 0;
      if ((cell.x - fromX - along * (x - fromX)) ** 2 + (cell.y - fromY - along * (y - fromY)) ** 2 > this.brush ** 2) continue;
      cell.rubbed = fresh = true;
    }
    return fresh;
  }

  /** The next place to rub, for people who press a key or tap instead of rubbing. */
  next = () => this.cells.find((cell) => !cell.rubbed);
  get enough() {
    return this.cells.filter((cell) => cell.rubbed).length >= this.cells.length * this.needed;
  }
  clear() {
    for (const cell of this.cells) cell.rubbed = false;
  }
}
