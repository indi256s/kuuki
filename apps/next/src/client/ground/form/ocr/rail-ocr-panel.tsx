'use client'

import { CircleAlert } from '@keyline-icons/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { RailTicketCandidate } from '@kuuki/shared/railTicketOcr'
import type { Locale } from '../../../../lib/format'
import { FileDropzone } from '../../../import/file-dropzone'
import { Button } from '../../../ui/button'
import type { LegDraft } from '../model'
import type { RailOcrSlotApi } from '../rail-editor'
import { batchSummaryText, readingProgress, statusText, T } from './copy'
import {
  canRetry,
  isProblemStatus,
  isRefused,
  mergeLegsChronologically,
  OCR_ACCEPT,
  prepareCandidates,
  undoAddedLegs,
  type OcrRow,
} from './model'
import { useRailOcr } from './use-rail-ocr'
import './rail-ocr.css'

interface BatchSummary {
  addedIds: string[]
  replacedBlanks: LegDraft[]
  repeats: number
  cancelled: number
  otherPassenger: number
}

const EMPTY_BATCH: BatchSummary = {
  addedIds: [],
  replacedBlanks: [],
  repeats: 0,
  cancelled: 0,
  otherPassenger: 0,
}

const BAR_SPRING = { type: 'spring', visualDuration: 0.25, bounce: 0 } as const
const EXIT = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const
const FADE = { duration: 0.15 } as const

