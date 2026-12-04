import { useCallback } from 'react'
import { API_BASE } from '../../config'
import useAuth from '../../hooks/useAuth'
import { fetchFile } from './papersApi'

/**
 * The two ways the reader can get a PDF from `${base}/${id}/file`:
 *   fetchBlob  — download it once (small files)
 *   getSource  — a URL + auth header for pdf.js to read page-by-page with HTTP Range (big files)
 */
export default function useFileSource(base, id) {
  const { getToken } = useAuth()
  const fetchBlob = useCallback(async (signal) => fetchFile(base, id, { token: await getToken(), signal }), [base, id, getToken])
  const getSource = useCallback(
    async () => ({ url: `${API_BASE}${base}/${encodeURIComponent(id)}/file`, headers: { Authorization: `Bearer ${await getToken()}` } }),
    [base, id, getToken],
  )
  return { fetchBlob, getSource }
}
