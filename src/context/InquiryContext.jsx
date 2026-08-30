import { createContext, useContext, useCallback, useState } from 'react'

const InquiryContext = createContext(null)

export function InquiryProvider({ children }) {
  const [open, setOpen] = useState(false)
  const [prefill, setPrefill] = useState({}) // { destination, packageTitle, tripType }

  const openInquiry = useCallback((data = {}) => {
    setPrefill(data)
    setOpen(true)
  }, [])

  const closeInquiry = useCallback(() => {
    setOpen(false)
  }, [])

  return (
    <InquiryContext.Provider value={{ open, prefill, openInquiry, closeInquiry }}>
      {children}
    </InquiryContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInquiry() {
  const ctx = useContext(InquiryContext)
  if (!ctx) {
    throw new Error('useInquiry must be used within InquiryProvider')
  }
  return ctx
}
