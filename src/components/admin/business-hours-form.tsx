'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { businessHoursSchema, type BusinessHoursInput } from '@/lib/schemas/admin-sla'
import { updateBusinessHours } from '@/lib/actions/admin-business-hours'
import { useAction } from 'next-safe-action/hooks'
import { toast } from 'sonner'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Loader2 } from 'lucide-react'

const DAYS = [
  { id: 1, label: 'Segunda-feira' },
  { id: 2, label: 'Terça-feira' },
  { id: 3, label: 'Quarta-feira' },
  { id: 4, label: 'Quinta-feira' },
  { id: 5, label: 'Sexta-feira' },
  { id: 6, label: 'Sábado' },
  { id: 0, label: 'Domingo' },
]

interface BusinessHoursFormProps {
  initialData: any
}

export function BusinessHoursForm({ initialData }: BusinessHoursFormProps) {
  const form = useForm<BusinessHoursInput>({
    resolver: zodResolver(businessHoursSchema),
    defaultValues: {
      timezone: initialData?.timezone || 'America/Sao_Paulo',
      working_days: initialData?.working_days || [1, 2, 3, 4, 5],
      start_hour: initialData?.start_hour ?? 8,
      start_minute: initialData?.start_minute ?? 0,
      end_hour: initialData?.end_hour ?? 18,
      end_minute: initialData?.end_minute ?? 0,
    },
  })

  const { execute, isPending } = useAction(updateBusinessHours, {
    onSuccess: (result) => {
      if (result.data?.success) {
        toast.success('Horário de funcionamento atualizado.')
      }
    },
    onError: (error) => {
      toast.error((error as any).serverError || 'Erro ao atualizar horário.')
    },
  })

  const onSubmit = (data: BusinessHoursInput) => {
    execute(data)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="timezone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fuso Horário</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o fuso" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="America/Sao_Paulo">Brasília (GMT-3)</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">New York (EST)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <FormLabel>Dias de Trabalho</FormLabel>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {DAYS.map((day) => (
              <FormField
                key={day.id}
                control={form.control}
                name="working_days"
                render={({ field }) => {
                  return (
                    <FormItem
                      key={day.id}
                      className="flex flex-row items-start space-x-3 space-y-0"
                    >
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes(day.id)}
                          onCheckedChange={(checked) => {
                            return checked
                              ? field.onChange([...field.value, day.id])
                              : field.onChange(
                                  field.value?.filter((value: number) => value !== day.id)
                                )
                          }}
                        />
                      </FormControl>
                      <FormLabel className="font-normal cursor-pointer">
                        {day.label}
                      </FormLabel>
                    </FormItem>
                  )
                }}
              />
            ))}
          </div>
          <FormMessage />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border rounded-lg p-6 bg-muted/30">
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Início do Expediente</h3>
            <div className="flex gap-4 items-end">
              <FormField
                control={form.control}
                name="start_hour"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Hora</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={0} 
                        max={23} 
                        {...field} 
                        onChange={e => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <span className="mb-2 text-xl">:</span>
              <FormField
                control={form.control}
                name="start_minute"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Minuto</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={0} 
                        max={59} 
                        {...field} 
                        onChange={e => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-medium">Fim do Expediente</h3>
            <div className="flex gap-4 items-end">
              <FormField
                control={form.control}
                name="end_hour"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Hora</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={0} 
                        max={23} 
                        {...field} 
                        onChange={e => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <span className="mb-2 text-xl">:</span>
              <FormField
                control={form.control}
                name="end_minute"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Minuto</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={0} 
                        max={59} 
                        {...field} 
                        onChange={e => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar Horários
          </Button>
        </div>
      </form>
    </Form>
  )
}
