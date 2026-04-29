import { z } from 'zod'

const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/i
const dotRegex = /^[A-Z0-9]{0,8}(0[1-9]|[1-4][0-9]|5[0-3])\d{2}$/i
const tireSizeRegex = /^\d{3}\/\d{2}\s?R\d{2}$/i

export const tireSchema = z.object({
  brand: z.string().trim().min(2, 'Podaj markę opony'),
  size: z
    .string()
    .trim()
    .regex(tireSizeRegex, 'Użyj formatu np. 205/55 R16'),
  treadDepth: z.number({ error: 'Podaj głębokość bieżnika' }).min(0, 'Bieżnik nie może być ujemny').max(20, 'Wartość wydaje się zbyt wysoka'),
  dot: z.string().trim().regex(dotRegex, 'DOT powinien kończyć się kodem daty w formacie TTYY, gdzie tydzień to 01-53'),
  rating: z.number().int().min(1, 'Ocena od 1 do 5').max(5, 'Ocena od 1 do 5'),
  notes: z.string().trim().max(300, 'Maksymalnie 300 znaków').optional().or(z.literal('')),
})

export const reportSchema = z.object({
  vehicleMake: z.string().trim().min(2, 'Podaj markę pojazdu'),
  vehicleModel: z.string().trim().min(1, 'Podaj model pojazdu'),
  vin: z.string().trim().toUpperCase().regex(vinRegex, 'VIN musi mieć 17 znaków bez I, O, Q'),
  reporterEmail: z.email('Podaj poprawny adres email').optional().or(z.literal('')),
  tires: z.object({
    front_left: tireSchema,
    front_right: tireSchema,
    rear_left: tireSchema,
    rear_right: tireSchema,
  }),
})

export type ReportFormValues = z.infer<typeof reportSchema>
