// contexts/sales-context.tsx
"use client"

import React, { createContext, useContext, useReducer } from 'react'

export interface SalesItem {
  id: string
  itemCode: string
  description: string
  quantity: number
  unit: string
  unitPrice: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  kraPin?: string
  address: string
}

export interface SalesState {
  documentType: 'DRAFT' | 'QUOTATION' | 'INVOICE' | 'CREDIT_NOTE'
  documentNumber: string
  customer: Customer | null
  items: SalesItem[]
  subtotal: number
  vatAmount: number
  total: number
  paymentMode: string
  remarks: string
  amountInWords: string
  status: string
}

export type SalesAction =
  | { type: 'SET_DOCUMENT_TYPE'; payload: SalesState['documentType'] }
  | { type: 'SET_DOCUMENT_NO'; payload: string }
  | { type: 'SET_CUSTOMER'; payload: Customer | null }
  | { type: 'ADD_ITEM'; payload: { item: Omit<SalesItem, 'id'>; quantity: number } }
  | { type: 'UPDATE_ITEM'; payload: { index: number; updates: Partial<SalesItem> } }
  | { type: 'REMOVE_ITEM'; payload: number }
  | { type: 'REMOVE_SELECTED_ITEM' }
  | { type: 'SET_PAYMENT_MODE'; payload: string }
  | { type: 'SET_REMARKS'; payload: string }
  | { type: 'CLEAR_SALE' }

const initialState: SalesState = {
  documentType: 'DRAFT',
  documentNumber: '',
  customer: null,
  items: [],
  subtotal: 0,
  vatAmount: 0,
  total: 0,
  paymentMode: 'CASH',
  remarks: '',
  amountInWords: '',
  status: 'READY'
}

function salesReducer(state: SalesState, action: SalesAction): SalesState {
  switch (action.type) {
    case 'SET_DOCUMENT_TYPE':
      return { ...state, documentType: action.payload }
    
    case 'SET_DOCUMENT_NO':
      return { ...state, documentNumber: action.payload }
    
    case 'SET_CUSTOMER':
      return { ...state, customer: action.payload }
    
    case 'ADD_ITEM': {
      const newItem: SalesItem = {
        ...action.payload.item,
        id: Math.random().toString(36).substr(2, 9)
      }
      const newItems = [...state.items, newItem]
      return recalculateTotals({ ...state, items: newItems })
    }
    
    case 'UPDATE_ITEM': {
      const newItems = state.items.map((item, index) =>
        index === action.payload.index
          ? { ...item, ...action.payload.updates }
          : item
      )
      return recalculateTotals({ ...state, items: newItems })
    }
    
    case 'REMOVE_ITEM': {
      const newItems = state.items.filter((_, index) => index !== action.payload)
      return recalculateTotals({ ...state, items: newItems })
    }
    
    case 'REMOVE_SELECTED_ITEM': {
      // For now, remove the last item. You can implement selection logic later
      const newItems = state.items.slice(0, -1)
      return recalculateTotals({ ...state, items: newItems })
    }
    
    case 'SET_PAYMENT_MODE':
      return { ...state, paymentMode: action.payload }
    
    case 'SET_REMARKS':
      return { ...state, remarks: action.payload }
    
    case 'CLEAR_SALE':
      return { ...initialState, documentNumber: state.documentNumber }
    
    default:
      return state
  }
}

function recalculateTotals(state: SalesState): SalesState {
  const subtotal = state.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
  const vatAmount = subtotal * 0.16 // 16% VAT
  const total = subtotal + vatAmount
  
  return {
    ...state,
    subtotal,
    vatAmount,
    total,
    amountInWords: convertToWords(total)
  }
}

function convertToWords(amount: number): string {
  // Simple implementation - you can expand this
  const units = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE']
  const teens = ['TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN']
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY']
  
  if (amount === 0) return 'ZERO'
  
  // Simple implementation for demo
  const wholePart = Math.floor(amount)
  if (wholePart < 10) return `${units[wholePart]} ONLY`
  if (wholePart < 20) return `${teens[wholePart - 10]} ONLY`
  if (wholePart < 100) {
    const ten = Math.floor(wholePart / 10)
    const unit = wholePart % 10
    return `${tens[ten]} ${units[unit]} ONLY`.trim()
  }
  
  return `${amount.toFixed(2)} IN WORDS` // Placeholder for larger amounts
}

const SalesContext = createContext<{
  state: SalesState
  dispatch: React.Dispatch<SalesAction>
} | null>(null)

export function SalesProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(salesReducer, initialState)

  return (
    <SalesContext.Provider value={{ state, dispatch }}>
      {children}
    </SalesContext.Provider>
  )
}

export function useSales() {
  const context = useContext(SalesContext)
  if (!context) {
    throw new Error('useSales must be used within a SalesProvider')
  }
  return context
}