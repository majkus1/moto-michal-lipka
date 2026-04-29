import { supabase } from '../../lib/supabase'
import type { ReportFormValues } from './schema'

const normalizeOptional = (value?: string) => {
  if (!value) {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length === 0 ? null : trimmed
}

export const createReport = async (values: ReportFormValues) => {
  const payload = {
    vehicle_make: values.vehicleMake.trim(),
    vehicle_model: values.vehicleModel.trim(),
    vin: values.vin.trim().toUpperCase(),
    reporter_email: normalizeOptional(values.reporterEmail),
    tires: values.tires,
  }

  const { error } = await supabase.from('tire_reports').insert(payload)

  if (error) {
    throw new Error(error.message)
  }
}
