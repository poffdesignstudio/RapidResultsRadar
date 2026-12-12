import { handle, csvStreamResponse } from '../../../../web/api'
import { allLeads, exportable } from '../../../../web/leads'
import { csvChunks } from '../../../../core/csv'
import { COLUMNS } from '../../../../leads/columns'
import { formatDate } from '../../../../core/dates'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export const GET = handle(async () => {
  const { rows } = await exportable(await allLeads(null))
  return csvStreamResponse(csvChunks(COLUMNS, rows), `rapid-radar_all-leads_${formatDate()}.csv`)
})
