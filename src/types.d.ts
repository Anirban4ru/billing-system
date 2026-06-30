export interface MenuItem {
  id: string
  name: string
  price: number
  category: string
  description: string | null
  discount_type: 'percentage' | 'flat' | null
  discount_value: number | null
}

export interface CartItem extends MenuItem {
  cartId: string
  quantity: number
  finalPrice: number
}

declare global {
  interface Window {
    electronAPI: {
      getMenuItems: () => Promise<MenuItem[]>
      updateDiscount: (id: string, type: 'percentage' | 'flat' | null, value: number | null) => Promise<{ success: boolean }>
      saveInvoice: (invoice: any) => Promise<{ success: boolean, id: string }>
      printReceipt: (htmlContent: string) => Promise<{ success: boolean, failureReason?: string }>
    }
  }
}