export function RailOcrPanel({ api, locale }: { api: RailOcrSlotApi; locale: Locale }) {
  const l = locale === 'ru' ? 'ru' : 'en'
  const reduced = useReducedMotion() ?? false
  const [batch, setBatch] = useState<BatchSummary>(EMPTY_BATCH)
  const root = useRef<HTMLElement>(null)
  const focusAfterRemove = useRef<string | 'picker' | null>(null)
  const legsRef = useRef<readonly LegDraft[]>(api.legs)
  const batchRef = useRef<BatchSummary>(batch)
  const updateLegsRef = useRef(api.updateLegs)

  useEffect(() => {
    legsRef.current = api.legs
    updateLegsRef.current = api.updateLegs
  })

  const commitBatch = useCallback((next: BatchSummary) => {
    batchRef.current = next
    setBatch(next)
  }, [])

  const onCandidates = useCallback(
    (candidates: RailTicketCandidate[]): 'done' | 'route-full' => {
      const prepared = prepareCandidates(legsRef.current, candidates)
      let addedIds = batchRef.current.addedIds
      let replacedBlanks = batchRef.current.replacedBlanks
      let status: 'done' | 'route-full' = 'done'

      if (prepared.accepted.length > 0) {
        const merged = mergeLegsChronologically(legsRef.current, prepared.accepted)
        if (!merged) {
          status = 'route-full'
        } else {
          legsRef.current = merged.legs
          if (replacedBlanks.length === 0 && merged.replacedBlanks.length > 0)
            replacedBlanks = merged.replacedBlanks
          addedIds = [...addedIds, ...prepared.accepted.map((leg) => leg.id)]
          updateLegsRef.current(
            (current) => mergeLegsChronologically(current, prepared.accepted)?.legs ?? [...current],
          )
        }
      }

      commitBatch({
        addedIds,
        replacedBlanks,
        repeats: batchRef.current.repeats + prepared.skippedRepeats,
        cancelled: batchRef.current.cancelled + prepared.skippedCancelled,
        otherPassenger: batchRef.current.otherPassenger + prepared.skippedOtherPassenger,
      })
      return status
    },
    [commitBatch],
  )

  const ocr = useRailOcr(onCandidates)
  const problems = ocr.rows.filter((row) => isProblemStatus(row.status))

  useEffect(() => {
    const target = focusAfterRemove.current
    if (target === null) return
    focusAfterRemove.current = null
    const node =
      target === 'picker'
        ? root.current?.querySelector<HTMLElement>('button')
        : root.current?.querySelector<HTMLElement>(`[data-remove-row="${target}"]`)
    node?.focus()
  }, [ocr.rows])

  const addFiles = (files: File[]) => {
    if (!ocr.busy) commitBatch(EMPTY_BATCH)
    ocr.add(files)
  }

  const removeRow = (id: string) => {
    const index = problems.findIndex((row) => row.id === id)
    focusAfterRemove.current = (problems[index + 1] ?? problems[index - 1])?.id ?? 'picker'
    ocr.remove(id)
  }

  const undo = () => {
    const currentBatch = batchRef.current
    if (currentBatch.addedIds.length === 0) return
    ocr.stop()
    const ids = new Set(currentBatch.addedIds)
    const next = undoAddedLegs(legsRef.current, ids, currentBatch.replacedBlanks)
    legsRef.current = next
    updateLegsRef.current((current) => undoAddedLegs(current, ids, currentBatch.replacedBlanks))
    commitBatch(EMPTY_BATCH)
  }

  const summary = batchSummaryText(locale, {
    added: batch.addedIds.length,
    repeats: batch.repeats,
    cancelled: batch.cancelled,
    otherPassenger: batch.otherPassenger,
  })
  const total = ocr.rows.length
  const progress = total > 0 ? Math.max(0.08, ocr.settledCount / total) : 0
  const showSummary = !ocr.busy && (summary !== '' || ocr.cutOff)
  const showStatus = ocr.busy || showSummary
  const statusLine = ocr.busy
    ? `${readingProgress(locale, Math.min(ocr.settledCount + 1, total), total)}${ocr.cutOff ? ` ${T.cutOff[l]}` : ''}`
    : [summary, ocr.cutOff ? T.cutOff[l] : ''].filter(Boolean).join(' · ')
  const cardMotion = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: FADE }
    : {
        initial: { opacity: 0, y: -4 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4, transition: EXIT },
        transition: BAR_SPRING,
      }

  return (
    <section ref={root} className="gt-ocr" aria-label={T.heading[l]}>
      <FileDropzone
        multiple
        paste={false}
        accept={OCR_ACCEPT}
        disabled={api.disabled}
        locale={locale}
        title={T.title[l]}
        hint={T.hint[l]}
        note={null}
        onFilesChange={addFiles}
      />
      <AnimatePresence initial={false}>
        {showStatus && (
          <motion.div key="status" className="gt-ocr-status-card" {...cardMotion}>
            <div className="gt-ocr-bar">
              <p className="gt-ocr-bar-text" role="status">
                {statusLine}
              </p>
              {ocr.busy ? (
                <Button variant="ghost" dense onClick={ocr.stop}>
                  {T.stop[l]}
                </Button>
              ) : (
                batch.addedIds.length > 0 && (
                  <Button variant="ghost" dense disabled={api.disabled} onClick={undo}>
                    {T.undo[l]}
                  </Button>
                )
              )}
            </div>
            <div
              className="gt-ocr-progress"
              data-done={ocr.busy ? undefined : ''}
              aria-hidden="true"
            >
              <motion.span
                className="gt-ocr-progress-fill"
                initial={false}
                animate={{ scaleX: progress }}
                transition={reduced ? { duration: 0 } : BAR_SPRING}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {problems.length > 0 && (
        <ul className="gt-ocr-problems" aria-label={T.problems[l]}>
          <AnimatePresence mode="popLayout">
            {problems.map((row) => (
              <ProblemRow
                key={row.id}
                row={row}
                locale={l}
                reduced={reduced}
                disabled={api.disabled}
                onRetry={() => ocr.retry(row.id)}
                onRemove={() => removeRow(row.id)}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}

function ProblemRow({
  row,
  locale,
  reduced,
  disabled,
  onRetry,
  onRemove,
}: {
  row: OcrRow
  locale: 'en' | 'ru'
  reduced: boolean
  disabled: boolean
  onRetry: () => void
  onRemove: () => void
}) {
  return (
    <motion.li
      layout={reduced ? false : 'position'}
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, transition: EXIT }}
      transition={reduced ? { duration: 0 } : BAR_SPRING}
      className="gt-ocr-problem"
      data-status={row.status}
    >
      <div className="gt-ocr-problem-copy">
        <CircleAlert size={16} strokeWidth={2} aria-hidden="true" />
        <p role={row.status === 'route-full' ? 'alert' : undefined}>
          <span className="gt-ocr-name">{row.fileName}</span>
          <span className="gt-muted">{` · ${statusText(locale, row.status)}`}</span>
        </p>
      </div>
      <div className="gt-ocr-problem-actions">
        {canRetry(row.status) && !isRefused(row.status) && (
          <Button variant="ghost" dense disabled={disabled} onClick={onRetry}>
            {T.retry[locale]}
          </Button>
        )}
        <Button
          variant="ghost"
          dense
          data-remove-row={row.id}
          aria-label={`${T.remove[locale]} ${row.fileName}`}
          onClick={onRemove}
        >
          {T.remove[locale]}
        </Button>
      </div>
    </motion.li>
  )
}
