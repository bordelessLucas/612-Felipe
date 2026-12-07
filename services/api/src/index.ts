import { onRequest } from 'firebase-functions/v2/https'
import { setGlobalOptions } from 'firebase-functions/v2'

setGlobalOptions({ region: 'southamerica-east1' })

/** Health check for deploy and emulators */
export const health = onRequest((_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'matsu-api',
  })
})