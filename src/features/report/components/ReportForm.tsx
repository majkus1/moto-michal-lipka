import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import type { DefaultValues } from 'react-hook-form'
import { useForm } from 'react-hook-form'
import { createReport } from '../api'
import { WHEEL_POSITIONS } from '../constants'
import type { ReportFormValues } from '../schema'
import { reportSchema } from '../schema'
import { WheelSection } from './WheelSection'

const defaultWheel = {
  brand: '',
  size: '',
  treadDepth: undefined,
  dot: '',
  rating: 3,
  notes: '',
}

const defaultValues: DefaultValues<ReportFormValues> = {
  vehicleMake: '',
  vehicleModel: '',
  vin: '',
  reporterEmail: '',
  tires: {
    front_left: { ...defaultWheel },
    front_right: { ...defaultWheel },
    rear_left: { ...defaultWheel },
    rear_right: { ...defaultWheel },
  },
}

export const ReportForm = () => {
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [submitError, setSubmitError] = useState<string>('')

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues,
    mode: 'onBlur',
  })

  const treadValues = watch('tires')
  const lowTreadCount = useMemo(() => {
    if (!treadValues) {
      return 0
    }
    return Object.values(treadValues).filter(
      (wheel) => typeof wheel.treadDepth === 'number' && Number.isFinite(wheel.treadDepth) && wheel.treadDepth >= 0 && wheel.treadDepth < 3,
    ).length
  }, [treadValues])

  const onSubmit = async (values: ReportFormValues) => {
    setSubmitError('')
    setSubmitStatus('idle')
    try {
      await createReport(values)
      setSubmitStatus('success')
      reset(defaultValues)
    } catch (error) {
      setSubmitStatus('error')
      setSubmitError(error instanceof Error ? error.message : 'Nie udało się zapisać raportu.')
    }
  }

  const onInvalid = () => {
    setSubmitError('')
    setSubmitStatus('idle')
  }

  return (
    <form className="report-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <section className="section">
        <h2>Dane pojazdu</h2>
        <div className="grid">
          <label>
            Marka
            <input type="text" {...register('vehicleMake')} />
            <span className="field-error">{errors.vehicleMake?.message}</span>
          </label>
          <label>
            Model
            <input type="text" {...register('vehicleModel')} />
            <span className="field-error">{errors.vehicleModel?.message}</span>
          </label>
          <label>
            VIN
            <input type="text" maxLength={17} {...register('vin')} />
            <span className="field-error">{errors.vin?.message}</span>
          </label>
          <label>
            Email zgłaszającego (opcjonalne)
            <input type="email" {...register('reporterEmail')} />
            <span className="field-error">{errors.reporterEmail?.message}</span>
          </label>
        </div>
      </section>

      <section className="section">
        <h2>Ocena kół</h2>
        {lowTreadCount > 0 ? (
          <p className="field-warning">
            Uwaga: wykryto {lowTreadCount} {lowTreadCount === 1 ? 'koło z niskim bieżnikiem' : 'koła z niskim bieżnikiem'}.
          </p>
        ) : null}
        <div className="wheels-grid">
          {WHEEL_POSITIONS.map((wheel) => (
            <WheelSection
              key={wheel.key}
              wheelKey={wheel.key}
              label={wheel.label}
              register={register}
              errors={errors}
              treadDepthValue={treadValues?.[wheel.key]?.treadDepth}
            />
          ))}
        </div>
      </section>

      {submitStatus === 'success' ? (
        <p className="submit-success">Raport zapisany. Możesz od razu dodać kolejne zgłoszenie.</p>
      ) : null}
      {submitStatus === 'error' ? <p className="submit-error">Błąd zapisu: {submitError}</p> : null}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Zapisywanie...' : 'Zapisz raport'}
      </button>
    </form>
  )
}
