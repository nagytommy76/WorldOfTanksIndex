import ScrollToTop from '@/VehicleDetails/Header/ScrollToTop'
import { render } from '@testing-library/react'

describe('Test ScrollToTop', () => {
   let scrollToSpy: jest.SpyInstance

   beforeEach(() => {
      scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {})
   })

   afterEach(() => {
      scrollToSpy.mockRestore()
   })

   it('should scroll the window to the top instantly on mount', () => {
      render(<ScrollToTop />)
      expect(scrollToSpy).toHaveBeenCalledTimes(1)
      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
   })

   it('should not scroll again on re-render', () => {
      const { rerender } = render(<ScrollToTop />)
      rerender(<ScrollToTop />)
      expect(scrollToSpy).toHaveBeenCalledTimes(1)
   })
})
