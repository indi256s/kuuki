'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getAuthGeneration } from '@kuuki/client/apiClient'
import type { RailTicketCandidate } from '@kuuki/shared/railTicketOcr'
import { trackPrivateOperation } from '../../../activity'
import { readRailTicket } from '../../api'
import {
  fileToBase64,
  isSettled,
  newRow,
  OCR_CONCURRENCY,
  OCR_MAX_FILES,
  retryRow,
  settleRow,
  startRow,
  statusForFailure,
  stopRows,
  type OcrRow,
  type RowStatus,
} from './model'

export function useRailOcr(
  onCandidates: (candidates: RailTicketCandidate[]) => 'done' | 'route-full',
) {
  const [rows, setRows] = useState<OcrRow[]>([])
  const [cutOff, setCutOff] = useState(false)
  const rowsRef = useRef<OcrRow[]>(rows)
  const onCandidatesRef = useRef(onCandidates)
  useEffect(() => {
    onCandidatesRef.current = onCandidates
  })
  const inflight = useRef(new Map<string, AbortController>())
  const alive = useRef(false)

  const commit = useCallback((next: OcrRow[]) => {
    rowsRef.current = next
    setRows(next)
  }, [])

  const abortAll = useCallback(() => {
    for (const controller of inflight.current.values()) controller.abort()
    inflight.current.clear()
  }, [])

  const pump = useCallback(
    function pump() {
      while (alive.current && inflight.current.size < OCR_CONCURRENCY) {
        const next = rowsRef.current.find((row) => row.status === 'waiting')
        const started = next && startRow(rowsRef.current, next.id)
        if (!next?.file || !started) return
        const file = next.file
        commit(started)
        const attempt = next.attempt + 1
        const generation = getAuthGeneration()
        const controller = new AbortController()
        const release = trackPrivateOperation(controller)
        inflight.current.set(next.id, controller)
        const finish = (outcome: { candidates: RailTicketCandidate[] } | { status: RowStatus }) => {
          release()
          if (inflight.current.get(next.id) === controller) inflight.current.delete(next.id)
          if (alive.current && !controller.signal.aborted && generation === getAuthGeneration()) {
            const current = rowsRef.current.find((row) => row.id === next.id)
            const active = current?.status === 'reading' && current.attempt === attempt
            if (active) {
              if ('status' in outcome) {
                commit(settleRow(rowsRef.current, next.id, attempt, outcome.status))
              } else if (outcome.candidates.length === 0) {
                commit(settleRow(rowsRef.current, next.id, attempt, 'none'))
              } else {
                const nextStatus = onCandidatesRef.current(outcome.candidates)
                commit(settleRow(rowsRef.current, next.id, attempt, nextStatus))
              }
            }
          }
          pump()
        }
        void (async () => {
          try {
            const base64 = await fileToBase64(file)
            if (controller.signal.aborted) return finish({ status: 'failed' })
            const result = await readRailTicket(base64, { signal: controller.signal })
            finish({ candidates: result.candidates })
          } catch (error) {
            finish({ status: statusForFailure(error) })
          }
        })()
      }
    },
    [commit],
  )

  useEffect(() => {
    alive.current = true
    const reset = () => {
      abortAll()
      commit([])
    }
    window.addEventListener('kuuki:identity-reset', reset)
    return () => {
      alive.current = false
      window.removeEventListener('kuuki:identity-reset', reset)
      abortAll()
    }
  }, [abortAll, commit])

  const add = useCallback(
    (files: File[]) => {
      const stillBusy = rowsRef.current.some((row) => !isSettled(row.status))
      const kept = stillBusy
        ? rowsRef.current
        : rowsRef.current.filter((row) => row.status !== 'done')
      setCutOff(files.length > OCR_MAX_FILES)
      commit([...kept, ...files.slice(0, OCR_MAX_FILES).map(newRow)])
      pump()
    },
    [commit, pump],
  )
  const stop = useCallback(() => {
    abortAll()
    commit(stopRows(rowsRef.current))
  }, [abortAll, commit])
  const retry = useCallback(
    (id: string) => {
      commit(retryRow(rowsRef.current, id))
      pump()
    },
    [commit, pump],
  )
  const remove = useCallback(
    (id: string) => {
      inflight.current.get(id)?.abort()
      inflight.current.delete(id)
      commit(rowsRef.current.filter((row) => row.id !== id))
      pump()
    },
    [commit, pump],
  )
  const reset = useCallback(() => {
    abortAll()
    setCutOff(false)
    commit([])
  }, [abortAll, commit])

  const busy = rows.some((row) => !isSettled(row.status))
  const settledCount = rows.filter((row) => isSettled(row.status)).length
  return { rows, cutOff, busy, settledCount, add, stop, retry, remove, reset }
}
