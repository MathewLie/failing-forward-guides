import { useEffect } from 'react'

/** Keeps <title> and meta description in sync on client-side navigation. */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
