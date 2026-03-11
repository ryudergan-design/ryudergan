'use client'

import { useState, useTransition } from 'react'
import { StarRating } from './star-rating'
import { submitCsatRating } from '@/lib/actions/portal/csat'
import { CsatRating } from '@/types/csat'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2 } from 'lucide-react'

interface CsatBannerProps {
  ticketId: string
  existingRating: CsatRating | null
}

export function CsatBanner({ ticketId, existingRating }: CsatBannerProps) {
  const [rating, setRating] = useState<number>(existingRating?.rating || 0)
  const [comment, setComment] = useState<string>(existingRating?.comment || '')
  const [isPending, startTransition] = useTransition()
  const [submitted, setSubmitted] = useState<boolean>(!!existingRating)

  const handleSubmit = () => {
    if (rating === 0) return

    startTransition(async () => {
      const result = await submitCsatRating({
        ticket_id: ticketId,
        rating,
        comment: comment.trim() || undefined,
      })

      if (result.error) {
        toast({
          title: 'Erro ao enviar avaliação',
          description: result.error,
          variant: 'destructive',
        })
      } else {
        setSubmitted(true)
        toast({
          title: 'Avaliação enviada!',
          description: 'Obrigado pelo seu feedback.',
        })
      }
    })
  }

  if (submitted) {
    return (
      <Card className="bg-green-50 border-green-100 mb-6">
        <CardContent className="pt-6 pb-6 flex flex-col items-center text-center">
          <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />
          <h3 className="text-lg font-semibold text-green-900">Obrigado pela avaliação!</h3>
          <p className="text-sm text-green-700 mb-4">Seu feedback é muito importante para melhorarmos nosso atendimento.</p>
          <StarRating value={rating} readonly size="lg" />
          {comment && (
            <p className="mt-4 text-sm italic text-green-800 border-l-2 border-green-200 pl-3">
              "{comment}"
            </p>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-primary/5 border-primary/10 mb-6">
      <CardContent className="pt-6 pb-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">Como foi o atendimento?</h3>
            <p className="text-sm text-muted-foreground">Avalie sua experiência com este chamado.</p>
          </div>
          
          <StarRating value={rating} onChange={setRating} size="lg" />
          
          {rating > 0 && (
            <div className="w-full max-w-md space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
              <Textarea
                placeholder="Comentário opcional..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-[80px] bg-background"
                maxLength={500}
              />
              <Button 
                onClick={handleSubmit} 
                disabled={isPending}
                className="w-full"
              >
                {isPending ? 'Enviando...' : 'Enviar avaliação'}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
