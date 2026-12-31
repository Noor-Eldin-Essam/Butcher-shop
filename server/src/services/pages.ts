const PAGE_SIZE = 30

export type Range = { skip: number; take: number }

/** One page of a list, starting from page 1. Asks for one row more than it shows, to know whether there is a next page. */
export async function loadPage<Row>(page: number, find: (range: Range) => Promise<Row[]>) {
  const found = await find({ skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE + 1 })
  return { rows: found.slice(0, PAGE_SIZE), hasMore: found.length > PAGE_SIZE }
}
