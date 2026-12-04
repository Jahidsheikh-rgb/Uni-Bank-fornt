import { useEffect } from 'react'

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · UniBank` : 'UniBank — University question bank'
  }, [title])
}
