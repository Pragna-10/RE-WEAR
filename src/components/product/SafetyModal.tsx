import React, { useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import type { SafetyReport } from '@/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface SafetyModalProps {
  open: boolean
  onClose: () => void
  targetType: SafetyReport['target_type']
  targetId: string
  targetLabel: string
  allowBlockUserId?: string
  allowBlockUserName?: string
}

const REASONS_BY_TYPE: Record<SafetyReport['target_type'], string[]> = {
  product: [
    'Undisclosed defects or damage',
    'Suspected counterfeit / misrepresentation',
    'Prohibited or non-fashion item',
    'Misleading pricing or spam',
    'Other',
  ],
  conversation: [
    'Harassment or abusive language',
    'Attempt to take payment off-platform',
    'Suspected scam or phishing',
    'Spam',
    'Other',
  ],
  order: [
    'Item not as described / condition mismatch',
    'Item not received / delayed shipment',
    'Damaged in transit',
    'Wrong item delivered',
    'Other',
  ],
  user: [
    'Suspicious account behaviour',
    'Harassment',
    'Repeated policy violations',
    'Other',
  ],
}

export function SafetyModal({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
  allowBlockUserId,
  allowBlockUserName,
}: SafetyModalProps) {
  const { submitReport, blockUser } = useStore()
  const reasons = REASONS_BY_TYPE[targetType]
  const [reason, setReason] = useState(reasons[0])
  const [details, setDetails] = useState('')
  const [alsoBlock, setAlsoBlock] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submitReport(targetType, targetId, reason, details)
    if (alsoBlock && allowBlockUserId) {
      blockUser(allowBlockUserId)
    }
    setDetails('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Trust & Safety Report"
      subtitle={`Reporting ${targetType}: ${targetLabel}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-3 rounded-[12px] bg-[#F8F7F3] p-3.5 text-xs text-[#77776F]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#B97850] mt-0.5" />
          <p>
            Reports help keep ReWear transparent and safe. In Demo Mode, reports are stored locally
            for review demonstration.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#20231F]">
            Reason for report
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-[10px] border border-[#E8E6E0] bg-white px-3 py-2.5 text-sm text-[#20231F] focus:border-[#25352B] focus:outline-none"
          >
            {reasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#20231F]">
            Additional details (optional)
          </label>
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share specific details so our team can investigate..."
            className="w-full rounded-[10px] border border-[#E8E6E0] bg-white px-3 py-2.5 text-sm text-[#20231F] focus:border-[#25352B] focus:outline-none"
          />
        </div>

        {allowBlockUserId && (
          <label className="flex items-center gap-2.5 text-sm text-[#20231F] cursor-pointer">
            <input
              type="checkbox"
              checked={alsoBlock}
              onChange={(e) => setAlsoBlock(e.target.checked)}
              className="h-4 w-4 rounded border-[#E8E6E0] accent-[#25352B]"
            />
            <span>Also block {allowBlockUserName || 'this user'}</span>
          </label>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  )
}
