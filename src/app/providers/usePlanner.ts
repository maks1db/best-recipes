import { useContext } from 'react'
import { PlannerContext } from './planner-context'

export const usePlanner = () => {
  const context = useContext(PlannerContext)

  if (!context) {
    throw new Error('usePlanner must be used inside PlannerProvider')
  }

  return context
}
