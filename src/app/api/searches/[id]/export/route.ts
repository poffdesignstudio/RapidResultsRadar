import { handle, csvStreamResponse } from '../../../../../web/api'
import { leadsForSearch, exportable } from '../../../../../web/leads'
import { csvChunks } from '../../../../../core/csv'
import { COLUMNS } from '../../../../../leads/columns'
import { formatDate } from '../../../../../core/dates'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export const GET = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const id = Number((await ctx.params).id)
  const { rows } = await exportable(await leadsForSearch(id))
  return csvStreamResponse(csvChunks(COLUMNS, rows), `rapid-radar_search-${id}_${formatDate()}.csv`)
})
