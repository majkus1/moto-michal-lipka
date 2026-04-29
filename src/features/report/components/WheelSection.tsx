import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { LOW_TREAD_WARNING_MM } from '../constants'
import type { ReportFormValues } from '../schema'

type WheelSectionProps = {
  wheelKey: 'front_left' | 'front_right' | 'rear_left' | 'rear_right'
  label: string
  register: UseFormRegister<ReportFormValues>
  errors: FieldErrors<ReportFormValues>
  treadDepthValue?: number
}

const errorMessage = (value: unknown): string | undefined => {
  if (!value || typeof value !== 'object') {
    return undefined
  }
  if ('message' in value && typeof value.message === 'string') {
    return value.message
  }
  return undefined
}

export const WheelSection = ({ wheelKey, label, register, errors, treadDepthValue }: WheelSectionProps) => {
  const wheelErrors = errors.tires?.[wheelKey]
  const showTreadWarning =
    typeof treadDepthValue === 'number' &&
    Number.isFinite(treadDepthValue) &&
    treadDepthValue >= 0 &&
    treadDepthValue < LOW_TREAD_WARNING_MM

  return (
    <fieldset className="wheel-card">
      <legend>{label}</legend>

      <label>
        Marka opony
        <input type="text" {...register(`tires.${wheelKey}.brand`)} />
        <span className="field-error">{errorMessage(wheelErrors?.brand)}</span>
      </label>

      <label>
        Rozmiar
        <input type="text" placeholder="205/55 R16" {...register(`tires.${wheelKey}.size`)} />
        <span className="field-error">{errorMessage(wheelErrors?.size)}</span>
      </label>

      <label>
        Głębokość bieżnika (mm)
        <input type="number" step="0.1" min="0" {...register(`tires.${wheelKey}.treadDepth`, { valueAsNumber: true })} />
        <span className="field-error">{errorMessage(wheelErrors?.treadDepth)}</span>
      </label>
      {showTreadWarning ? (
        <p className="field-warning">Uwaga: niski bieżnik ({treadDepthValue} mm). Zalecana dodatkowa kontrola.</p>
      ) : null}

      <label>
        DOT
        <input type="text" {...register(`tires.${wheelKey}.dot`)} />
        <span className="field-error">{errorMessage(wheelErrors?.dot)}</span>
      </label>

      <label>
        Ocena (1-5)
        <input type="number" min="1" max="5" {...register(`tires.${wheelKey}.rating`, { valueAsNumber: true })} />
        <span className="field-error">{errorMessage(wheelErrors?.rating)}</span>
      </label>

      <label>
        Uwagi (opcjonalne)
        <textarea rows={3} {...register(`tires.${wheelKey}.notes`)} />
        <span className="field-error">{errorMessage(wheelErrors?.notes)}</span>
      </label>
    </fieldset>
  )
}
